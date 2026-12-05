import * as T from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import type { BoardTheme, PieceStyle, Player } from './dooz.types';

export type TexturePattern = 'wood' | 'bamboo' | 'paper' | 'fabric' | 'stone' | 'pixels' | 'grid'
  | 'stars' | 'inlay' | 'waves' | 'frost' | 'ceramic';

export interface BoardFinish {
  roughness: number;
  metalness: number;
  clearcoat?: number;
  sheen?: number;
  envIntensity?: number;
  surface?: TexturePattern;
  frame?: TexturePattern;
  bump?: number;
}

export const BOARD_FINISHES = {
  navy: { roughness: 0.56, metalness: 0.08, clearcoat: 0.25, envIntensity: 0.9 },
  walnut: { roughness: 0.48, metalness: 0, clearcoat: 0.42, envIntensity: 1.0, surface: 'wood', frame: 'wood', bump: 0.022 },
  felt: { roughness: 0.96, metalness: 0, sheen: 0.65, envIntensity: 0.45, surface: 'fabric', frame: 'wood', bump: 0.014 },
  tile: { roughness: 0.22, metalness: 0.1, clearcoat: 0.78, envIntensity: 1.25, surface: 'ceramic', bump: 0.020 },
  glass: { roughness: 0.12, metalness: 0.18, clearcoat: 0.95, envIntensity: 1.45 },
  paper_grid: { roughness: 0.94, metalness: 0, sheen: 0.2, envIntensity: 0.4, surface: 'paper', bump: 0.008 },
  pixel_arcade: { roughness: 0.44, metalness: 0.14, clearcoat: 0.35, envIntensity: 0.95, surface: 'pixels', bump: 0.012 },
  wood_stone: { roughness: 0.36, metalness: 0.05, clearcoat: 0.52, envIntensity: 1.15, surface: 'stone', frame: 'wood', bump: 0.022 },
  bamboo_garden: { roughness: 0.54, metalness: 0, clearcoat: 0.35, envIntensity: 0.9, surface: 'bamboo', frame: 'wood', bump: 0.018 },
  neon_grid: { roughness: 0.28, metalness: 0.36, clearcoat: 0.72, envIntensity: 1.35, surface: 'grid', bump: 0.010 },
  japanese_shoji: { roughness: 0.86, metalness: 0, sheen: 0.45, envIntensity: 0.5, surface: 'paper', frame: 'wood', bump: 0.011 },
  ice_flame_arena: { roughness: 0.26, metalness: 0.24, clearcoat: 0.85, envIntensity: 1.4, surface: 'frost', bump: 0.022 },
  cosmos_nebula: { roughness: 0.34, metalness: 0.32, clearcoat: 0.65, envIntensity: 1.25, surface: 'stars', bump: 0.008 },
  imperial_palace: { roughness: 0.26, metalness: 0.58, clearcoat: 0.75, envIntensity: 1.35, surface: 'inlay', frame: 'inlay', bump: 0.022 },
  obsidian_sanctum: { roughness: 0.18, metalness: 0.28, clearcoat: 0.88, envIntensity: 1.4, surface: 'stone', bump: 0.016 },
  simorgh_throne: { roughness: 0.34, metalness: 0.36, clearcoat: 0.62, envIntensity: 1.2, surface: 'inlay', frame: 'waves', bump: 0.022 },
  ocean_reef: { roughness: 0.28, metalness: 0.16, clearcoat: 0.76, envIntensity: 1.25, surface: 'waves', bump: 0.020 },
  turquoise_tile: { roughness: 0.18, metalness: 0.18, clearcoat: 0.86, envIntensity: 1.35, surface: 'inlay', frame: 'ceramic', bump: 0.022 },
  aurora_glass: { roughness: 0.11, metalness: 0.26, clearcoat: 0.95, envIntensity: 1.45, surface: 'frost', bump: 0.010 },
} as const satisfies Record<BoardTheme, BoardFinish>;

type PieceShape = 'disc' | 'square' | 'cut' | 'dome' | 'stepped' | 'tapered';

export interface PieceFinish {
  shape: PieceShape;
  height: number;
  roughness: number;
  metalness: number;
  facets?: number;
  studs?: number;
  rim?: true;
  glow?: number;
  clearcoat?: number;
  ior?: number;
  iridescence?: number;
  sheen?: number;
  texture?: TexturePattern;
}

