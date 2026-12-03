import * as T from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import type { BoardColorTokens, PieceShades } from './color-palette';
import { BOARD_FINISHES, createFinishTexture, createPieceBody, getPieceFinish } from './dooz-3d-finishes';
import type { BoardFinish, TexturePattern } from './dooz-3d-finishes';
import type { CameraPreset } from './dooz-3d-stage';
import type { BoardTheme, CellValue, ColorMode, GameVariant, PieceStyle, Player } from './dooz.types';
import { getMorrisEdges, MORRIS_NODES } from './morris-engine';

type Point = { x: number; y: number };

export interface PhysicalBoardState {
  variant: GameVariant;
  cells: readonly CellValue[];
  colors: BoardColorTokens;
  neutralStarter: ColorMode | null;
  boardTheme: BoardTheme;
  pieceStyle: PieceStyle;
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

function place(mesh: T.Object3D, point: Point, height: number): void {
  mesh.position.set((point.x - 200) / 100, height, (point.y - 200) / 100);
}

function solidColor(css: string): string {
  return css.replace(/^rgba\((.*),[^,]+\)$/, 'rgb($1)');
}

function createStudioReflection(): T.DataTexture {
  const width = 128;
  const height = 64;
  const pixels = new Uint8Array(width * height * 4);
  for (let y = 0; y < height; y++) {
    const elevation = y / (height - 1);
    for (let x = 0; x < width; x++) {
      const angle = x / (width - 1);
      // Broad softboxes produce continuous highlights as the board rotates.
      const key = Math.exp(-(((angle - 0.31) / 0.065) ** 2 + ((elevation - 0.74) / 0.17) ** 2));
      const fill = Math.exp(-(((angle - 0.77) / 0.08) ** 2 + ((elevation - 0.62) / 0.12) ** 2));
      const ambient = 12 + 24 * elevation;
      const offset = (y * width + x) * 4;
      pixels[offset] = Math.min(255, ambient + 226 * key + 104 * fill);
      pixels[offset + 1] = Math.min(255, ambient + 204 * key + 139 * fill);
      pixels[offset + 2] = Math.min(255, ambient + 174 * key + 183 * fill);
      pixels[offset + 3] = 255;
    }
  }
  const texture = new T.DataTexture(pixels, width, height);
  texture.mapping = T.EquirectangularReflectionMapping;
  texture.magFilter = texture.minFilter = T.LinearFilter;
  texture.needsUpdate = true;
  return texture;
}

function createContactShadow(): T.DataTexture {
  const size = 32;
  const pixels = new Uint8Array(size * size * 4);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const distance = Math.hypot(2 * x / (size - 1) - 1, 2 * y / (size - 1) - 1);
      const value = 255 * Math.max(0, 1 - distance ** 2) ** 2;
      const offset = (y * size + x) * 4;
      pixels[offset] = pixels[offset + 1] = pixels[offset + 2] = value;
      pixels[offset + 3] = 255;
    }
  }
  const texture = new T.DataTexture(pixels, size, size);
  texture.magFilter = texture.minFilter = T.LinearFilter;
  texture.needsUpdate = true;
  return texture;
}

