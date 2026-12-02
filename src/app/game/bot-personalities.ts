import { BoardRule, CellValue, Difficulty, Player } from './dooz.types';
import { applyMove, checkWinner, chooseAiMove, getAvailableCells, getOpponent } from './dooz-engine';
import { MorrisState } from './morris.types';
import { chooseMorrisAiDecision } from './morris-engine';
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

// Classic progression needs occasional openings before the final opponent.
const SEARCH_BY_BOT = {
  azar:     { classicDepth: 3, classicSlip: 0.16, infiniteDepth: 5, morris: { depth: 2, maxPositions: 1200 } },
  zal:      { classicDepth: 4, classicSlip: 0.12, infiniteDepth: 6, morris: { depth: 3, maxPositions: 3000 } },
  tahmineh: { classicDepth: 5, classicSlip: 0.10, infiniteDepth: 7, morris: { depth: 3, maxPositions: 4800 } },
  farhad:   { classicDepth: 6, classicSlip: 0.08, infiniteDepth: 8, morris: { depth: 4, maxPositions: 7000 } },
  rudabeh:  { classicDepth: 7, classicSlip: 0.05, infiniteDepth: 9, morris: { depth: 4, maxPositions: 10000 } },
  kaveh:    { classicDepth: 8, classicSlip: 0.03, infiniteDepth: 10, morris: { depth: 5, maxPositions: 15000 } },
  simorgh:  { classicDepth: 9, classicSlip: 0, infiniteDepth: 11, morris: { depth: 6, maxPositions: 22000 } },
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
    if (Math.random() < 0.55) {
      const block = win(getOpponent(player));
      if (block !== undefined) return block;
    }
    return chooseAiMove(board, x, o, player, 'EASY', rule);
  }

  // In Infinite a disappearing piece can change the reply, so let deeper bots search it.
  if (id === 'simin' || id === 'rostam') {
    const block = win(getOpponent(player));
    if (block !== undefined) return block;
    const randomChance = id === 'simin' ? 0.55 : 0.22;
    if (Math.random() < randomChance) return chooseAiMove(board, x, o, player, 'EASY', rule);
    return chooseAiMove(board, x, o, player, 'HARD', rule, id === 'simin' ? 2 : 3);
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
  if (id === 'baran' || id === 'simin') {
    const tacticalChance = id === 'baran' ? 0.4 : 0.8;
    return chooseMorrisAiDecision(state, player, Math.random() < tacticalChance ? 'MEDIUM' : 'EASY');
  }
  const limits = id === 'rostam' ? { depth: 1, maxPositions: 1000 } : SEARCH_BY_BOT[id].morris;
  return chooseMorrisAiDecision(state, player, 'HARD', limits);
}