export const PIECE_FINISHES = {
  classic: { shape: 'disc', height: 0.172, roughness: 0.42, metalness: 0.04, clearcoat: 0.58 },
  gemstone: { shape: 'dome', height: 0.188, roughness: 0.14, metalness: 0.18, rim: true, clearcoat: 0.96, ior: 1.72, iridescence: 0.28 },
  crown: { shape: 'tapered', height: 0.248, roughness: 0.24, metalness: 0.62, studs: 4, rim: true, clearcoat: 0.72 },
  wood: { shape: 'disc', height: 0.162, roughness: 0.58, metalness: 0, texture: 'wood', clearcoat: 0.36, sheen: 0.22 },
  marble: { shape: 'dome', height: 0.172, roughness: 0.22, metalness: 0.04, texture: 'stone', clearcoat: 0.82, ior: 1.54 },
  brass: { shape: 'stepped', height: 0.152, roughness: 0.26, metalness: 0.82, rim: true, clearcoat: 0.38 },
  nature: { shape: 'dome', height: 0.142, roughness: 0.68, metalness: 0, texture: 'waves', studs: 3, sheen: 0.42 },
  neon: { shape: 'disc', height: 0.138, roughness: 0.22, metalness: 0.28, rim: true, glow: 0.28, clearcoat: 0.9 },
  paper_sketch: { shape: 'square', height: 0.072, roughness: 0.94, metalness: 0, texture: 'paper', sheen: 0.3 },
  pixel_retro: { shape: 'square', height: 0.152, roughness: 0.42, metalness: 0.12, texture: 'pixels', clearcoat: 0.45 },
  wood_carved: { shape: 'stepped', height: 0.182, roughness: 0.54, metalness: 0, texture: 'wood', rim: true, clearcoat: 0.44, sheen: 0.2 },
  bamboo_zen: { shape: 'dome', height: 0.132, roughness: 0.56, metalness: 0, texture: 'bamboo', clearcoat: 0.32, sheen: 0.25 },
  neon_pulse: { shape: 'cut', height: 0.188, roughness: 0.16, metalness: 0.32, facets: 6, rim: true, glow: 0.34, clearcoat: 0.95, iridescence: 0.35 },
  japanese_kamon: { shape: 'disc', height: 0.148, roughness: 0.34, metalness: 0.30, studs: 5, rim: true, clearcoat: 0.68 },
  ice_flame: { shape: 'cut', height: 0.224, roughness: 0.14, metalness: 0.18, facets: 7, texture: 'frost', glow: 0.14, clearcoat: 0.96, ior: 1.66, iridescence: 0.42 },
  cosmos_orbit: { shape: 'dome', height: 0.214, roughness: 0.22, metalness: 0.36, texture: 'stars', rim: true, studs: 3, clearcoat: 0.85, iridescence: 0.32 },
  imperial_gold: { shape: 'tapered', height: 0.248, roughness: 0.22, metalness: 0.84, studs: 6, rim: true, clearcoat: 0.52 },
  obsidian_ruby: { shape: 'cut', height: 0.214, roughness: 0.14, metalness: 0.32, facets: 5, clearcoat: 0.94, ior: 1.76 },
  phoenix_crest: { shape: 'tapered', height: 0.220, roughness: 0.28, metalness: 0.52, studs: 7, texture: 'inlay', clearcoat: 0.7 },
  ocean_coral: { shape: 'dome', height: 0.160, roughness: 0.36, metalness: 0.12, studs: 8, texture: 'waves', clearcoat: 0.65, iridescence: 0.55 },
  desert_turq: { shape: 'stepped', height: 0.178, roughness: 0.28, metalness: 0.48, studs: 10, rim: true, texture: 'ceramic', clearcoat: 0.72 },
  aurora_crystal: { shape: 'cut', height: 0.238, roughness: 0.10, metalness: 0.26, facets: 8, texture: 'frost', glow: 0.24, clearcoat: 1, ior: 1.7, iridescence: 0.75 },
} as const satisfies Record<PieceStyle, PieceFinish>;

const PIECE_PROFILES = {
  // Multi-beveled turned profiles with defined foot collar and chamfered top shoulder
  disc: [[0, 0], [.74, 0], [.88, .05], [.94, .18], [.94, .32], [1, .44], [1, .68], [.94, .88], [.82, .98], [.74, 1], [0, 1]],
  cut: [[0, 0], [.62, 0], [.76, .08], [1, .38], [.86, .74], [.68, .96], [.58, 1], [0, 1]],
  dome: [[0, 0], [.76, 0], [.90, .06], [.99, .20], [1, .42], [.93, .66], [.78, .87], [.63, .98], [0, 1]],
  stepped: [[0, 0], [.89, 0], [.98, .08], [1, .20], [1, .40], [.85, .48], [.85, .71], [.73, .80], [.73, .97], [.66, 1], [0, 1]],
  tapered: [[0, 0], [.86, 0], [.99, .10], [.99, .24], [.88, .32], [.62, .38], [.53, .65], [.70, .84], [.72, .96], [.66, 1], [0, 1]],
} as const;

