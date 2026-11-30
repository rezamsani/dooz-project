import { BoardRule, CellValue, Difficulty, Player } from './dooz.types';
import { applyMove, checkWinner, chooseAiMove, getAvailableCells, getOpponent } from './dooz-engine';
import { MorrisState } from './morris.types';
import { applyDecision, chooseMorrisAiDecision, evaluateMorrisBoard, generateLegalDecisions, getMorrisMills } from './morris-engine';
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
  { id: 'baran', level: 1, name: 'بارانِ برق‌پا', difficulty: 'EASY', style: 'بازیگوش و سریع', nineBaseCoins: ECONOMY_CONFIG.ninePieceBaseCoins[0] },
  { id: 'simin', level: 2, name: 'سیمینِ سپردار', difficulty: 'EASY', style: 'دفاع ساده و محتاط', nineBaseCoins: ECONOMY_CONFIG.ninePieceBaseCoins[1] },
  { id: 'rostam', level: 3, name: 'رستمِ دام‌گذار', difficulty: 'MEDIUM', style: 'بستن تهدید و حمله', nineBaseCoins: ECONOMY_CONFIG.ninePieceBaseCoins[2] },
  { id: 'azar', level: 4, name: 'آذرِ دودام', difficulty: 'MEDIUM', style: 'دو تهدید هم‌زمان', nineBaseCoins: ECONOMY_CONFIG.ninePieceBaseCoins[3] },
  { id: 'zal', level: 5, name: 'زالِ هفت‌خوان', difficulty: 'HARD', style: 'تاکتیک چندحرکتی', nineBaseCoins: ECONOMY_CONFIG.ninePieceBaseCoins[4] },
  { id: 'tahmineh', level: 6, name: 'تهمینهٔ تیزبین', difficulty: 'HARD', style: 'تله‌های میانی بازی', nineBaseCoins: ECONOMY_CONFIG.ninePieceBaseCoins[5] },
  { id: 'farhad', level: 7, name: 'فرهادِ سنگ‌تراش', difficulty: 'HARD', style: 'فشار پیوسته و قفل مسیر', nineBaseCoins: ECONOMY_CONFIG.ninePieceBaseCoins[6] },
  { id: 'rudabeh', level: 8, name: 'رودابهٔ راه‌جو', difficulty: 'HARD', style: 'حساب‌شده و کم‌خطا', nineBaseCoins: ECONOMY_CONFIG.ninePieceBaseCoins[7] },
  { id: 'kaveh', level: 9, name: 'کاوهٔ آهنگر', difficulty: 'HARD', style: 'تهاجم عمیق و دقیق', nineBaseCoins: ECONOMY_CONFIG.ninePieceBaseCoins[8] },
  { id: 'simorgh', level: 10, name: 'سیمرغِ دوربین', difficulty: 'HARD', style: 'استاد بزرگ و بی‌نقص', nineBaseCoins: ECONOMY_CONFIG.ninePieceBaseCoins[9] },
] as const;

export type BotId = typeof BOTS[number]['id'];

const SEARCH_BY_BOT: Record<Exclude<BotId, 'baran' | 'simin' | 'rostam' | 'azar'>, {
  classicDepth: number;
  infiniteDepth: number;
  morris: { depth: number; maxPositions: number };
}> = {
  zal: { classicDepth: 3, infiniteDepth: 5, morris: { depth: 2, maxPositions: 2000 } },
  tahmineh: { classicDepth: 4, infiniteDepth: 6, morris: { depth: 2, maxPositions: 3200 } },
  farhad: { classicDepth: 5, infiniteDepth: 7, morris: { depth: 3, maxPositions: 4500 } },
  rudabeh: { classicDepth: 6, infiniteDepth: 8, morris: { depth: 3, maxPositions: 6500 } },
  kaveh: { classicDepth: 7, infiniteDepth: 9, morris: { depth: 4, maxPositions: 9500 } },
  simorgh: { classicDepth: 9, infiniteDepth: 10, morris: { depth: 5, maxPositions: 14000 } },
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

  if (id === 'baran') {
    if (Math.random() < 0.45) {
      const attack = win(player);
      if (attack !== undefined) return attack;
    }
    return chooseAiMove(board, x, o, player, 'EASY', rule);
  }
  if (id === 'simin') {
    return win(player) ?? win(getOpponent(player)) ?? chooseAiMove(board, x, o, player, 'EASY', rule);
  }
  if (id === 'rostam') {
    return win(player) ?? win(getOpponent(player)) ?? chooseAiMove(board, x, o, player, 'MEDIUM', rule);
  }
  if (id === 'azar') {
    return win(player) ?? win(getOpponent(player)) ?? chooseAiMove(board, x, o, player, 'HARD', rule, rule === 'CLASSIC' ? 2 : 4);
  }
  // In Classic 3x3, perfect depth-7..9 minimax can never lose, which would deadlock linear progression.
  // Bots always take immediate wins/blocks, but allow a small calibrated slip on Classic 3x3 so skilled players can advance.
  const classicSlip: Partial<Record<BotId, number>> = { farhad: 0.1, rudabeh: 0.07, kaveh: 0.05, simorgh: 0.03 };
  if (rule === 'CLASSIC' && classicSlip[id] && available.length >= 4 && Math.random() < classicSlip[id]!) {
    const immediate = win(player) ?? win(getOpponent(player));
    if (immediate !== undefined) return immediate;
    return chooseAiMove(board, x, o, player, 'MEDIUM', rule);
  }
  const search = SEARCH_BY_BOT[id];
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
  if (id === 'baran') return chooseMorrisAiDecision(state, player, 'EASY');
  if (id === 'simin') {
    if (Math.random() < 0.5) return chooseMorrisAiDecision(state, player, 'MEDIUM');
    return chooseMorrisAiDecision(state, player, 'EASY');
  }
  if (id === 'rostam') return chooseMorrisAiDecision(state, player, 'MEDIUM');
  if (id === 'azar') {
    if (state.winner || state.isDraw || state.currentTurn !== player) return null;
    const opponent = getOpponent(player);
    const ranked = generateLegalDecisions(state).map((decision) => {
      const next = applyDecision(state, decision);
      if (!next) return { decision, score: -Infinity };
      const threats = getMorrisMills(state.variant).filter(
        (m) => m.filter((i) => next.board[i] === opponent).length === 2 && m.some((i) => next.board[i] === null),
      ).length;
      return { decision, score: evaluateMorrisBoard(next, player) - threats * 35 };
    }).sort((a, b) => b.score - a.score);
    return ranked[0]?.decision ?? null;
  }
  return chooseMorrisAiDecision(state, player, 'HARD', SEARCH_BY_BOT[id].morris);
}
