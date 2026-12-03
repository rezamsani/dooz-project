import * as T from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import type { BoardColorTokens, PieceShades } from './color-palette';
import type { CameraPreset } from './dooz-3d-stage';
import type { CellValue, ColorMode, GameVariant, Player } from './dooz.types';
import { getMorrisEdges, MORRIS_NODES } from './morris-engine';

type Point = { x: number; y: number };

export interface PhysicalBoardState {
  variant: GameVariant;
  cells: readonly CellValue[];
  colors: BoardColorTokens;
  neutralStarter: ColorMode | null;
  woodFinish: boolean;
  pieces: Record<Player, PieceShades>;
  guide: ReadonlyMap<number, string>;
  winningLine: readonly number[] | null;
  preset: CameraPreset;
  yaw: number;
  pitch: number;
}

const GRID = Array.from({ length: 9 }, (_, index) => ({
  x: (index % 3 + 0.5) * 400 / 3,
  y: (Math.floor(index / 3) + 0.5) * 400 / 3,
}));

const CAMERA_ELEVATION = { TABLE: 58, TOP: 90, CINEMA: 45 } satisfies Record<CameraPreset, number>;

function createWoodFinish(): T.DataTexture {
  const size = 256;
  const pixels = new Uint8Array(size * size * 4);
  for (let y = 0; y < size; y++) {
    const v = 2 * Math.PI * y / size;
    for (let x = 0; x < size; x++) {
      const u = 2 * Math.PI * x / size;
      const bend = 0.65 * Math.sin(u + Math.sin(2 * v)) + 0.27 * Math.sin(3 * u - v);
      const growth = Math.sin(22 * v + bend) + 0.45 * Math.sin(47 * v + 2 * bend);
      const pores = Math.sin(83 * v + 3 * bend) * Math.cos(7 * u - v);
      const grain = Math.round(240 + 6 * growth + 4 * pores);
      const offset = (y * size + x) * 4;
      pixels[offset] = pixels[offset + 1] = pixels[offset + 2] = grain;
      pixels[offset + 3] = 255;
    }
  }
  const texture = new T.DataTexture(pixels, size, size);
  texture.wrapS = texture.wrapT = T.RepeatWrapping;
  texture.magFilter = T.LinearFilter;
  texture.minFilter = T.LinearMipmapLinearFilter;
  texture.generateMipmaps = true;
  texture.anisotropy = 4;
  texture.needsUpdate = true;
  return texture;
}

function place(mesh: T.Object3D, point: Point, height: number): void {
  mesh.position.set((point.x - 200) / 100, height, (point.y - 200) / 100);
}

/** Renders on demand. The projected DOM board still owns input and accessibility. */
export class DoozPhysicalBoard {
  private readonly renderer: T.WebGLRenderer;
  private readonly scene = new T.Scene();
  private readonly camera = new T.PerspectiveCamera(34, 1, 0.1, 28);
  private readonly board = new T.Group();
  private readonly pieces = new T.Group();
  private readonly guides = new T.Group();
  private readonly foot = new RoundedBoxGeometry(4.24, 0.32, 4.24, 4, 0.106);
  private readonly panel = new RoundedBoxGeometry(4.03, 0.065, 4.03, 3, 0.029);
  private readonly tile = new RoundedBoxGeometry(1.28, 0.07, 1.28, 2, 0.028);
  private readonly socket = new T.CylinderGeometry(0.103, 0.106, 0.018, 28);
  private readonly disc = new T.LatheGeometry([
    new T.Vector2(0, 0), new T.Vector2(0.16, 0), new T.Vector2(0.183, 0.009),
    new T.Vector2(0.199, 0.027), new T.Vector2(0.204, 0.052), new T.Vector2(0.204, 0.093),
    new T.Vector2(0.199, 0.123), new T.Vector2(0.187, 0.146), new T.Vector2(0.168, 0.160),
    new T.Vector2(0.144, 0.167), new T.Vector2(0, 0.167),
  ], 40);
  private readonly ring = new T.TorusGeometry(0.095, 0.014, 8, 32).rotateX(-Math.PI / 2);
  private readonly cross = new RoundedBoxGeometry(0.23, 0.016, 0.028, 2, 0.008);
  private readonly halo = new T.TorusGeometry(0.235, 0.016, 8, 30).rotateX(-Math.PI / 2);
  private readonly shared = new Set<T.BufferGeometry>([
    this.foot, this.panel, this.tile, this.socket, this.disc, this.ring, this.cross, this.halo,
  ]);
  private readonly rim = new T.MeshStandardMaterial({ roughness: 0.65 });
  private readonly surface = new T.MeshStandardMaterial({ roughness: 0.74 });
  private grain?: T.DataTexture;
  private readonly groove = new T.MeshStandardMaterial({ color: '#292722', roughness: 0.95 });
  private readonly track = new T.MeshStandardMaterial({ roughness: 0.82 });
  private readonly token = {
    X: new T.MeshStandardMaterial({ roughness: 0.61 }),
    O: new T.MeshStandardMaterial({ roughness: 0.61 }),
  };
  private readonly mark = { X: new T.MeshBasicMaterial(), O: new T.MeshBasicMaterial() };
  private readonly highlights = new Map<string, T.MeshBasicMaterial>();
  private readonly light = new T.DirectionalLight('#fff5e4', 2.05);
  private readonly floor = new T.Mesh(new T.PlaneGeometry(30, 30), new T.ShadowMaterial({ opacity: 0.33 }));
  private readonly resize: ResizeObserver;
  private state?: PhysicalBoardState;
  private layout?: GameVariant;
  private queued = 0;
  private lost = false;