export function getPieceFinish(style: PieceStyle): PieceFinish {
  return PIECE_FINISHES[style];
}

export function createPieceBody(style: PieceStyle, player: Player): T.BufferGeometry {
  const { shape, height, facets = 48 } = getPieceFinish(style);
  if (shape === 'square') {
    const side = style === 'pixel_retro' ? 0.355 : 0.375;
    return new RoundedBoxGeometry(side, height, side, 3, style === 'pixel_retro' ? 0.010 : 0.022)
      .translate(0, height / 2, 0);
  }
  const profile = shape === 'tapered' && player === 'O' ? PIECE_PROFILES.dome : PIECE_PROFILES[shape];
  return new T.LatheGeometry(profile.map(([radius, level]) => new T.Vector2(radius * 0.208, level * height)), facets);
}

/** Creates a single continuous beveled 3D cross so X arms never z-fight at the center. */
export function createCrossGeometry(arm = 0.098, width = 0.022, depth = 0.020, bevel = 0.008): T.BufferGeometry {
  const shape = new T.Shape();
  const s = width;
  const l = arm;
  shape.moveTo(-s, l);
  shape.lineTo(s, l);
  shape.lineTo(s, s);
  shape.lineTo(l, s);
  shape.lineTo(l, -s);
  shape.lineTo(s, -s);
  shape.lineTo(s, -l);
  shape.lineTo(-s, -l);
  shape.lineTo(-s, -s);
  shape.lineTo(-l, -s);
  shape.lineTo(-l, s);
  shape.lineTo(-s, s);
  shape.closePath();

  const geometry = new T.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: true,
    bevelThickness: bevel,
    bevelSize: bevel,
    bevelSegments: 3,
    curveSegments: 4,
  });
  geometry.rotateX(-Math.PI / 2);
  geometry.rotateY(Math.PI / 4);
  geometry.center();
  return geometry;
}

export interface FinishTextureSet {
  map: T.Texture;
  bumpMap: T.Texture;
  roughnessMap: T.Texture;
}

function hash2D(x: number, y: number, period: number): number {
  const px = ((x % period) + period) % period;
  const py = ((y % period) + period) % period;
  const n = Math.sin(px * 127.1 + py * 311.7) * 43758.5453123;
  return n - Math.floor(n);
}

function smoothNoise(x: number, y: number, period: number): number {
  const xi = Math.floor(x);
  const yi = Math.floor(y);
  const xf = x - xi;
  const yf = y - yi;
  const u = xf * xf * (3 - 2 * xf);
  const v = yf * yf * (3 - 2 * yf);
  const a = hash2D(xi, yi, period);
  const b = hash2D(xi + 1, yi, period);
  const c = hash2D(xi, yi + 1, period);
  const d = hash2D(xi + 1, yi + 1, period);
  return (a * (1 - u) + b * u) * (1 - v) + (c * (1 - u) + d * u) * v;
}

function fbm(nx: number, ny: number, basePeriod = 6): number {
  return (
    0.52 * smoothNoise(nx * basePeriod, ny * basePeriod, basePeriod) +
    0.31 * smoothNoise(nx * basePeriod * 2, ny * basePeriod * 2, basePeriod * 2) +
    0.17 * smoothNoise(nx * basePeriod * 4, ny * basePeriod * 4, basePeriod * 4)
  );
}

interface TexelSample {
  r: number;
  g: number;
  b: number;
  bump: number;
  rough: number;
}

