import { TranslatePipe } from '../i18n';
import { ChangeDetectionStrategy, Component, computed, input, signal } from '@angular/core';
import { CellValue, Player } from './dooz.types';
import { DoozBoard } from './dooz-board';
import { MorrisBoard } from './morris-board';
import { MorrisState } from './morris.types';
import { applyDecision, chooseMorrisAiDecision, evaluateMorrisBoard, MorrisAiDecision } from './morris-engine';
import { applyMove, checkWinner } from './dooz-engine';
import { ThreeLesson, bestClassicMoves } from './learning-engine';
import { DoozIcon } from '../ui/dooz-icon';

export interface MorrisLesson { state: MorrisState; decision: MorrisAiDecision; message: string; }
export function reviewMorris(frames: readonly MorrisState[], hero: Player): MorrisLesson | null {
  for (let i = 0; i < frames.length - 1; i++) {
    const state = frames[i]; if (state.currentTurn !== hero || state.winner || state.isDraw) continue;
    const decision = chooseMorrisAiDecision(state, hero, 'HARD'); if (!decision) continue;
    const next = applyDecision(state, decision); if (!next) continue;
    if (evaluateMorrisBoard(next, hero) - evaluateMorrisBoard(frames[i + 1], hero) >= 45) return { state: { ...state, selectedNode: null }, decision, message: 'اینجا یک گزینهٔ تاکتیکی قوی‌تر برای بررسی وجود داشت. این پیشنهاد تحلیلی است، نه تضمین برد.' };
  }
  return null;
}
@Component({
  selector: 'app-coach-review',
  imports: [TranslatePipe, DoozBoard, MorrisBoard, DoozIcon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<details class="coach">
    <summary>
      <span class="coach-title"><span class="coach-ico"><app-dooz-icon name="hint" /></span>{{ 'کجا می‌تونستم بهتر بازی کنم؟' | t }}</span>
      <app-dooz-icon name="chevron" class="chev" />
    </summary>
    <div class="coach-body">
      @if (three(); as lesson) {
        <p>{{ (lesson.message | t) }}</p>
        <app-dooz-board [board]="practiceBoard() ?? lesson.board" [currentTurn]="lesson.player"
          [relocationPlayer]="lesson.betterFrom !== undefined ? lesson.player : null" [selectedIndex]="practiceThreeSource()"
          [showCellNumbers]="false" [hintIndex]="revealed() ? lesson.better : null" [disabled]="done()"
          [winResult]="practiceWin()" pieceStyle="classic" (cellSelected)="tryThree($event)" />
      } @else if (morris(); as lesson) {
        <p>{{ (lesson.message | t) }}</p>
        @defer (when morris() !== null) {
          <app-morris-board [state]="practiceState() ?? lesson.state" [disabled]="done()" pieceStyle="classic" [hintDecision]="revealed() ? lesson.decision : null" (nodeSelected)="tryMorris($event)" />
        }
      } @else {
        <p>{{ 'در این بازی اشتباه روشنی برای تمرین پیدا نشد. از بازپخش حرکت‌ها می‌تونی مسیر بازی را بررسی کنی.' | t }}</p>
      }
      @if (three() || morris()) {
        <p class="feedback" role="status">{{ (feedback() | t) }}</p>
        <div class="actions">
          <button type="button" class="primary" (click)="showSuggestion()">{{ 'نشان دادن پیشنهاد' | t }}</button>
          <button type="button" (click)="reset()">{{ 'تمرین دوباره' | t }}</button>
        </div>
      }
    </div>
  </details>`,
  styles: `
    :host { display: block; width: 100%; max-width: 440px; }
    .coach { border-radius: 20px; background: var(--surface); box-shadow: var(--shadow); padding: 0 16px; }
    summary {
      cursor: pointer; min-height: 56px; display: flex; align-items: center; justify-content: space-between;
      gap: 10px; font-size: 13px; font-weight: 800; color: var(--ink); list-style: none;
    }
    summary::-webkit-details-marker { display: none; }
    .coach-title { display: inline-flex; align-items: center; gap: 10px; }
    .coach-ico {
      width: 34px; height: 34px; border-radius: 11px; display: grid; place-items: center;
      background: rgba(124, 92, 252, .16); color: #7c5cfc;
    }
    .coach-ico app-dooz-icon { width: 18px; height: 18px; }
    .chev { color: var(--accent); transition: transform .2s; }
    details[open] > summary .chev { transform: rotate(180deg); }
    .coach-body { padding-bottom: 16px; }
    p { font-size: 12px; line-height: 1.9; color: var(--muted); margin: 8px 0 12px; }
    .feedback {
      padding: 10px 12px; border-radius: 12px; background: var(--canvas); color: var(--ink);
      font-weight: 700; text-align: center;
    }
    .actions { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; }
    button {
      min-height: 42px; border-radius: 13px; padding: 8px 12px;
      background: var(--soft); color: var(--accent); font-size: 11.5px; font-weight: 800;
    }
    button.primary { background: var(--grad); color: #fff; box-shadow: 0 4px 12px rgba(42, 171, 238, .25); }
  `,
})
export class CoachReview {
  readonly three = input<ThreeLesson | null>(null);
  readonly morris = input<MorrisLesson | null>(null);
  readonly practiceBoard = signal<CellValue[] | null>(null);
  readonly practiceThreeSource = signal<number | null>(null);
  readonly practiceState = signal<MorrisState | null>(null);
  readonly revealed = signal(false);
  readonly done = signal(false);
  readonly feedback = signal('یک حرکت دیگر را در همین موقعیت امتحان کن.');
  readonly practiceWin = computed(() => this.practiceBoard() ? checkWinner(this.practiceBoard()!) : null);
  reset(): void { this.practiceBoard.set(null); this.practiceThreeSource.set(null); this.practiceState.set(null); this.done.set(false); this.revealed.set(false); this.feedback.set('یک حرکت دیگر را امتحان کن.'); }
  showSuggestion(): void {
    this.revealed.set(true);
    this.practiceThreeSource.set(this.three()?.betterFrom ?? null);
    this.feedback.set('حرکت پیشنهادی روی صفحه مشخص شد.');
  }
  tryThree(index: number): void {
    const l = this.three(); if (!l || this.done()) return;
    if (l.betterFrom !== undefined && l.board[index] === l.player) {
      this.practiceThreeSource.set(this.practiceThreeSource() === index ? null : index);
      this.revealed.set(false);
      return;
    }
    if (l.board[index] !== null) return;
    const from = this.practiceThreeSource() ?? undefined;
    const accepted = l.rule === 'CLASSIC' ? bestClassicMoves(l.board, l.player).includes(index) : index === l.better && from === l.betterFrom;
    if (!accepted) { this.feedback.set('این مسیر پیشنهاد مربی نیست؛ یک انتخاب دیگر را بررسی کن.'); return; }
    this.practiceBoard.set(applyMove(l.board, l.xQueue, l.oQueue, index, l.player, l.rule, from).board); this.done.set(true); this.feedback.set('آفرین؛ این انتخاب فرصت بهتری می‌سازد.');
  }
  tryMorris(node: number): void {
    const l = this.morris(); if (!l || this.done()) return; const state = this.practiceState() ?? l.state;
    let decision: MorrisAiDecision;
    if (state.action === 'PLACE') decision = { type: 'PLACE', to: node };
    else if (state.action === 'REMOVE') decision = { type: 'REMOVE', target: node };
    else if (state.selectedNode === null || state.board[node] === state.currentTurn) { this.practiceState.set({ ...state, selectedNode: node }); return; }
    else decision = { type: 'MOVE', from: state.selectedNode, to: node };
    const next = applyDecision(state, decision); if (!next) return;
    if (JSON.stringify(decision) !== JSON.stringify(l.decision)) { this.feedback.set('این حرکت قانونی است؛ پیشنهاد مربی را هم با دکمهٔ زیر بررسی کن.'); this.practiceState.set(null); return; }
    this.practiceState.set(next); this.done.set(true); this.feedback.set('این همان موقعیت پیشنهادی برای بررسی بود.');
  }
}
