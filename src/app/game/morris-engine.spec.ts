import { applyMorrisRemove, canPlayerFly, createInitialMorrisState } from './morris-engine';
import type { MorrisState, MorrisVariant } from './morris.types';
import type { Player } from './dooz.types';

function capturePosition(variant: MorrisVariant, winner: Player, loseAtThree: boolean): MorrisState {
  const opponent = winner === 'X' ? 'O' : 'X';
  const state = createInitialMorrisState(variant, winner, true, loseAtThree);
  for (const index of [0, 1, 2, 3]) state.board[index] = winner;
  for (const index of [5, 8, 13, 18]) state.board[index] = opponent;
  state.inHand = { X: 0, O: 0 };
  state.action = 'REMOVE';
  return state;
}

describe.each(['NINE', 'TWELVE'] as const)('the optional three-piece loss rule in %s Morris', (variant) => {
  it.each(['X', 'O'] as const)('ends the hand as soon as %s captures the fourth piece', (winner) => {
    const state = capturePosition(variant, winner, true);
    const finished = applyMorrisRemove(state, 5)!;
    expect(finished.winner).toBe(winner);
    expect(finished.winReason).toBe('PIECES');
    expect(finished.allowFlying).toBe(false);
  });

  it('includes unplaced pieces in the total', () => {
    const state = capturePosition(variant, 'X', true);
    state.board[18] = null;
    state.inHand.O = 2;
    const next = applyMorrisRemove(state, 5)!;
    expect(next.winner).toBeNull();
    expect(next.action).toBe('PLACE');

    state.inHand.O = 1;
    expect(applyMorrisRemove(state, 5)?.winner).toBe('X');
  });

  it('allows flying at three with the standard rules', () => {
    const state = capturePosition(variant, 'X', false);
    const next = applyMorrisRemove(state, 5)!;
    expect(next.winner).toBeNull();
    expect(canPlayerFly(next, 'O')).toBe(true);
  });
});