function samplePattern(pattern: TexturePattern, nx: number, ny: number): TexelSample {
  const u = Math.PI * 2 * nx;
  const v = Math.PI * 2 * ny;
  const n = fbm(nx, ny, 6);
  const fine = fbm(nx, ny, 16);
  const warp = 0.85 * Math.sin(u + 2.6 * n) + 0.30 * Math.sin(3 * u - v);

  switch (pattern) {
    case 'wood': {
      // Seamless periodic hardwood grain rings + fine pores + subtle warm depth
      const ring = 0.5 + 0.5 * Math.sin(4 * v + 2.2 * n + warp);
      const pores = Math.pow(fine, 3.0);
      const streak = 0.5 + 0.5 * Math.sin(14 * v + 4 * n);
      const tone = 208 + 38 * ring - 28 * pores - 8 * streak;
      return {
        r: tone + 8,
        g: tone,
        b: tone - 11,
        bump: 155 + 75 * ring - 90 * pores,
        rough: 148 + 65 * pores + 32 * (1 - ring),
      };
    }
    case 'bamboo': {
      const strip = Math.floor(nx * 6) % 2 ? 0.96 : 1.0;
      const fiber = Math.sin(92 * nx + 3 * n);
      const node = Math.exp(-Math.pow(((ny * 3) % 1) - 0.5, 2) / 0.0022);
      const tone = (224 + 16 * fiber - 48 * node) * strip;
      return {
        r: tone + 5,
        g: tone + 3,
        b: tone - 12,
        bump: 168 + 30 * fiber - 85 * node,
        rough: 155 + 65 * node + 22 * Math.abs(fiber),
      };
    }
    case 'stone': {
      // Natural marble swirls + crystalline mineral specks
      const vein = Math.pow(1 - Math.abs(Math.sin(4.2 * nx + 3.4 * ny + 3.1 * n)), 8);
      const body = 228 + 18 * n + 8 * fine;
      const speck = fine > 0.74 ? 18 : 0;
      return {
        r: body - 48 * vein + speck,
        g: body - 46 * vein + speck * 0.85,
        b: body - 38 * vein + speck * 0.5,
        bump: 190 - 110 * vein + speck * 2,
        rough: 120 + 95 * vein,
      };
    }
    case 'inlay': {
      // Persian Khatam geometric diamond & brass filigree marquetry
      const g1 = Math.abs(((nx * 6 + ny * 6) % 1 + 1) % 1 - 0.5);
      const g2 = Math.abs(((nx * 6 - ny * 6) % 1 + 1) % 1 - 0.5);
      const line = g1 < 0.045 || g2 < 0.045 ? 1 : 0;
      const star = g1 + g2 < 0.34 ? 1 : 0;
      const tile = (Math.floor(nx * 6) + Math.floor(ny * 6)) % 2;
      if (line) {
        return { r: 248, g: 224, b: 162, bump: 235, rough: 65 };
      }
      if (star) {
        return { r: 236, g: 238, b: 230, bump: 195, rough: 110 };
      }
      const base = tile ? 196 : 218;
      return {
        r: base - 8 + 14 * n,
        g: base + 14 * n,
        b: base + 6 + 10 * n,
        bump: 145 + 30 * n,
        rough: 150 + 40 * n,
      };
    }
    case 'ceramic': {
      // Glazed tile bevels, kiln speckle, and matte mortar channels
      const gx = ((nx * 4) % 1 + 1) % 1;
      const gy = ((ny * 4) % 1 + 1) % 1;
      const grout = gx < 0.055 || gx > 0.945 || gy < 0.055 || gy > 0.945;
      if (grout) {
        return { r: 152, g: 150, b: 145, bump: 55, rough: 245 };
      }
      const crazing = Math.abs(Math.sin(nx * 20 + 3 * n) * Math.cos(ny * 20 - 2 * fine)) < 0.04 ? 18 : 0;
      const glaze = 236 + 12 * n - crazing;
      return { r: glaze, g: glaze + 2, b: glaze + 4, bump: 210 - crazing * 4, rough: 72 + crazing * 5 };
    }
    case 'fabric': {
      const weaveA = 0.5 + 0.5 * Math.sin(nx * Math.PI * 56);
      const weaveB = 0.5 + 0.5 * Math.sin(ny * Math.PI * 56);
      const weave = 0.5 * (weaveA + weaveB);
      const fuzz = 202 + 28 * weave + 18 * n;
      return { r: fuzz, g: fuzz, b: fuzz - 2, bump: 110 + 115 * weave, rough: 235 };
    }
    case 'paper': {
      const gx = Math.cos(8 * u) > 0.97;
      const gy = Math.cos(8 * v) > 0.97;
      const ink = gx || gy ? 26 : 0;
      const fiber = 234 + 14 * fine - ink;
      return { r: fiber, g: fiber - 1, b: fiber - 4, bump: 140 + 40 * fine - ink * 2, rough: 236 };
    }
    case 'pixels': {
      const block = (Math.floor(nx * 8) + Math.floor(ny * 8)) % 2;
      const edge = ((nx * 8) % 1) < 0.08 || ((ny * 8) % 1) < 0.08;
      const c = edge ? 188 : block ? 245 : 216;
      return { r: c, g: c, b: c, bump: edge ? 95 : block ? 215 : 175, rough: edge ? 190 : 120 };
    }
    case 'grid': {
      const glowLine = Math.cos(8 * u) > 0.94 || Math.cos(8 * v) > 0.94;
      const c = glowLine ? 252 : 170 + 18 * n;
      return { r: c, g: c, b: c + (glowLine ? 3 : 6), bump: glowLine ? 230 : 115, rough: glowLine ? 60 : 185 };
    }
    case 'stars': {
      const twinkle = fine > 0.86 ? 48 : 0;
      const nebula = 198 + 32 * n + twinkle;
      return { r: nebula, g: nebula + 4, b: nebula + 14, bump: 135 + twinkle * 2, rough: twinkle ? 70 : 165 };
    }
    case 'waves': {
      const ripple = 0.5 + 0.5 * Math.sin(10 * v + 3 * warp);
      const pearl = 212 + 34 * ripple + 10 * n;
      return { r: pearl - 4, g: pearl + 3, b: pearl + 8, bump: 120 + 115 * ripple, rough: 115 + 75 * (1 - ripple) };
    }
    case 'frost': {
      const facet = Math.abs(Math.sin(nx * 14 + 2.2 * n) * Math.cos(ny * 14 - 2.2 * fine));
      const crack = facet < 0.10 ? 250 : 208 + 34 * facet;
      return { r: crack - 6, g: crack, b: Math.min(255, crack + 10), bump: facet < 0.10 ? 245 : 155 + 65 * facet, rough: facet < 0.10 ? 48 : 135 };
    }
  }
}