/** Renders on demand. The projected DOM board still owns input and accessibility. */
export class DoozPhysicalBoard {
  private readonly renderer: T.WebGLRenderer;
  private readonly scene = new T.Scene();
  private readonly camera = new T.PerspectiveCamera(34, 1, 0.1, 28);
  private readonly board = new T.Group();
  private readonly pieces = new T.Group();
  private readonly guides = new T.Group();
  private readonly foot = new RoundedBoxGeometry(4.24, 0.25, 4.24, 4, 0.082);
  private readonly plinth = new RoundedBoxGeometry(4.15, 0.09, 4.15, 4, 0.040);
  private readonly inlay = new RoundedBoxGeometry(4.02, 0.014, 0.022, 2, 0.006);
  private readonly panel = new RoundedBoxGeometry(4.03, 0.065, 4.03, 3, 0.029);
  private readonly tile = new RoundedBoxGeometry(1.28, 0.07, 1.28, 2, 0.028);
  private readonly socket = new T.CylinderGeometry(0.103, 0.106, 0.018, 28);
  private readonly ring = new T.TorusGeometry(0.095, 0.014, 8, 32).rotateX(-Math.PI / 2);
  private readonly cross = new RoundedBoxGeometry(0.23, 0.016, 0.028, 2, 0.008);
  private readonly pieceRim = new T.TorusGeometry(0.122, 0.007, 6, 32).rotateX(-Math.PI / 2);
  private readonly stud = new T.SphereGeometry(0.016, 8, 6).scale(1, 0.55, 1);
  private readonly halo = new T.TorusGeometry(0.235, 0.016, 8, 30).rotateX(-Math.PI / 2);
  private readonly contact = new T.PlaneGeometry(0.61, 0.61).rotateX(-Math.PI / 2);
  private readonly shared = new Set<T.BufferGeometry>([
    this.foot, this.plinth, this.inlay, this.panel, this.tile, this.socket, this.ring,
    this.cross, this.pieceRim, this.stud, this.halo, this.contact,
  ]);
  private readonly rim = new T.MeshStandardMaterial({ roughness: 0.65 });
  private readonly surface = new T.MeshStandardMaterial({ roughness: 0.74 });
  private readonly textures = new Map<TexturePattern, T.DataTexture>();
  private readonly reflection = createStudioReflection();
  private readonly shadowTexture = createContactShadow();
  private readonly contactMaterial = new T.MeshBasicMaterial({
    color: '#0a0807', alphaMap: this.shadowTexture, transparent: true, opacity: 0.52, depthWrite: false,
  });
  private bodies?: Record<Player, T.BufferGeometry>;
  private readonly groove = new T.MeshStandardMaterial({ color: '#292722', roughness: 0.95 });
  private readonly edge = new T.MeshStandardMaterial({ roughness: 0.65 });
  private readonly track = new T.MeshStandardMaterial({ roughness: 0.40, metalness: 0.35 });
  private readonly token = {
    X: new T.MeshPhysicalMaterial({ roughness: 0.61, clearcoatRoughness: 0.20 }),
    O: new T.MeshPhysicalMaterial({ roughness: 0.61, clearcoatRoughness: 0.20 }),
  };
  private readonly mark = {
    X: new T.MeshStandardMaterial({ roughness: 0.34, metalness: 0.16 }),
    O: new T.MeshStandardMaterial({ roughness: 0.34, metalness: 0.16 }),
  };
  private readonly trim = { X: new T.MeshStandardMaterial(), O: new T.MeshStandardMaterial() };
  private readonly highlights = new Map<string, T.MeshBasicMaterial>();
  private readonly light = new T.DirectionalLight('#fff1dd', 2.75);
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
    this.renderer.toneMappingExposure = 1.08;
    this.scene.environment = this.reflection;
    this.scene.environmentIntensity = 0.9;
    this.light.position.set(-3.3, 7, 4.5);
    this.light.castShadow = true;
    this.light.shadow.mapSize.set(1024, 1024);
    Object.assign(this.light.shadow.camera, { left: -3.5, right: 3.5, top: 3.5, bottom: -3.5, far: 18 });
    this.light.shadow.normalBias = 0.014;
    this.floor.rotation.x = -Math.PI / 2;
    this.floor.position.y = -0.355;
    this.floor.receiveShadow = true;
    const rimLight = new T.DirectionalLight('#c2dcff', 0.65);
    rimLight.position.set(3, 2.5, -4);
    this.scene.add(this.floor, this.light, rimLight, new T.HemisphereLight('#e6eeff', '#7c523a', 1.1),
      this.board, this.pieces, this.guides);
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
        previous.boardTheme !== state.boardTheme) this.setColors(state);
    const newPieceStyle = previous?.pieceStyle !== state.pieceStyle;
    if (newPieceStyle) this.setPieceBodies(state.pieceStyle);
    if (newPieceStyle || previous?.pieces !== state.pieces) this.setPieceMaterials(state);
    if (newPieceStyle || previous?.cells !== state.cells || previous.variant !== state.variant) {
      this.buildPieces(state);
      this.renderer.shadowMap.needsUpdate = true;
    }
    if (newPieceStyle || previous?.guide !== state.guide || previous.winningLine !== state.winningLine) this.buildGuides(state);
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
    this.textures.forEach(texture => texture.dispose());
    this.reflection.dispose();
    this.shadowTexture.dispose();
    for (const material of [this.rim, this.surface, this.groove, this.edge, this.track, this.contactMaterial, this.floor.material,
      ...Object.values(this.token), ...Object.values(this.mark), ...Object.values(this.trim), ...this.highlights.values()]) material.dispose();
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

  private setColors({ colors, neutralStarter, boardTheme }: PhysicalBoardState): void {
    const finish: BoardFinish = BOARD_FINISHES[neutralStarter ? 'walnut' : boardTheme];
    if (neutralStarter) {
      this.rim.color.set(neutralStarter === 'light' ? '#9d7751' : '#5c4635');
      this.surface.color.copy(this.rim.color).lerp(new T.Color('#c5ac8e'), 0.19);
      this.track.color.set(neutralStarter === 'light' ? '#694f39' : '#bfa98b');
      this.groove.color.set('#292722');
      this.edge.color.copy(this.rim.color).multiplyScalar(0.55);
    } else {
      this.rim.color.set(solidColor(colors.frameBg));
      this.surface.color.set(solidColor(colors.cellBg));
      this.track.color.set(solidColor(colors.trackStroke));
      this.groove.color.set(solidColor(colors.slabEdge));
      this.edge.color.copy(this.groove.color);
    }

    this.track.color.lerp(this.surface.color, 0.12);
    this.rim.roughness = finish.roughness;
    this.surface.roughness = finish.roughness;
    this.rim.metalness = finish.metalness;
    this.surface.metalness = finish.metalness;
    this.edge.metalness = finish.metalness * 0.75;
    this.setTexture(this.rim, finish.frame, finish.bump);
    this.setTexture(this.surface, finish.surface, finish.bump);
  }

  private setTexture(material: T.MeshStandardMaterial, pattern?: TexturePattern, bump = 0): void {
    let texture = pattern ? this.textures.get(pattern) ?? null : null;
    if (pattern && !texture) {
      texture = createFinishTexture(pattern);
      this.textures.set(pattern, texture);
    }
    if (material.map !== texture) {
      material.map = material.bumpMap = texture;
      material.needsUpdate = true;
    }
    material.bumpScale = bump;
  }

  private setPieceBodies(style: PieceStyle): void {
    this.pieces.clear();
    for (const body of Object.values(this.bodies ?? {})) {
      this.shared.delete(body);
      body.dispose();
    }
    this.bodies = { X: createPieceBody(style, 'X'), O: createPieceBody(style, 'O') };
    for (const body of Object.values(this.bodies)) this.shared.add(body);
  }

  private setPieceMaterials({ pieceStyle, pieces }: PhysicalBoardState): void {
    const finish = getPieceFinish(pieceStyle);
    for (const player of ['X', 'O'] as const) {
      const shades = pieces[player];
      const material = this.token[player];
      material.color.set(shades.mid);
      material.roughness = finish.roughness;
      material.metalness = finish.metalness;
      material.emissive.set(shades.mid);
      material.emissiveIntensity = (finish.glow ?? 0) * 0.65;
      material.clearcoat = (1 - finish.roughness) * 0.65;
      const faceted = finish.shape === 'cut';
      if (material.flatShading !== faceted) {
        material.flatShading = faceted;
        material.needsUpdate = true;
      }
      this.setTexture(material, finish.texture, 0.006);
      this.mark[player].color.set(shades.emblem);
      this.trim[player].color.set(shades.stroke);
      this.trim[player].roughness = Math.min(0.55, finish.roughness);
      this.trim[player].metalness = finish.metalness;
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
    slab.position.y = -0.155;
    slab.castShadow = slab.receiveShadow = true;
    const plinth = new T.Mesh(this.plinth, this.edge);
    plinth.position.y = -0.305;
    plinth.castShadow = plinth.receiveShadow = true;
    this.board.add(plinth, slab);
    for (let side = 0; side < 4; side++) {
      const angle = side * Math.PI / 2;
      const rail = new T.Mesh(this.inlay, this.track);
      rail.position.set(Math.sin(angle) * 2.052, -0.025, Math.cos(angle) * 2.052);
      rail.rotation.y = angle;
      rail.receiveShadow = true;
      this.board.add(rail);
    }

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
    const bodies = this.bodies;
    if (!bodies) return;
    const finish = getPieceFinish(state.pieceStyle);
    const points = state.variant === 'THREE' ? GRID : MORRIS_NODES;
    state.cells.forEach((player, index) => {
      if (!player || !points[index]) return;
      const piece = new T.Group();
      const shadow = new T.Mesh(this.contact, this.contactMaterial);
      if (state.variant === 'THREE') shadow.scale.setScalar(2);
      place(shadow, points[index], 0.016);
      this.pieces.add(shadow);
      const body = new T.Mesh(bodies[player], this.token[player]);
      body.castShadow = body.receiveShadow = true;
      piece.add(body);
      if (player === 'O') {
        const ring = new T.Mesh(this.ring, this.mark[player]);
        ring.position.y = finish.height;
        piece.add(ring);
      } else {
        for (const angle of [-Math.PI / 4, Math.PI / 4]) {
          const cross = new T.Mesh(this.cross, this.mark[player]);
          cross.position.y = finish.height;
          cross.rotation.y = angle;
          piece.add(cross);
        }
      }
      if (finish.rim) {
        const rim = new T.Mesh(this.pieceRim, this.trim[player]);
        rim.position.y = finish.height - 0.003;
        piece.add(rim);
      }
      if (finish.studs) {
        for (let index = 0; index < finish.studs; index++) {
          const angle = 2 * Math.PI * index / finish.studs;
          const accent = new T.Mesh(this.stud, this.trim[player]);
          accent.position.set(0.127 * Math.cos(angle), finish.height * 0.96, 0.127 * Math.sin(angle));
          piece.add(accent);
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
      const height = state.variant === 'THREE' ? 2 * getPieceFinish(state.pieceStyle).height + 0.035 : 0.031;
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
    const top = getPieceFinish(state.pieceStyle).height;
    const pieceHeight = state.variant === 'THREE' ? 2 * top + 0.035 : top + 0.04;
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
