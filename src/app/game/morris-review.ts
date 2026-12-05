import { Player } from './dooz.types';
import { MorrisState } from './morris.types';
import { applyDecision, chooseMorrisAiDecision, evaluateMorrisBoard, MorrisAiDecision } from './morris-engine';

export interface MorrisLesson {
  state: MorrisState;
  decision: MorrisAiDecision;
  message: string;
}

export function reviewMorris(frames: readonly MorrisState[], hero: Player): MorrisLesson | null {
  for (let i = 0; i < frames.length - 1; i++) {
    const state = frames[i];
    if (state.currentTurn !== hero || state.winner || state.isDraw) continue;
    const decision = chooseMorrisAiDecision(state, hero, 'HARD');
    if (!decision) continue;
    const next = applyDecision(state, decision);
    if (!next) continue;
    if (evaluateMorrisBoard(next, hero) - evaluateMorrisBoard(frames[i + 1], hero) >= 45) {
      return {
        state: { ...state, selectedNode: null },
        decision,
        message: 'اینجا یک گزینهٔ تاکتیکی قوی‌تر برای بررسی وجود داشت. این پیشنهاد تحلیلی است، نه تضمین برد.',
      };
    }
  }
  return null;
}
