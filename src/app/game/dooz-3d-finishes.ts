import * as T from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import type { BoardTheme, PieceStyle, Player } from './dooz.types';

export type TexturePattern = 'wood' | 'bamboo' | 'paper' | 'fabric' | 'stone' | 'pixels' | 'grid'
  | 'stars' | 'inlay' | 'waves' | 'frost' | 'ceramic';

export interface BoardFinish {
  roughness: number;
  metalness: number;
  surface?: TexturePattern;
  frame?: TexturePattern;
  bump?: number;
}

export const BOARD_FINISHES = {
  navy: { roughness: 0.68, metalness: 0.03 },
  walnut: { roughness: 0.64, metalness: 0, surface: 'wood', frame: 'wood', bump: 0.014 },
  felt: { roughness: 0.98, metalness: 0, surface: 'fabric', bump: 0.008 },
  tile: { roughness: 0.28, metalness: 0.08, surface: 'ceramic', bump: 0.014 },
  glass: { roughness: 0.16, metalness: 0.23 },
  paper_grid: { roughness: 0.96, metalness: 0, surface: 'paper', bump: 0.004 },
  pixel_arcade: { roughness: 0.55, metalness: 0.06, surface: 'pixels', bump: 0.008 },
  wood_stone: { roughness: 0.75, metalness: 0, surface: 'stone', frame: 'wood', bump: 0.015 },
  bamboo_garden: { roughness: 0.69, metalness: 0, surface: 'bamboo', frame: 'wood', bump: 0.012 },
  neon_grid: { roughness: 0.36, metalness: 0.27, surface: 'grid', bump: 0.006 },
  japanese_shoji: { roughness: 0.91, metalness: 0, surface: 'fabric', frame: 'wood', bump: 0.006 },
  ice_flame_arena: { roughness: 0.43, metalness: 0.18, surface: 'frost', bump: 0.015 },
  cosmos_nebula: { roughness: 0.49, metalness: 0.22, surface: 'stars', bump: 0.004 },
  imperial_palace: { roughness: 0.31, metalness: 0.53, surface: 'inlay', frame: 'inlay', bump: 0.014 },
  obsidian_sanctum: { roughness: 0.22, metalness: 0.31, surface: 'stone', bump: 0.009 },
  simorgh_throne: { roughness: 0.46, metalness: 0.24, surface: 'inlay', frame: 'waves', bump: 0.015 },
  ocean_reef: { roughness: 0.40, metalness: 0.12, surface: 'waves', bump: 0.015 },
  turquoise_tile: { roughness: 0.24, metalness: 0.16, surface: 'inlay', frame: 'ceramic', bump: 0.014 },
  aurora_glass: { roughness: 0.14, metalness: 0.29, surface: 'frost', bump: 0.005 },
} as const satisfies Record<BoardTheme, BoardFinish>;

type PieceShape = 'disc' | 'square' | 'cut' | 'dome' | 'stepped' | 'tapered';

interface PieceFinish {
  shape: PieceShape;
  height: number;
  roughness: number;
  metalness: number;
  facets?: number;
  studs?: number;
  rim?: true;
  glow?: number;
  texture?: TexturePattern;
}

export const PIECE_FINISHES = {
  classic: { shape: 'disc', height: 0.167, roughness: 0.61, metalness: 0.02 },
  gemstone: { shape: 'dome', height: 0.18, roughness: 0.24, metalness: 0.30, rim: true },
  crown: { shape: 'tapered', height: 0.245, roughness: 0.31, metalness: 0.42, studs: 4, rim: true },
  wood: { shape: 'disc', height: 0.15, roughness: 0.80, metalness: 0, texture: 'wood' },
  marble: { shape: 'dome', height: 0.16, roughness: 0.37, metalness: 0.06, texture: 'stone' },
  brass: { shape: 'stepped', height: 0.14, roughness: 0.34, metalness: 0.53, rim: true },
  nature: { shape: 'dome', height: 0.13, roughness: 0.86, metalness: 0, texture: 'waves', studs: 3 },
  neon: { shape: 'disc', height: 0.125, roughness: 0.27, metalness: 0.25, rim: true, glow: 0.24 },
  paper_sketch: { shape: 'square', height: 0.065, roughness: 0.96, metalness: 0, texture: 'paper' },
  pixel_retro: { shape: 'square', height: 0.145, roughness: 0.54, metalness: 0.08, texture: 'pixels' },
  wood_carved: { shape: 'stepped', height: 0.173, roughness: 0.76, metalness: 0, texture: 'wood', rim: true },
  bamboo_zen: { shape: 'dome', height: 0.12, roughness: 0.69, metalness: 0, texture: 'bamboo' },
  neon_pulse: { shape: 'cut', height: 0.18, roughness: 0.20, metalness: 0.27, facets: 6, rim: true, glow: 0.32 },
  japanese_kamon: { shape: 'disc', height: 0.136, roughness: 0.42, metalness: 0.24, studs: 5, rim: true },
  ice_flame: { shape: 'cut', height: 0.218, roughness: 0.26, metalness: 0.19, facets: 7, texture: 'frost', glow: 0.12 },
  cosmos_orbit: { shape: 'dome', height: 0.21, roughness: 0.30, metalness: 0.28, texture: 'stars', rim: true, studs: 3 },
  imperial_gold: { shape: 'tapered', height: 0.245, roughness: 0.29, metalness: 0.58, studs: 6, rim: true },
  obsidian_ruby: { shape: 'cut', height: 0.208, roughness: 0.23, metalness: 0.38, facets: 5 },
  phoenix_crest: { shape: 'tapered', height: 0.215, roughness: 0.36, metalness: 0.36, studs: 7, texture: 'inlay' },
  ocean_coral: { shape: 'dome', height: 0.15, roughness: 0.51, metalness: 0.08, studs: 8, texture: 'waves' },
  desert_turq: { shape: 'stepped', height: 0.17, roughness: 0.40, metalness: 0.44, studs: 10, rim: true, texture: 'ceramic' },
  aurora_crystal: { shape: 'cut', height: 0.235, roughness: 0.15, metalness: 0.37, facets: 8, texture: 'frost', glow: 0.24 },
} as const satisfies Record<PieceStyle, PieceFinish>;

