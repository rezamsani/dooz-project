import * as T from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import type { BoardColorTokens, PieceShades } from './color-palette';
import {
  BOARD_FINISHES,
  createCrossGeometry,
  createFinishTextures,
  createPieceBody,
  getPieceFinish,
} from './dooz-3d-finishes';
import type { BoardFinish, FinishTextureSet, TexturePattern } from './dooz-3d-finishes';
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

interface DropAnimation {
  startMs: number | null;
  piece: T.Group;
  shadow: T.Mesh;
  baseY: number;
  baseScale: number;
  shadowScale: number;
}

const GRID = Array.from({ length: 9 }, (_, index) => ({
  x: (index % 3 + 0.5) * 400 / 3,
  y: (Math.floor(index / 3) + 0.5) * 400 / 3,
}));

const CAMERA_ELEVATION = { TABLE: 58, TOP: 90, CINEMA: 45 } satisfies Record<CameraPreset, number>;
const DROP_DURATION_MS = 55;

function enrichPieceColor(hex: string, target: T.Color): void {
  target.set(hex);
  const hsl = { h: 0, s: 0, l: 0 };
  target.getHSL(hsl);
  if (hsl.s > 0.08) {
    // Counteract ACES Filmic & studio light desaturation so painted/resin pieces stay deeply saturated.
    hsl.s = Math.min(1, hsl.s * 1.32 + 0.08);
    hsl.l = Math.max(0.11, Math.min(0.42, hsl.l * 0.54));
    target.setHSL(hsl.h, hsl.s, hsl.l);
  }
}

function place(mesh: T.Object3D, point: Point, height: number): void {
  mesh.position.set((point.x - 200) / 100, height, (point.y - 200) / 100);
}

function solidColor(css: string): string {
  return css.replace(/^rgba\((.*),[^,]+\)$/, 'rgb($1)');
}

