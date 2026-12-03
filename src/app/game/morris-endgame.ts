import { applyDecision, generateLegalDecisions, type MorrisAiDecision } from './morris-engine';
import { getMorrisEndgameIndex, MORRIS_TRIPLE_COUNT, morrisEndgameAsset, morrisTripleRank } from './morris-endgame-index';
import type { MorrisState } from './morris.types';

const tables = new Map<string, Int8Array>();
const loading = new Set<string>();

export async function prepareMorrisEndgame(state: MorrisState): Promise<void> {
  if (state.loseAtThree) return;
  const asset = morrisEndgameAsset(state.variant, state.allowFlying);
  if (tables.has(asset) || loading.has(asset) || state.inHand.X || state.inHand.O) return;
  const pieces = { X: 0, O: 0 };
  for (const owner of state.board) if (owner) pieces[owner]++;
  if (pieces.X > 4 || pieces.O > 4) return;

  loading.add(asset);
  try {
    const url = new URL(`assets/${asset}`, document.baseURI);
    const response = await fetch(url);
    if (!response.ok) return;
    const buffer = await response.arrayBuffer();
    if (buffer.byteLength === getMorrisEndgameIndex().representatives.length * MORRIS_TRIPLE_COUNT) {
      tables.set(asset, new Int8Array(buffer));
    }
  } catch {
    // The regular search remains available if the table cannot be downloaded.
  } finally {
    loading.delete(asset);
  }
}

export function morrisEndgameValue(state: MorrisState, table?: Int8Array): number | undefined {
  if (state.loseAtThree || state.inHand.X || state.inHand.O || state.action !== 'MOVE') return undefined;
  const values = table ?? tables.get(morrisEndgameAsset(state.variant, state.allowFlying));
  if (!values) return undefined;
  const own: number[] = [];
  const other: number[] = [];
  state.board.forEach((owner, point) => {
    if (owner === state.currentTurn) own.push(point);
    else if (owner) other.push(point);
  });
  if (own.length !== 3 || other.length !== 3) return undefined;
  const ownRank = morrisTripleRank(own[0], own[1], own[2]);
  const otherRank = morrisTripleRank(other[0], other[1], other[2]);
  const { row, transform, transformedRanks } = getMorrisEndgameIndex();
  return values[row[ownRank] * MORRIS_TRIPLE_COUNT + transformedRanks[transform[ownRank]][otherRank]];
}

export function chooseMorrisEndgame(state: MorrisState, table?: Int8Array): MorrisAiDecision | null {
  if (morrisEndgameValue(state, table) === undefined || state.winner || state.isDraw) return null;
  let best: MorrisAiDecision | null = null;
  let bestScore = -Infinity;
  let bestPressure = -1;
  for (const decision of generateLegalDecisions(state)) {
    const next = applyDecision(state, decision);
    if (!next) continue;
    if (next.winner === state.currentTurn || next.action === 'REMOVE') return decision;
    const value = morrisEndgameValue(next, table);
    if (value === undefined) continue;
    // The value belongs to the opponent. Shorten our wins and extend our losses.
    const score = value < 0 ? 1000 + value : value > 0 ? value - 1000 : 0;
    if (score < bestScore) continue;
    let pressure = -1;
    if (score === 0) {
      const replies = generateLegalDecisions(next);
      let mistakes = 0;
      for (const reply of replies) {
        const afterReply = applyDecision(next, reply);
        if (afterReply && (morrisEndgameValue(afterReply, table) ?? 0) > 0) mistakes++;
      }
      // Among theoretical draws, prefer the board with fewer safe replies for the opponent.
      pressure = replies.length ? mistakes / replies.length : 0;
    }
    if (score > bestScore || pressure > bestPressure) {
      best = decision;
      bestScore = score;
      bestPressure = pressure;
    }
  }
  return best;
}
