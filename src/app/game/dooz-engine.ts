import {
  BoardRule,
  CellValue,
  Difficulty,
  Player,
  WinLineGeometry,
  WinResult,
} from './dooz.types';

/**
 * Winning lines on a 3x3 board with normalized SVG coordinates in a 300x300 viewBox.
 * Note: The board grid uses LTR indexing (0..8) left-to-right, top-to-bottom so
 * geometry coordinates match cleanly regardless of page RTL direction.
 */
export const WINNING_LINES: readonly WinLineGeometry[] = [
  // Rows (horizontal)
  { cells: [0, 1, 2], x1: 28, y1: 50, x2: 272, y2: 50 },
  { cells: [3, 4, 5], x1: 28, y1: 150, x2: 272, y2: 150 },
  { cells: [6, 7, 8], x1: 28, y1: 250, x2: 272, y2: 250 },
  // Columns (vertical)
  { cells: [0, 3, 6], x1: 50, y1: 28, x2: 50, y2: 272 },
  { cells: [1, 4, 7], x1: 150, y1: 28, x2: 150, y2: 272 },
  { cells: [2, 5, 8], x1: 250, y1: 28, x2: 250, y2: 272 },
  // Diagonals
  { cells: [0, 4, 8], x1: 34, y1: 34, x2: 266, y2: 266 },
  { cells: [2, 4, 6], x1: 266, y1: 34, x2: 34, y2: 266 },
];

const PERSIAN_DIGITS = ['۰', '۱', '۲', '۳', '۴', '۵', '۶', '۷', '۸', '۹'];

export function toPersianDigits(value: number | string): string {
  return String(value).replace(/\d/g, (digit) => PERSIAN_DIGITS[Number(digit)] ?? digit);
}

export function createEmptyBoard(): CellValue[] {
  return Array<CellValue>(9).fill(null);
}

export function getOpponent(player: Player): Player {
  return player === 'X' ? 'O' : 'X';
}

export function checkWinner(board: readonly CellValue[]): WinResult | null {
  for (const geometry of WINNING_LINES) {
    const [a, b, c] = geometry.cells;
    const first = board[a];
    if (first && first === board[b] && first === board[c]) {
      return {
        winner: first,
        cells: geometry.cells,
        geometry,
      };
    }
  }
  return null;
}

export function isBoardFull(board: readonly CellValue[]): boolean {
  return board.every((cell) => cell !== null);
}

export function getAvailableCells(board: readonly CellValue[]): number[] {
  const available: number[] = [];
  for (let i = 0; i < board.length; i++) {
    if (board[i] === null) {
      available.push(i);
    }
  }
  return available;
}

export interface AppliedMove {
  board: CellValue[];
  xQueue: number[];
  oQueue: number[];
  removedIndex: number | null;
}

export interface ThreeDecision {
  readonly index: number;
  readonly from?: number;
}

export function getThreeDecisions(
  board: readonly CellValue[], queue: readonly number[], rule: BoardRule,
): ThreeDecision[] {
  const cells = getAvailableCells(board);
  return rule === 'INFINITE' && queue.length >= 3
    ? cells.flatMap(index => queue.map(from => ({ index, from })))
    : cells.map(index => ({ index }));
}

export function applyMove(
  board: readonly CellValue[],
  xQueue: readonly number[],
  oQueue: readonly number[],
  index: number,
  player: Player,
  rule: BoardRule,
  from?: number,
): AppliedMove {
  const nextBoard = [...board];
  const nextX = [...xQueue];
  const nextO = [...oQueue];
  let removedIndex: number | null = null;

  if (rule === 'INFINITE') {
    const activeQueue = player === 'X' ? nextX : nextO;
    if (activeQueue.length >= 3) {
      const source = from ?? activeQueue[0];
      const sourcePosition = activeQueue.indexOf(source);
      if (sourcePosition < 0 || board[source] !== player) {
        throw new RangeError('The moving piece must belong to the current player');
      }
      activeQueue.splice(sourcePosition, 1);
      nextBoard[source] = null;
      removedIndex = source;
    }
    activeQueue.push(index);
  } else {
    if (player === 'X') {
      nextX.push(index);
    } else {
      nextO.push(index);
    }
  }

  nextBoard[index] = player;
  return {
    board: nextBoard,
    xQueue: nextX,
    oQueue: nextO,
    removedIndex,
  };
}

/**
 * Minimax for classic 3x3 Tic-Tac-Toe (unbeatable on HARD).
 */