function createStudioFallbackReflection(): T.DataTexture {
  const width = 128;
  const height = 64;
  const pixels = new Uint8Array(width * height * 4);
  for (let y = 0; y < height; y++) {
    const elevation = y / (height - 1);
    for (let x = 0; x < width; x++) {
      const angle = x / (width - 1);
      const key = Math.exp(-(((angle - 0.31) / 0.065) ** 2 + ((elevation - 0.74) / 0.17) ** 2));
      const fill = Math.exp(-(((angle - 0.77) / 0.08) ** 2 + ((elevation - 0.62) / 0.12) ** 2));
      const ambient = 14 + 26 * elevation;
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
  const size = 64;
  const pixels = new Uint8Array(size * size * 4);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const distance = Math.hypot(2 * x / (size - 1) - 1, 2 * y / (size - 1) - 1);
      const core = Math.exp(-distance * distance * 5.2);
      const penumbra = Math.max(0, 1 - distance ** 2) ** 2.4;
      const value = 255 * Math.min(1, 0.55 * core + 0.55 * penumbra);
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

  // Crafted multi-tier board geometries
  private readonly foot = new RoundedBoxGeometry(4.28, 0.25, 4.28, 5, 0.088);
  private readonly plinth = new RoundedBoxGeometry(4.18, 0.10, 4.18, 5, 0.044);
  private readonly trayBed = new RoundedBoxGeometry(3.98, 0.036, 3.98, 3, 0.02);
  private readonly inlay = new RoundedBoxGeometry(4.06, 0.018, 0.028, 3, 0.008);
  private readonly cornerCap = new RoundedBoxGeometry(0.11, 0.018, 0.11, 3, 0.008);
  private readonly panel = new RoundedBoxGeometry(4.03, 0.068, 4.03, 4, 0.032);
  private readonly tile = new RoundedBoxGeometry(1.23, 0.072, 1.23, 4, 0.036);
  private readonly tileWell = new T.CylinderGeometry(0.415, 0.395, 0.008, 44);
  private readonly tileBezel = new T.TorusGeometry(0.422, 0.009, 10, 44).rotateX(-Math.PI / 2);
  private readonly tilePocketShadow = new T.RingGeometry(0.365, 0.420, 44).rotateX(-Math.PI / 2);
  private readonly socket = new T.CylinderGeometry(0.104, 0.108, 0.018, 32);
  private readonly socketPip = new T.CylinderGeometry(0.032, 0.034, 0.010, 20);
  private readonly socketCollar = new T.TorusGeometry(0.098, 0.015, 10, 36).rotateX(-Math.PI / 2);

  // Sculpted piece emblem & accent geometries
  private readonly ring = new T.TorusGeometry(0.095, 0.022, 18, 44).rotateX(-Math.PI / 2);
  private readonly cross = createCrossGeometry();
  private readonly topInlay = new T.TorusGeometry(0.132, 0.0055, 8, 40).rotateX(-Math.PI / 2);
  private readonly pieceRim = new T.TorusGeometry(0.146, 0.0085, 8, 40).rotateX(-Math.PI / 2);
  private readonly stud = new T.SphereGeometry(0.017, 10, 8).scale(1, 0.58, 1);
  private readonly halo = new T.TorusGeometry(0.236, 0.018, 12, 40).rotateX(-Math.PI / 2);
  private readonly contact = new T.PlaneGeometry(0.66, 0.66).rotateX(-Math.PI / 2);

  private readonly shared = new Set<T.BufferGeometry>([
    this.foot, this.plinth, this.trayBed, this.inlay, this.cornerCap, this.panel,
    this.tile, this.tileWell, this.tileBezel, this.tilePocketShadow, this.socket, this.socketPip, this.socketCollar,
    this.ring, this.cross, this.topInlay, this.pieceRim, this.stud, this.halo, this.contact,
  ]);

  private readonly rim = new T.MeshPhysicalMaterial({ roughness: 0.56, clearcoatRoughness: 0.18 });
  private readonly surface = new T.MeshPhysicalMaterial({ roughness: 0.64, clearcoatRoughness: 0.18 });
  private readonly pocketSurface = new T.MeshPhysicalMaterial({ roughness: 0.72, clearcoatRoughness: 0.24 });
  private readonly pocketShade = new T.MeshBasicMaterial({ color: '#090705', transparent: true, opacity: 0.22, depthWrite: false });
  private readonly textures = new Map<TexturePattern, FinishTextureSet>();
  private readonly envTarget: T.WebGLRenderTarget | null;
  private readonly fallbackReflection: T.DataTexture | null;
  private readonly shadowTexture = createContactShadow();
  private readonly contactMaterial = new T.MeshBasicMaterial({
    color: '#070504', alphaMap: this.shadowTexture, transparent: true, opacity: 0.56, depthWrite: false,
  });
  private bodies?: Record<Player, T.BufferGeometry>;
  private readonly groove = new T.MeshStandardMaterial({ color: '#24201c', roughness: 0.92, metalness: 0.05 });
  private readonly edge = new T.MeshStandardMaterial({ roughness: 0.58 });
  private readonly track = new T.MeshPhysicalMaterial({ roughness: 0.30, metalness: 0.45, clearcoat: 0.35, clearcoatRoughness: 0.18 });
  private readonly cornerMetal = new T.MeshPhysicalMaterial({ roughness: 0.24, metalness: 0.78, clearcoat: 0.45 });
  private readonly token = {
    X: new T.MeshPhysicalMaterial({ roughness: 0.44, clearcoatRoughness: 0.06 }),
    O: new T.MeshPhysicalMaterial({ roughness: 0.44, clearcoatRoughness: 0.06 }),
  };
  private readonly mark = {
    X: new T.MeshPhysicalMaterial({ roughness: 0.24, metalness: 0.24, clearcoat: 0.55, clearcoatRoughness: 0.14 }),
    O: new T.MeshPhysicalMaterial({ roughness: 0.24, metalness: 0.24, clearcoat: 0.55, clearcoatRoughness: 0.14 }),
  };
  private readonly trim = {
    X: new T.MeshPhysicalMaterial({ clearcoat: 0.4 }),
    O: new T.MeshPhysicalMaterial({ clearcoat: 0.4 }),
  };
  private readonly highlights = new Map<string, T.MeshStandardMaterial>();
  private readonly light = new T.DirectionalLight('#ffefd6', 2.65);
  private readonly floor = new T.Mesh(new T.PlaneGeometry(30, 30), new T.ShadowMaterial({ opacity: 0.36 }));
  private readonly resize: ResizeObserver;
  private readonly activeDrops: DropAnimation[] = [];
  private previousCells: readonly CellValue[] = [];
  private previousVariant?: GameVariant;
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
    this.renderer.toneMappingExposure = 1.00;

    let envTarget: T.WebGLRenderTarget | null = null;
    try {
      const pmrem = new T.PMREMGenerator(this.renderer);
      const room = new RoomEnvironment();
      envTarget = pmrem.fromScene(room, 0.04);
      room.dispose();
      pmrem.dispose();
    } catch {
      envTarget = null;
    }
    this.envTarget = envTarget;
    this.fallbackReflection = envTarget ? null : createStudioFallbackReflection();
    this.scene.environment = this.envTarget?.texture ?? this.fallbackReflection;
    this.scene.environmentIntensity = 0.66;

    this.light.position.set(-3.2, 6.8, 4.4);
    this.light.intensity = 2.05;
    this.light.castShadow = true;
    this.light.shadow.mapSize.set(1024, 1024);
    this.light.shadow.radius = 1.6;
    Object.assign(this.light.shadow.camera, { left: -2.55, right: 2.55, top: 2.55, bottom: -2.55, near: 1.5, far: 15 });
    this.light.shadow.normalBias = 0.012;
    this.light.shadow.bias = -0.0003;

    this.floor.rotation.x = -Math.PI / 2;
    this.floor.position.y = -0.358;
    this.floor.receiveShadow = true;

    const rimLight = new T.DirectionalLight('#b9d8ff', 0.68);
    rimLight.position.set(3.4, 3.0, -4.2);

    const accentPoint = new T.PointLight('#ffe8c4', 0.72, 11, 1.8);
    accentPoint.position.set(2.5, 2.2, 2.6);

    this.scene.add(
      this.floor,
      this.light,
      rimLight,
      accentPoint,
      new T.HemisphereLight('#e6eefc', '#5b3c27', 0.34),
      this.board,
      this.pieces,
      this.guides,
    );

    this.resize = new ResizeObserver(() => this.schedule());
    this.resize.observe(host);
    canvas.addEventListener('webglcontextlost', this.contextLost);
    canvas.addEventListener('webglcontextrestored', this.contextRestored);
  }

  update(state: PhysicalBoardState): void {
    const previous = this.state;
    this.state = state;
    if (this.layout !== state.variant) this.buildBoard(state.variant);
    if (
      previous?.colors !== state.colors ||
      previous.neutralStarter !== state.neutralStarter ||
      previous.boardTheme !== state.boardTheme
    ) {
      this.setColors(state);
    }
    const newPieceStyle = previous?.pieceStyle !== state.pieceStyle;
    if (newPieceStyle) this.setPieceBodies(state.pieceStyle);
    if (newPieceStyle || previous?.pieces !== state.pieces) this.setPieceMaterials(state);
    if (newPieceStyle || previous?.cells !== state.cells || previous.variant !== state.variant) {
      this.buildPieces(state);
      if (!this.activeDrops.length) this.renderer.shadowMap.needsUpdate = true;
    }
    if (newPieceStyle || previous?.guide !== state.guide || previous.winningLine !== state.winningLine) {
      this.buildGuides(state);
    }
    this.schedule();
  }

  dispose(): void {
    cancelAnimationFrame(this.queued);
    this.activeDrops.length = 0;
    this.resize.disconnect();
    this.canvas.removeEventListener('webglcontextlost', this.contextLost);
    this.canvas.removeEventListener('webglcontextrestored', this.contextRestored);
    this.host.classList.remove('physical-board-active');
    this.host.style.removeProperty('--board-projection');
    this.scene.traverse(object => {
      if (object instanceof T.Mesh && !this.shared.has(object.geometry)) object.geometry.dispose();
    });
    this.shared.forEach(geometry => geometry.dispose());
    for (const set of this.textures.values()) {
      set.map.dispose();
      set.bumpMap.dispose();
      set.roughnessMap.dispose();
    }
    this.textures.clear();
    this.envTarget?.dispose();
    this.fallbackReflection?.dispose();
    this.shadowTexture.dispose();
    for (const material of [
      this.rim, this.surface, this.pocketSurface, this.pocketShade, this.groove, this.edge, this.track, this.cornerMetal,
      this.contactMaterial, this.floor.material,
      ...Object.values(this.token), ...Object.values(this.mark), ...Object.values(this.trim), ...this.highlights.values(),
    ]) {
      material.dispose();
    }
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
    this.activeDrops.length = 0;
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
      this.rim.color.set(neutralStarter === 'light' ? '#9c744e' : '#584130');
      this.surface.color.copy(this.rim.color).lerp(new T.Color('#cab192'), 0.22);
      this.track.color.set(neutralStarter === 'light' ? '#6a4d35' : '#cdb390');
      this.groove.color.set('#221d18');
      this.edge.color.copy(this.rim.color).multiplyScalar(0.54);
    } else {
      this.rim.color.set(solidColor(colors.frameBg));
      this.surface.color.set(solidColor(colors.cellBg));
      this.track.color.set(solidColor(colors.trackStroke));
      this.groove.color.set(solidColor(colors.slabEdge));
      this.edge.color.copy(this.groove.color);
    }

    this.track.color.lerp(this.surface.color, 0.10);
    this.cornerMetal.color.copy(this.track.color).lerp(new T.Color('#e6c47a'), 0.42);
    this.rim.roughness = finish.roughness;
    this.surface.roughness = finish.roughness;
    this.rim.metalness = finish.metalness;
    this.surface.metalness = finish.metalness;
    this.rim.clearcoat = finish.clearcoat ?? 0;
    this.surface.clearcoat = finish.clearcoat ?? 0;
    this.rim.sheen = finish.sheen ?? 0;
    this.surface.sheen = finish.sheen ?? 0;
    if (this.rim.sheen > 0) this.rim.sheenColor.copy(this.rim.color).lerp(new T.Color('#ffffff'), 0.45);
    if (this.surface.sheen > 0) this.surface.sheenColor.copy(this.surface.color).lerp(new T.Color('#ffffff'), 0.45);
    this.rim.envMapIntensity = finish.envIntensity ?? 1;
    this.surface.envMapIntensity = finish.envIntensity ?? 1;
    this.pocketSurface.color.copy(this.surface.color).multiplyScalar(0.84);
    this.pocketSurface.roughness = Math.min(0.95, finish.roughness + 0.14);
    this.pocketSurface.metalness = finish.metalness * 0.7;
    this.pocketSurface.clearcoat = (finish.clearcoat ?? 0) * 0.45;
    this.pocketSurface.envMapIntensity = (finish.envIntensity ?? 1) * 0.7;
    this.edge.metalness = finish.metalness * 0.75;
    this.setTexture(this.rim, finish.frame, finish.bump);
    this.setTexture(this.surface, finish.surface, finish.bump);
    this.setTexture(this.pocketSurface, finish.surface, (finish.bump ?? 0) * 0.8);
  }

  private setTexture(
    material: T.MeshPhysicalMaterial,
    pattern?: TexturePattern,
    bump = 0,
  ): void {
    let set = pattern ? this.textures.get(pattern) ?? null : null;
    if (pattern && !set) {
      set = createFinishTextures(pattern);
      this.textures.set(pattern, set);
    }
    const nextMap = set?.map ?? null;
    const nextBump = set?.bumpMap ?? null;
    const nextRough = set?.roughnessMap ?? null;
    if (material.map !== nextMap || material.bumpMap !== nextBump || material.roughnessMap !== nextRough) {
      material.map = nextMap;
      material.bumpMap = nextBump;
      material.roughnessMap = nextRough;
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
      enrichPieceColor(shades.mid, material.color);
      material.roughness = finish.roughness;
      material.metalness = finish.metalness;
      material.emissive.copy(material.color);
      material.emissiveIntensity = (finish.glow ?? 0) * 0.5;
      material.clearcoat = (finish.clearcoat ?? (1 - finish.roughness) * 0.65) * 0.52;
      material.envMapIntensity = finish.metalness > 0.25 || (finish.ior ?? 0) > 1.5 ? 0.82 : 0.36;
      material.ior = finish.ior ?? 1.5;
      material.iridescence = finish.iridescence ?? 0;
      material.sheen = finish.sheen ?? 0;
      if (material.sheen > 0) material.sheenColor.copy(material.color).lerp(new T.Color('#ffffff'), 0.22);
      const faceted = finish.shape === 'cut';
      if (material.flatShading !== faceted) {
        material.flatShading = faceted;
        material.needsUpdate = true;
      }
      this.setTexture(material, finish.texture, 0.009);
      this.mark[player].color.set(shades.emblem);
      this.mark[player].emissive.set(shades.emblem);
      this.mark[player].emissiveIntensity = (finish.glow ?? 0) * 0.45;
      this.trim[player].color.set(shades.stroke);
      this.trim[player].roughness = Math.min(0.45, finish.roughness + 0.05);
      this.trim[player].metalness = Math.max(0.35, finish.metalness);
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

    // Mitered border rails + 4 corner brass/inlay brackets
    for (let side = 0; side < 4; side++) {
      const angle = side * Math.PI / 2;
      const rail = new T.Mesh(this.inlay, this.track);
      rail.position.set(Math.sin(angle) * 2.065, -0.022, Math.cos(angle) * 2.065);
      rail.rotation.y = angle;
      rail.receiveShadow = true;
      this.board.add(rail);
    }
    for (const sx of [-1, 1]) {
      for (const sz of [-1, 1]) {
        const cap = new T.Mesh(this.cornerCap, this.cornerMetal);
        cap.position.set(sx * 2.04, -0.018, sz * 2.04);
        cap.receiveShadow = cap.castShadow = true;
        this.board.add(cap);
      }
    }

    if (variant === 'THREE') {
      // Recessed dark bed behind tiles so crevices read with real tabletop depth
      const bed = new T.Mesh(this.trayBed, this.groove);
      bed.position.y = -0.052;
      bed.receiveShadow = true;
      this.board.add(bed);
      for (const point of GRID) {
        const tile = new T.Mesh(this.tile, this.surface);
        place(tile, point, -0.036);
        tile.castShadow = tile.receiveShadow = true;
        this.board.add(tile);

        const pocket = new T.Mesh(this.tileWell, this.pocketSurface);
        place(pocket, point, -0.002);
        pocket.receiveShadow = true;
        this.board.add(pocket);

        const pocketAo = new T.Mesh(this.tilePocketShadow, this.pocketShade);
        place(pocketAo, point, 0.0025);
        this.board.add(pocketAo);

        const pocketRim = new T.Mesh(this.tileBezel, this.track);
        place(pocketRim, point, 0.003);
        pocketRim.receiveShadow = true;
        this.board.add(pocketRim);
      }
      return;
    }

    const panel = new T.Mesh(this.panel, this.surface);
    panel.position.y = -0.034;
    panel.receiveShadow = true;
    this.board.add(panel);

    for (const edge of getMorrisEdges(variant)) {
      const from = MORRIS_NODES[edge.from];
      const to = MORRIS_NODES[edge.to];
      this.addTrack(this.board, from, to, 0.072, 0.003, this.groove);
      this.addTrack(this.board, from, to, 0.032, 0.009, this.track);
    }
    for (const point of MORRIS_NODES) {
      const socket = new T.Mesh(this.socket, this.groove);
      place(socket, point, 0.011);
      socket.receiveShadow = true;
      const pip = new T.Mesh(this.socketPip, this.cornerMetal);
      place(pip, point, 0.016);
      pip.receiveShadow = true;
      const collar = new T.Mesh(this.socketCollar, this.track);
      place(collar, point, 0.022);
      collar.castShadow = collar.receiveShadow = true;
      this.board.add(socket, pip, collar);
    }
  }

  private buildPieces(state: PhysicalBoardState): void {
    this.pieces.clear();
    this.activeDrops.length = 0;
    const bodies = this.bodies;
    if (!bodies) return;

    const finish = getPieceFinish(state.pieceStyle);
    const points = state.variant === 'THREE' ? GRID : MORRIS_NODES;
    const canAnimate =
      this.previousVariant === state.variant &&
      !matchMedia('(prefers-reduced-motion: reduce)').matches;

    state.cells.forEach((player, index) => {
      if (!player || !points[index]) return;
      const piece = new T.Group();
      const shadow = new T.Mesh(this.contact, this.contactMaterial);
      const shadowScale = state.variant === 'THREE' ? 2.0 : 1.0;
      shadow.scale.setScalar(shadowScale);
      place(shadow, points[index], state.variant === 'THREE' ? 0.007 : 0.016);
      this.pieces.add(shadow);

      const body = new T.Mesh(bodies[player], this.token[player]);
      body.castShadow = body.receiveShadow = true;
      piece.add(body);

      const inlayRing = new T.Mesh(this.topInlay, this.trim[player]);
      inlayRing.position.y = finish.height - 0.001;
      inlayRing.receiveShadow = true;
      piece.add(inlayRing);

      if (player === 'O') {
        const ring = new T.Mesh(this.ring, this.mark[player]);
        ring.position.y = finish.height + 0.004;
        ring.castShadow = ring.receiveShadow = true;
        piece.add(ring);
      } else {
        const cross = new T.Mesh(this.cross, this.mark[player]);
        cross.position.y = finish.height + 0.012;
        cross.castShadow = cross.receiveShadow = true;
        piece.add(cross);
      }

      if (finish.rim) {
        const rim = new T.Mesh(this.pieceRim, this.trim[player]);
        rim.position.y = finish.height - 0.005;
        rim.castShadow = true;
        piece.add(rim);
      }
      if (finish.studs) {
        for (let sIndex = 0; sIndex < finish.studs; sIndex++) {
          const angle = 2 * Math.PI * sIndex / finish.studs;
          const accent = new T.Mesh(this.stud, this.trim[player]);
          accent.position.set(0.140 * Math.cos(angle), finish.height * 0.96, 0.140 * Math.sin(angle));
          accent.castShadow = true;
          piece.add(accent);
        }
      }

      const baseScale = state.variant === 'THREE' ? 2.0 : 1.0;
      const baseY = state.variant === 'THREE' ? 0.004 : 0.023;
      piece.scale.setScalar(baseScale);
      place(piece, points[index], baseY);

      if (canAnimate && this.previousCells[index] !== player) {
        piece.position.y = baseY + 0.09;
        piece.scale.setScalar(baseScale * 0.97);
        shadow.scale.setScalar(shadowScale * 0.72);
        this.activeDrops.push({ startMs: null, piece, shadow, baseY, baseScale, shadowScale });
      }
      this.pieces.add(piece);
    });

    this.previousCells = state.cells.slice();
    this.previousVariant = state.variant;
  }

  private buildGuides(state: PhysicalBoardState): void {
    this.clear(this.guides);
    const points = state.variant === 'THREE' ? GRID : MORRIS_NODES;
    for (const [index, color] of state.guide) {
      if (!points[index]) continue;
      const ring = new T.Mesh(this.halo, this.highlight(color));
      if (state.variant === 'THREE') ring.scale.setScalar(2.2);
      place(ring, points[index], 0.036);
      this.guides.add(ring);
    }
    const line = state.winningLine;
    if (line && points[line[0]] && points[line[line.length - 1]]) {
      const height = state.variant === 'THREE' ? 2 * getPieceFinish(state.pieceStyle).height + 0.055 : 0.034;
      this.addTrack(this.guides, points[line[0]], points[line[line.length - 1]], 0.042, height, this.highlight('#f4bf58'));
    }
  }

  private highlight(color: string): T.MeshStandardMaterial {
    let material = this.highlights.get(color);
    if (!material) {
      material = new T.MeshStandardMaterial({
        color,
        emissive: color,
        emissiveIntensity: 0.72,
        roughness: 0.25,
        metalness: 0.25,
        toneMapped: false,
      });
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

  private stepAnimations(now: number): boolean {
    if (!this.activeDrops.length) return false;
    let remaining = 0;
    let anyLanded = false;
    for (let i = this.activeDrops.length - 1; i >= 0; i--) {
      const anim = this.activeDrops[i];
      anim.startMs ??= now - 16;
      const progress = Math.min(1, Math.max(0, (now - anim.startMs) / DROP_DURATION_MS));
      const eased = 1 - (1 - progress) ** 3;
      anim.piece.position.y = anim.baseY + (1 - eased) * 0.09;
      anim.piece.scale.setScalar(anim.baseScale * (0.97 + 0.03 * eased));
      anim.shadow.scale.setScalar(anim.shadowScale * (0.72 + 0.28 * eased));
      if (progress >= 1) {
        this.activeDrops.splice(i, 1);
        anyLanded = true;
      } else {
        remaining++;
      }
    }
    if (anyLanded && remaining === 0) {
      this.renderer.shadowMap.needsUpdate = true;
    }
    return remaining > 0;
  }

  private schedule(): void {
    if (this.queued || this.lost) return;
    this.queued = requestAnimationFrame(now => {
      this.queued = 0;
      if (this.lost) return;
      try {
        const moreFrames = this.stepAnimations(now);
        this.render();
        if (moreFrames) this.schedule();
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
    const pieceHeight = state.variant === 'THREE' ? 2 * top + 0.055 : top + 0.05;
    // Include room for future pieces at the outermost playable points without zooming after a move.
    const levels = [[-0.35, 2.14], [0, 2.14], [pieceHeight, pieceExtent]];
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
