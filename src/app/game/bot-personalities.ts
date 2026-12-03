import { BoardRule, CellValue, Difficulty, Player } from './dooz.types';
import { applyMove, checkWinner, chooseAiMove, getAvailableCells, getOpponent } from './dooz-engine';
import { MorrisState } from './morris.types';
import { chooseMorrisAiDecision } from './morris-engine';
import { chooseMorrisEndgame, morrisEndgameValue, prepareMorrisEndgame } from './morris-endgame';
import { ECONOMY_CONFIG } from './economy.config';

export interface BotDefinition {
  readonly id: BotId;
  readonly level: number; // 1..10
  readonly name: string;
  readonly difficulty: Difficulty;
  readonly style: string;
  readonly nineBaseCoins: number;
}

export const BOTS = [
  { id: 'baran', level: 1, name: 'بیژنِ جوان', difficulty: 'EASY', style: 'بازیگوش و سریع', nineBaseCoins: ECONOMY_CONFIG.ninePieceBaseCoins[0] },
  { id: 'simin', level: 2, name: 'گردآفریدِ سپردار', difficulty: 'EASY', style: 'دفاع ساده و محتاط', nineBaseCoins: ECONOMY_CONFIG.ninePieceBaseCoins[1] },
  { id: 'rostam', level: 3, name: 'رستمِ دام‌گذار', difficulty: 'MEDIUM', style: 'بستن تهدید و حمله', nineBaseCoins: ECONOMY_CONFIG.ninePieceBaseCoins[2] },
  { id: 'azar', level: 4, name: 'آرشِ کمانگیر', difficulty: 'MEDIUM', style: 'دو تهدید هم‌زمان', nineBaseCoins: ECONOMY_CONFIG.ninePieceBaseCoins[3] },
  { id: 'zal', level: 5, name: 'زالِ سپیدموی', difficulty: 'HARD', style: 'تاکتیک چندحرکتی', nineBaseCoins: ECONOMY_CONFIG.ninePieceBaseCoins[4] },
  { id: 'tahmineh', level: 6, name: 'تهمینهٔ تیزبین', difficulty: 'HARD', style: 'تله‌های میانی بازی', nineBaseCoins: ECONOMY_CONFIG.ninePieceBaseCoins[5] },
  { id: 'farhad', level: 7, name: 'فرهادِ سنگ‌تراش', difficulty: 'HARD', style: 'فشار پیوسته و قفل مسیر', nineBaseCoins: ECONOMY_CONFIG.ninePieceBaseCoins[6] },
  { id: 'rudabeh', level: 8, name: 'رودابهٔ راه‌جو', difficulty: 'HARD', style: 'حساب‌شده و کم‌خطا', nineBaseCoins: ECONOMY_CONFIG.ninePieceBaseCoins[7] },
  { id: 'kaveh', level: 9, name: 'کاوهٔ آهنگر', difficulty: 'HARD', style: 'تهاجم عمیق و دقیق', nineBaseCoins: ECONOMY_CONFIG.ninePieceBaseCoins[8] },
  { id: 'simorgh', level: 10, name: 'سیمرغِ دوربین', difficulty: 'HARD', style: 'استاد بزرگ و بی‌نقص', nineBaseCoins: ECONOMY_CONFIG.ninePieceBaseCoins[9] },
] as const;

export type BotId = typeof BOTS[number]['id'];