  constructor(
    private readonly host: HTMLElement,
    private readonly canvas: HTMLCanvasElement,
    private readonly onSettled: () => void,
  ) {
    this.renderer = new T.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'low-power' });
    this.renderer.setClearColor(0, 0);
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.autoUpdate = false;
    this.renderer.shadowMap.type = T.PCFShadowMap;
    this.renderer.toneMapping = T.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.16;
    this.light.position.set(-3.3, 7, 4.5);
    this.light.castShadow = true;
    this.light.shadow.mapSize.set(1024, 1024);
    Object.assign(this.light.shadow.camera, { left: -3.5, right: 3.5, top: 3.5, bottom: -3.5, far: 18 });
    this.light.shadow.normalBias = 0.025;
    this.floor.rotation.x = -Math.PI / 2;
    this.floor.position.y = -0.355;
    this.floor.receiveShadow = true;
    this.scene.add(this.floor, this.light, new T.HemisphereLight('#f4f6ff', '#655446', 2.1), this.board, this.pieces, this.guides);
    this.resize = new ResizeObserver(() => this.schedule());
    this.resize.observe(host);
    canvas.addEventListener('webglcontextlost', this.contextLost);
    canvas.addEventListener('webglcontextrestored', this.contextRestored);
  }

  update(state: PhysicalBoardState): void {
    const previous = this.state;
    this.state = state;
    if (this.layout !== state.variant) this.buildBoard(state.variant);
    if (previous?.colors !== state.colors || previous.neutralStarter !== state.neutralStarter ||
        previous.woodFinish !== state.woodFinish) this.setColors(state);
    if (previous?.pieces !== state.pieces) {
      for (const player of ['X', 'O'] as const) {
        this.token[player].color.set(state.pieces[player].mid);
        this.mark[player].color.set(state.pieces[player].emblem);
      }
    }
    if (previous?.cells !== state.cells || previous.variant !== state.variant) {
      this.buildPieces(state);
      this.renderer.shadowMap.needsUpdate = true;
    }
    if (previous?.guide !== state.guide || previous.winningLine !== state.winningLine) this.buildGuides(state);
    this.schedule();
  }

  dispose(): void {
    cancelAnimationFrame(this.queued);
    this.resize.disconnect();
    this.canvas.removeEventListener('webglcontextlost', this.contextLost);
    this.canvas.removeEventListener('webglcontextrestored', this.contextRestored);
    this.host.classList.remove('physical-board-active');
    this.host.style.removeProperty('--board-projection');
    this.scene.traverse(object => {
      if (object instanceof T.Mesh && !this.shared.has(object.geometry)) object.geometry.dispose();
    });
    this.shared.forEach(geometry => geometry.dispose());
    this.grain?.dispose();
    for (const material of [this.rim, this.surface, this.groove, this.track, this.floor.material,
      ...Object.values(this.token), ...Object.values(this.mark), ...this.highlights.values()]) material.dispose();
    this.light.shadow.dispose();
    this.renderer.dispose();
    this.renderer.forceContextLoss();
  }

  private readonly contextLost = (event: Event) => {
    event.preventDefault();
    this.showFallback();
  };

  private showFallback(): void {
    this.lost = true;
    this.host.classList.remove('physical-board-active');
    this.onSettled();
  }

  private readonly contextRestored = () => {
    this.lost = false;
    this.renderer.shadowMap.needsUpdate = true;
    this.schedule();
  };

  private setColors({ colors, neutralStarter, woodFinish }: PhysicalBoardState): void {
    if (neutralStarter) this.rim.color.set(neutralStarter === 'light' ? '#9d7751' : '#5c4635');
    else this.rim.color.setStyle(colors.frameBg).lerp(new T.Color('#785a40'), 0.30);
    this.surface.color.copy(this.rim.color).lerp(new T.Color('#c5ac8e'), 0.19);
    const trackColor = this.surface.color.getHSL({ h: 0, s: 0, l: 0 }).l > 0.35 ? '#694f39' : '#bfa98b';
    this.track.color.set(trackColor);
    const grain = woodFinish ? (this.grain ??= createWoodFinish()) : null;
    for (const material of [this.rim, this.surface]) {
      if (material.map === grain) continue;
      material.map = material.bumpMap = grain;
      material.bumpScale = 0.013;
      material.needsUpdate = true;
    }
  }

  private clear(group: T.Group): void {
    group.traverse(object => {
      if (object instanceof T.Mesh && !this.shared.has(object.geometry)) object.geometry.dispose();
    });
    group.clear();
  }

  private buildBoard(variant: GameVariant): void {
    this.layout = variant;
    this.clear(this.board);
    const slab = new T.Mesh(this.foot, this.rim);
    slab.position.y = -0.19;
    slab.castShadow = slab.receiveShadow = true;
    this.board.add(slab);

    if (variant === 'THREE') {
      for (const point of GRID) {
        const tile = new T.Mesh(this.tile, this.surface);
        place(tile, point, -0.036);
        tile.receiveShadow = true;
        this.board.add(tile);
      }
      return;
    }

    const panel = new T.Mesh(this.panel, this.surface);
    panel.position.y = -0.033;
    panel.receiveShadow = true;
    this.board.add(panel);

    for (const edge of getMorrisEdges(variant)) {
      const from = MORRIS_NODES[edge.from];
      const to = MORRIS_NODES[edge.to];
      this.addTrack(this.board, from, to, 0.068, 0.002, this.groove);
      this.addTrack(this.board, from, to, 0.031, 0.009, this.track);
    }
    for (const point of MORRIS_NODES) {
      const socket = new T.Mesh(this.socket, this.groove);
      place(socket, point, 0.012);
      this.board.add(socket);
      const collar = new T.Mesh(this.ring, this.track);
      place(collar, point, 0.023);
      this.board.add(collar);
    }
  }

  private buildPieces(state: PhysicalBoardState): void {
    this.pieces.clear();
    const points = state.variant === 'THREE' ? GRID : MORRIS_NODES;
    state.cells.forEach((player, index) => {
      if (!player || !points[index]) return;
      const piece = new T.Group();
      const body = new T.Mesh(this.disc, this.token[player]);
      body.castShadow = body.receiveShadow = true;
      piece.add(body);
      if (player === 'O') {
        const ring = new T.Mesh(this.ring, this.mark[player]);
        ring.position.y = 0.167;
        piece.add(ring);
      } else {
        for (const angle of [-Math.PI / 4, Math.PI / 4]) {
          const cross = new T.Mesh(this.cross, this.mark[player]);
          cross.position.y = 0.167;
          cross.rotation.y = angle;
          piece.add(cross);
        }
      }
      if (state.variant === 'THREE') piece.scale.setScalar(2);
      place(piece, points[index], state.variant === 'THREE' ? 0 : 0.023);
      this.pieces.add(piece);
    });
  }

  private buildGuides(state: PhysicalBoardState): void {
    this.clear(this.guides);
    const points = state.variant === 'THREE' ? GRID : MORRIS_NODES;
    for (const [index, color] of state.guide) {
      if (!points[index]) continue;
      const ring = new T.Mesh(this.halo, this.highlight(color));
      if (state.variant === 'THREE') ring.scale.setScalar(2.2);
      place(ring, points[index], 0.035);
      this.guides.add(ring);
    }
    const line = state.winningLine;
    if (line && points[line[0]] && points[line[line.length - 1]]) {
      const height = state.variant === 'THREE' ? 0.36 : 0.031;
      this.addTrack(this.guides, points[line[0]], points[line[line.length - 1]], 0.04, height, this.highlight('#f4bf58'));
    }
  }

  private highlight(color: string): T.MeshBasicMaterial {
    let material = this.highlights.get(color);
    if (!material) {
      material = new T.MeshBasicMaterial({ color, toneMapped: false });
      this.highlights.set(color, material);
    }
    return material;
  }

  private addTrack(group: T.Group, from: Point, to: Point, width: number, height: number, material: T.Material): void {
    const x = to.x - from.x;
    const y = to.y - from.y;
    const track = new T.Mesh(new T.BoxGeometry(Math.hypot(x, y) / 100, 0.009, width), material);
    track.rotation.y = -Math.atan2(y, x);
    track.receiveShadow = true;
    place(track, { x: (from.x + to.x) / 2, y: (from.y + to.y) / 2 }, height);
    group.add(track);
  }

  private schedule(): void {
    if (this.queued || this.lost) return;
    this.queued = requestAnimationFrame(() => {
      this.queued = 0;
      if (this.lost) return;
      try {
        this.render();
      } catch {
        this.showFallback();
      }
    });
  }

  private render(): void {
    const state = this.state;
    const width = this.host.clientWidth;
    const height = this.host.clientHeight;
    if (!state || !width || !height) return;
    const ratio = Math.min(window.devicePixelRatio || 1, 1.65);
    if (this.canvas.width !== Math.floor(width * ratio) || this.canvas.height !== Math.floor(height * ratio)) {
      this.renderer.setDrawingBufferSize(width, height, ratio);
    }
    this.fitCamera(state, width, height);
    this.renderer.render(this.scene, this.camera);
    this.host.style.setProperty('--board-projection', this.projectControls(width, height));
    if (!this.host.classList.contains('physical-board-active')) {
      this.host.classList.add('physical-board-active');
      this.onSettled();
    }
  }

  private fitCamera(state: PhysicalBoardState, width: number, height: number): void {
    const landscape = matchMedia('(orientation: landscape) and (max-height: 540px)').matches;
    const tableAdjustment = landscape && state.preset === 'TABLE' ? 5 : 0;
    const elevation = T.MathUtils.clamp(CAMERA_ELEVATION[state.preset] - state.pitch - tableAdjustment, 32, 90);
    const pitch = T.MathUtils.degToRad(elevation);
    const yaw = T.MathUtils.degToRad(state.yaw);
    const horizontal = 9 * Math.cos(pitch);
    this.camera.position.set(horizontal * Math.sin(yaw), 9 * Math.sin(pitch), horizontal * Math.cos(yaw));
    if (elevation === 90) this.camera.up.set(0, 0, -1);
    else this.camera.up.set(0, 1, 0);
    this.camera.lookAt(0, 0, 0);
    this.camera.aspect = width / height;
    this.camera.zoom = 1;
    this.camera.updateMatrixWorld();
    this.camera.updateProjectionMatrix();
    const bounds = new T.Box2();
    const point = new T.Vector3();
    const pieceExtent = state.variant === 'THREE' ? 1.75 : 1.87;
    const pieceHeight = state.variant === 'THREE' ? 0.35 : 0.21;
    // Include room for future pieces at the outermost playable points without zooming after a move.
    const levels = [[-0.35, 2.12], [0, 2.12], [pieceHeight, pieceExtent]];
    for (const [y, extent] of levels) {
      for (const x of [-extent, extent]) {
        for (const z of [-extent, extent]) {
          const { x: projectedX, y: projectedY } = point.set(x, y, z).project(this.camera);
          bounds.expandByPoint(new T.Vector2(projectedX, projectedY));
        }
      }
    }
    const side = landscape ? (width >= 720 && state.variant !== 'THREE' ? 108 : 85) : 12;
    const availableWidth = Math.max(width * 0.50, width - 2 * side);
    const size = bounds.getSize(new T.Vector2());
    const center = bounds.getCenter(new T.Vector2());
    const availableHeight = landscape ? height - 14 : height * 0.90;
    this.camera.zoom = Math.min(2 * availableWidth / (width * size.x), 2 * availableHeight / (height * size.y));
    this.camera.updateProjectionMatrix();
    this.camera.projectionMatrix.elements[8] += center.x * this.camera.zoom;
    this.camera.projectionMatrix.elements[9] += center.y * this.camera.zoom;
    this.camera.projectionMatrixInverse.copy(this.camera.projectionMatrix).invert();
  }

  // Map the 400px DOM control plane to the same camera projection used by WebGL.
  private projectControls(width: number, height: number): string {
    const matrix = new T.Matrix4().multiplyMatrices(this.camera.projectionMatrix, this.camera.matrixWorldInverse);
    const origin = new T.Vector4(-2, 0, -2, 1).applyMatrix4(matrix);
    const colX = new T.Vector4(0.01, 0, 0, 0).applyMatrix4(matrix);
    const colY = new T.Vector4(0, 0, 0.01, 0).applyMatrix4(matrix);
    const column = (p: T.Vector4) => [(p.x + p.w) * width / 2, (p.w - p.y) * height / 2, 0, p.w];
    const values = [...column(colX), ...column(colY), 0, 0, origin.w, 0, ...column(origin)];
    return `matrix3d(${values.map(value => value / origin.w).join(',')})`;
  }
}