const PIECE_PROFILES = {
  disc: [[0, 0], [.76, 0], [.93, .12], [1, .34], [1, .58], [.93, .86], [.76, 1], [0, 1]],
  cut: [[0, 0], [.64, 0], [1, .36], [.83, .74], [.60, 1], [0, 1]],
  dome: [[0, 0], [.79, 0], [.98, .16], [1, .38], [.92, .63], [.76, .86], [.58, 1], [0, 1]],
  stepped: [[0, 0], [.91, 0], [1, .13], [1, .39], [.84, .47], [.84, .70], [.72, .78], [.72, 1], [0, 1]],
  tapered: [[0, 0], [.88, 0], [1, .18], [.91, .30], [.64, .35], [.52, .66], [.70, .83], [.68, 1], [0, 1]],
} as const;

export function getPieceFinish(style: PieceStyle): PieceFinish {
  return PIECE_FINISHES[style];
}

export function createPieceBody(style: PieceStyle, player: Player): T.BufferGeometry {
  const { shape, height, facets = 40 } = getPieceFinish(style);
  if (shape === 'square') {
    const side = style === 'pixel_retro' ? 0.35 : 0.37;
    return new RoundedBoxGeometry(side, height, side, 2, style === 'pixel_retro' ? 0.007 : 0.018)
      .translate(0, height / 2, 0);
  }
  const profile = shape === 'tapered' && player === 'O' ? PIECE_PROFILES.dome : PIECE_PROFILES[shape];
  return new T.LatheGeometry(profile.map(([radius, level]) => new T.Vector2(radius * 0.204, level * height)), facets);
}

function patternShade(pattern: TexturePattern, u: number, v: number): number {
  const fine = Math.sin(83 * v + 3 * Math.sin(u)) * Math.cos(7 * u - v);
  const bend = 0.65 * Math.sin(u + Math.sin(2 * v)) + 0.27 * Math.sin(3 * u - v);
  switch (pattern) {
    case 'wood': return 238 + 10 * Math.sin(22 * v + bend) + 5 * fine;
    case 'bamboo': return 233 + 13 * Math.sin(12 * v) + 5 * Math.sin(41 * v + bend) + 3 * fine;
    case 'paper': return 244 + 6 * fine - (Math.cos(8 * u) > 0.96 || Math.cos(8 * v) > 0.96 ? 20 : 0);
    case 'fabric': return 228 + 10 * Math.sin(48 * u) * Math.sin(48 * v) + 5 * fine;
    case 'stone': return 232 + fine * 7 - 46 * Math.pow((1 + Math.sin(4 * u + 3 * v + 2 * bend)) / 2, 14);
    case 'pixels': return (Math.floor(u * 5) + Math.floor(v * 5)) % 2 ? 246 : 213;
    case 'grid': return Math.cos(8 * u) > 0.93 || Math.cos(8 * v) > 0.93 ? 249 : 173;
    case 'stars': return 213 + 18 * Math.sin(u + 2 * v + bend) + (fine > 0.92 ? 30 : 0);
    case 'inlay': return 222 + 23 * Math.cos(7 * (u + v)) * Math.cos(7 * (u - v));
    case 'waves': return 226 + 20 * Math.sin(9 * v + 2 * bend) + 5 * fine;
    case 'frost': return 225 + 18 * Math.cos(8 * u + 5 * v) * Math.sin(8 * u - 5 * v) + 7 * fine;
    case 'ceramic': return Math.cos(5 * u) > 0.96 || Math.cos(5 * v) > 0.96 ? 180 : 238 + 8 * Math.sin(5 * u) * Math.sin(5 * v);
  }
}

export function createFinishTexture(pattern: TexturePattern): T.DataTexture {
  const size = 128;
  const pixels = new Uint8Array(size * size * 4);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const shade = patternShade(pattern, 2 * Math.PI * x / size, 2 * Math.PI * y / size);
      const offset = (y * size + x) * 4;
      pixels[offset] = pixels[offset + 1] = pixels[offset + 2] = Math.min(255, shade);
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