// Keep a small chance of an opening in Classic so the earlier levels can still be beaten.
const SEARCH_BY_BOT = {
  azar:     { classicDepth: 4, classicSlip: 0.10, infiniteDepth: 7, morris: { depth: 3, maxPositions: 8500 } },
  zal:      { classicDepth: 5, classicSlip: 0.07, infiniteDepth: 8, morris: { depth: 4, maxPositions: 13000 } },
  tahmineh: { classicDepth: 6, classicSlip: 0.05, infiniteDepth: 9, morris: { depth: 4, maxPositions: 20000 } },
  farhad:   { classicDepth: 7, classicSlip: 0.035, infiniteDepth: 10, morris: { depth: 5, maxPositions: 28000 } },
  rudabeh:  { classicDepth: 8, classicSlip: 0.025, infiniteDepth: 12, morris: { depth: 6, maxPositions: 38000 } },
  kaveh:    { classicDepth: 9, classicSlip: 0.015, infiniteDepth: 14, morris: { depth: 7, maxPositions: 52000 } },
  simorgh:  { classicDepth: 9, classicSlip: 0, infiniteDepth: 16, morris: { depth: 8, maxPositions: 70000 } },
};

export function getBotById(id: BotId): typeof BOTS[number] {
  return BOTS.find((b) => b.id === id) ?? BOTS[0];
}

export function personalityMove(
  id: BotId,
  board: CellValue[],
  x: number[],
  o: number[],
  player: Player,
  rule: BoardRule,
): number | null {
  const available = getAvailableCells(board);
  if (!available.length) return null;
  const win = (p: Player) => available.find((i) => checkWinner(applyMove(board, x, o, i, p, rule).board)?.winner === p);

  const attack = win(player);
  if (attack !== undefined) return attack;
  if (id === 'baran') {
    if (Math.random() >= 0.78) return chooseAiMove(board, x, o, player, 'EASY', rule);
    return win(getOpponent(player)) ?? chooseAiMove(board, x, o, player, 'HARD', rule, rule === 'CLASSIC' ? 2 : 3);
  }

  // In Infinite a disappearing piece can change the reply, so let deeper bots search it.
  if (id === 'simin' || id === 'rostam') {
    const block = rule === 'CLASSIC' ? win(getOpponent(player)) : undefined;
    if (block !== undefined) return block;
    const randomChance = id === 'simin' ? 0.30 : 0.12;
    if (Math.random() < randomChance && (rule === 'CLASSIC' || win(getOpponent(player)) === undefined)) {
      return chooseAiMove(board, x, o, player, 'EASY', rule);
    }
    const depth = rule === 'CLASSIC' ? (id === 'simin' ? 3 : 4) : (id === 'simin' ? 4 : 6);
    return chooseAiMove(board, x, o, player, 'HARD', rule, depth);
  }

  const search = SEARCH_BY_BOT[id];
  if (rule === 'CLASSIC' && available.length >= 4 && Math.random() < search.classicSlip) {
    return win(getOpponent(player)) ?? chooseAiMove(board, x, o, player, 'MEDIUM', rule);
  }
  return chooseAiMove(
    board,
    x,
    o,
    player,
    'HARD',
    rule,
    rule === 'CLASSIC' ? search.classicDepth : search.infiniteDepth,
  );
}

export function personalityMorris(id: BotId, state: MorrisState, player: Player) {
  if (id === 'baran') return chooseMorrisAiDecision(state, player, Math.random() < 0.84 ? 'MEDIUM' : 'EASY');
  if (id === 'simin' && Math.random() < 0.36) return chooseMorrisAiDecision(state, player, 'MEDIUM');
  const limits = id === 'simin' ? { depth: 2, maxPositions: 2600 }
    : id === 'rostam' ? { depth: 3, maxPositions: 5500 }
    : SEARCH_BY_BOT[id].morris;
  if (usesMorrisEndgame(id) && state.currentTurn === player) {
    return chooseMorrisEndgame(state) ?? chooseMorrisAiDecision(state, player, 'HARD', { ...limits, endgameValue: morrisEndgameValue });
  }
  return chooseMorrisAiDecision(state, player, 'HARD', limits);
}

function usesMorrisEndgame(id: BotId): boolean {
  return id === 'rudabeh' || id === 'kaveh' || id === 'simorgh';
}

export function preparePersonalityMorris(id: BotId, state: MorrisState): void {
  if (usesMorrisEndgame(id)) void prepareMorrisEndgame(state);
}