function clampByte(value: number): number {
  return Math.max(0, Math.min(255, Math.round(value)));
}

function makeCanvasTexture(
  size: number,
  fill: (pixelIndex: number, texel: TexelSample, data: Uint8ClampedArray) => void,
  samples: TexelSample[],
  srgb: boolean,
): T.Texture {
  if (typeof document !== 'undefined') {
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = size;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      const image = ctx.createImageData(size, size);
      for (let i = 0; i < samples.length; i++) {
        fill(i * 4, samples[i], image.data);
      }
      ctx.putImageData(image, 0, 0);
      const texture = new T.CanvasTexture(canvas);
      configureTexture(texture, srgb);
      return texture;
    }
  }
  const pixels = new Uint8Array(samples.length * 4);
  for (let i = 0; i < samples.length; i++) {
    fill(i * 4, samples[i], pixels as unknown as Uint8ClampedArray);
  }
  const texture = new T.DataTexture(pixels, size, size);
  configureTexture(texture, srgb);
  return texture;
}

function configureTexture(texture: T.Texture, srgb: boolean): void {
  texture.wrapS = texture.wrapT = T.RepeatWrapping;
  texture.magFilter = T.LinearFilter;
  texture.minFilter = T.LinearMipmapLinearFilter;
  texture.generateMipmaps = true;
  texture.anisotropy = 8;
  texture.colorSpace = srgb ? T.SRGBColorSpace : T.NoColorSpace;
  texture.needsUpdate = true;
}

export function createFinishTextures(pattern: TexturePattern): FinishTextureSet {
  const size = 256;
  const samples = new Array<TexelSample>(size * size);
  for (let y = 0; y < size; y++) {
    const ny = y / size;
    for (let x = 0; x < size; x++) {
      samples[y * size + x] = samplePattern(pattern, x / size, ny);
    }
  }

  const map = makeCanvasTexture(size, (off, s, data) => {
    data[off] = clampByte(s.r);
    data[off + 1] = clampByte(s.g);
    data[off + 2] = clampByte(s.b);
    data[off + 3] = 255;
  }, samples, true);

  const bumpMap = makeCanvasTexture(size, (off, s, data) => {
    const v = clampByte(s.bump);
    data[off] = data[off + 1] = data[off + 2] = v;
    data[off + 3] = 255;
  }, samples, false);

  const roughnessMap = makeCanvasTexture(size, (off, s, data) => {
    const v = clampByte(s.rough);
    data[off] = data[off + 1] = data[off + 2] = v;
    data[off + 3] = 255;
  }, samples, false);

  return { map, bumpMap, roughnessMap };
}