function minimaxClassic(
  board: CellValue[],
  depth: number,
  isMaximizing: boolean,
  aiPlayer: Player,
  humanPlayer: Player,
  alpha: number,
  beta: number,
  maxDepth: number,
): number {
  const win = checkWinner(board);
  if (win) {
    return win.winner === aiPlayer ? 100 - depth : depth - 100;
  }
  if (isBoardFull(board)) {
    return 0;
  }
  if (depth >= maxDepth) return evaluateBoardHeuristic(board, aiPlayer);

  if (isMaximizing) {
    let best = -Infinity;
    for (let i = 0; i < 9; i++) {
      if (board[i] === null) {
        board[i] = aiPlayer;
        const score = minimaxClassic(board, depth + 1, false, aiPlayer, humanPlayer, alpha, beta, maxDepth);
        board[i] = null;
        if (score > best) best = score;
        if (best > alpha) alpha = best;
        if (beta <= alpha) break;
      }
    }
    return best;
  } else {
    let best = Infinity;
    for (let i = 0; i < 9; i++) {
      if (board[i] === null) {
        board[i] = humanPlayer;
        const score = minimaxClassic(board, depth + 1, true, aiPlayer, humanPlayer, alpha, beta, maxDepth);
        board[i] = null;
        if (score < best) best = score;
        if (best < beta) beta = best;
        if (beta <= alpha) break;
      }
    }
    return best;
  }
}

/**
 * Heuristic evaluator for Infinite (3-piece max) mode at depth limit.
 */
function evaluateBoardHeuristic(
  board: readonly CellValue[], aiPlayer: Player,
): number {
  const humanPlayer = getOpponent(aiPlayer);
  let score = 0;
  for (const line of WINNING_LINES) {
    let aiCount = 0;
    let humanCount = 0;
    for (const idx of line.cells) {
      if (board[idx] === aiPlayer) aiCount++;
      else if (board[idx] === humanPlayer) humanCount++;
    }
    if (aiCount === 2 && humanCount === 0) score += 12;
    else if (humanCount === 2 && aiCount === 0) score -= 14;
    else if (aiCount === 1 && humanCount === 0) score += 2;
    else if (humanCount === 1 && aiCount === 0) score -= 2;
  }
  if (board[4] === aiPlayer) score += 5;
  else if (board[4] === humanPlayer) score -= 5;
  return score;
}

const PREFERRED_CELLS = [4, 0, 2, 6, 8, 1, 3, 5, 7];

interface InfiniteSearch {
  aiPlayer: Player;
  remaining: number;
  deadline: number;
  scores: Map<number, { score: number; bound: 'exact' | 'lower' | 'upper' }>;
  preferredMoves: Map<number, ThreeDecision>;
}

function positionCode(board: readonly CellValue[]): number {
  return board.reduce((code, cell) => code * 3 + (cell === 'X' ? 1 : cell === 'O' ? 2 : 0), 0);
}

function minimaxInfinite(
  board: readonly CellValue[],
  xQueue: readonly number[],
  oQueue: readonly number[],
  depth: number,
  remainingDepth: number,
  player: Player,
  alpha: number,
  beta: number,
  search: InfiniteSearch,
): number | undefined {
  const { aiPlayer } = search;
  const winner = checkWinner(board)?.winner;
  if (winner) return winner === aiPlayer ? 100 - depth : depth - 100;
  if (remainingDepth <= 0) {
    return evaluateBoardHeuristic(board, aiPlayer);
  }

  const positionKey = positionCode(board) * 2 + Number(player === 'O');
  const key = positionKey + depth * 40_000;
  // Each iteration uses a fresh table so depth also implies the remaining horizon.
  const cached = search.scores.get(key);
  if (cached && (cached.bound === 'exact' || (cached.bound === 'lower' && cached.score >= beta)
    || (cached.bound === 'upper' && cached.score <= alpha))) return cached.score;
  if (search.remaining-- <= 0 || (search.remaining % 256 === 0 && performance.now() >= search.deadline)) return undefined;

  const originalAlpha = alpha;
  const originalBeta = beta;
  const maximizing = player === aiPlayer;
  const preferred = search.preferredMoves.get(positionKey);
  let bestMove: ThreeDecision | undefined;
  let best = maximizing ? -Infinity : Infinity;
  const moves = getThreeDecisions(board, player === 'X' ? xQueue : oQueue, 'INFINITE');
  if (preferred) {
    const preferredIndex = moves.findIndex(move => move.index === preferred.index && move.from === preferred.from);
    if (preferredIndex > 0) [moves[0], moves[preferredIndex]] = [moves[preferredIndex], moves[0]];
  }
  for (const move of moves) {
    const next = applyMove(board, xQueue, oQueue, move.index, player, 'INFINITE', move.from);
    const score = minimaxInfinite(next.board, next.xQueue, next.oQueue, depth + 1, remainingDepth - 1,
      getOpponent(player), alpha, beta, search);
    if (score === undefined) return undefined;
    if (maximizing ? score > best : score < best) {
      best = score;
      bestMove = move;
    }
    if (maximizing) alpha = Math.max(alpha, best);
    else beta = Math.min(beta, best);
    if (alpha >= beta) break;
  }
  if (bestMove) search.preferredMoves.set(positionKey, bestMove);
  search.scores.set(key, { score: best, bound: best <= originalAlpha ? 'upper' : best >= originalBeta ? 'lower' : 'exact' });
  return best;
}

