import type { MorrisVariant } from './morris.types';

const NODE_COUNT = 24;
export const MORRIS_TRIPLE_COUNT = 2024; // 24 choose 3

// Ranks are contiguous when a < b < c. The index is identical for both players.
export function morrisTripleRank(a: number, b: number, c: number): number {
  return a + b * (b - 1) / 2 + c * (c - 1) * (c - 2) / 6;
}

interface EndgameIndex {
  readonly row: Uint16Array;
  readonly transform: Uint8Array;
  readonly transformedRanks: readonly Uint16Array[];
  readonly representatives: readonly number[];
}

let index: EndgameIndex | undefined;

export function getMorrisEndgameIndex(): EndgameIndex {
  if (index) return index;
  // Four rotations and four reflections. Nodes are numbered clockwise on each ring.
  const symmetries = Array.from({ length: 8 }, (_, symmetry) =>
    Array.from({ length: NODE_COUNT }, (_, node) => {
      const position = node % 8;
      const direction = symmetry < 4 ? position : -position;
      return node - position + ((direction + 2 * (symmetry % 4) + 8) % 8);
    }),
  );
  const transformedRanks = symmetries.map(() => new Uint16Array(MORRIS_TRIPLE_COUNT));
  const transform = new Uint8Array(MORRIS_TRIPLE_COUNT);
  const row = new Uint16Array(MORRIS_TRIPLE_COUNT);
  const representatives: number[] = [];

  for (let c = 2; c < NODE_COUNT; c++) {
    for (let b = 1; b < c; b++) {
      for (let a = 0; a < b; a++) {
        const rank = morrisTripleRank(a, b, c);
        let representative = rank;
        symmetries.forEach((map, symmetry) => {
          const [i, j, k] = [map[a], map[b], map[c]].sort((left, right) => left - right);
          const reflected = morrisTripleRank(i, j, k);
          transformedRanks[symmetry][rank] = reflected;
          if (reflected < representative) {
            representative = reflected;
            transform[rank] = symmetry;
          }
        });
        if (rank === representative) {
          row[rank] = representatives.length;
          representatives.push(rank);
        } else {
          row[rank] = row[representative];
        }
      }
    }
  }
  index = { row, transform, transformedRanks, representatives };
  return index;
}

export function morrisEndgameAsset(variant: MorrisVariant, allowFlying: boolean): string {
  return `morris-${variant.toLowerCase()}-${allowFlying ? 'fly' : 'slide'}-v1.bin`;
}