function chooseInfiniteBySearch(
  board: readonly CellValue[], xQueue: readonly number[], oQueue: readonly number[], aiPlayer: Player, maxDepth: number,
): ThreeDecision {
  const moves = getThreeDecisions(board, aiPlayer === 'X' ? xQueue : oQueue, 'INFINITE')
    .sort((a, b) => PREFERRED_CELLS.indexOf(a.index) - PREFERRED_CELLS.indexOf(b.index))
    .map(decision => ({ decision, ...applyMove(board, xQueue, oQueue, decision.index, aiPlayer, 'INFINITE', decision.from) }));
  const search: InfiniteSearch = {
    aiPlayer,
    remaining: 60000,
    deadline: performance.now() + 180,
    scores: new Map(),
    preferredMoves: new Map(),
  };
  const opponent = getOpponent(aiPlayer);
  let bestMoves = [moves[0].decision];
  for (let depth = 1; depth <= maxDepth; depth++) {
    search.scores.clear();
    let bestScore = -Infinity;
    const candidates: ThreeDecision[] = [];
    for (const move of moves) {
      // Scores are integers. Leave room to distinguish tied moves from worse moves.
      const score = minimaxInfinite(move.board, move.xQueue, move.oQueue, 1, depth - 1, opponent, bestScore - 1, Infinity, search);
      if (score === undefined) return bestMoves[Math.floor(Math.random() * bestMoves.length)];
      if (score > bestScore) {
        bestScore = score;
        candidates.length = 0;
      }
      if (score === bestScore) candidates.push(move.decision);
    }
    bestMoves = candidates;
    if (Math.abs(bestScore) >= 100 - depth) break;
    moves.sort((a, b) => Number(bestMoves.includes(b.decision)) - Number(bestMoves.includes(a.decision)));
  }
  return bestMoves[Math.floor(Math.random() * bestMoves.length)];
}

export function findThreeWinningMove(
  board: readonly CellValue[],
  xQueue: readonly number[],
  oQueue: readonly number[],
  player: Player,
  rule: BoardRule,
): ThreeDecision | null {
  for (const move of getThreeDecisions(board, player === 'X' ? xQueue : oQueue, rule)) {
    const next = applyMove(board, xQueue, oQueue, move.index, player, rule, move.from);
    const win = checkWinner(next.board);
    if (win && win.winner === player) {
      return move;
    }
  }
  return null;
}

export function chooseAiMove(
  board: readonly CellValue[],
  xQueue: readonly number[],
  oQueue: readonly number[],
  aiPlayer: Player,
  difficulty: Difficulty,
  rule: BoardRule,
  searchDepth?: number,
): ThreeDecision | null {
  const available = getAvailableCells(board);
  if (available.length === 0) return null;

  const humanPlayer = getOpponent(aiPlayer);
  const randomMove = (): ThreeDecision => {
    const moves = getThreeDecisions(board, aiPlayer === 'X' ? xQueue : oQueue, rule);
    return moves[Math.floor(Math.random() * moves.length)] ?? moves[0];
  };

  // Instant opening optimization for empty classic board
  if (available.length === 9 && difficulty === 'HARD' && (rule === 'CLASSIC' || searchDepth === undefined)) {
    const strongOpenings = [4, 0, 2, 6, 8];
    return { index: strongOpenings[Math.floor(Math.random() * strongOpenings.length)] ?? 4 };
  }

  // Easy: mostly playful random, 35% chance to take an obvious win
  if (difficulty === 'EASY') {
    if (Math.random() < 0.35) {
      const winNow = findThreeWinningMove(board, xQueue, oQueue, aiPlayer, rule);
      if (winNow !== null) return winNow;
    }
    return randomMove();
  }

  // Always take immediate winning move on MEDIUM and HARD
  const immediateWin = findThreeWinningMove(board, xQueue, oQueue, aiPlayer, rule);
  if (immediateWin !== null) {
    return immediateWin;
  }

  // Medium: blocks opponent 75% of the time, otherwise mixes smart & random moves
  if (difficulty === 'MEDIUM') {
    if (rule === 'CLASSIC' && Math.random() < 0.78) {
      const blockMove = findThreeWinningMove(board, xQueue, oQueue, humanPlayer, rule);
      if (blockMove !== null) return blockMove;
    }
    if (Math.random() < 0.45) {
      return randomMove();
    }
  }

  if (rule === 'INFINITE') {
    return chooseInfiniteBySearch(board, xQueue, oQueue, aiPlayer, searchDepth ?? 5);
  }

  let bestScore = -Infinity;
  let bestMoves: number[] = [];
  for (const idx of available) {
    const nextBoard = [...board];
    nextBoard[idx] = aiPlayer;
    const score = minimaxClassic(nextBoard, 0, false, aiPlayer, humanPlayer, -Infinity, Infinity,
      searchDepth === undefined ? Infinity : searchDepth - 1);

    if (score > bestScore) {
      bestScore = score;
      bestMoves = [idx];
    } else if (score === bestScore) {
      bestMoves.push(idx);
    }
  }

  return { index: bestMoves[Math.floor(Math.random() * bestMoves.length)] ?? available[0] };
}
