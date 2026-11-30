import { I18n, TranslatePipe } from '../i18n';
import { ChangeDetectionStrategy, Component, DestroyRef, computed, inject, input, output, signal } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { DoozBoard } from './dooz-board';
import { PlayerJourney } from './player-journey';
import { PlayerStats } from './player-stats';
import { SoundFx } from './sound-fx';
import { bestClassicMoves, canForceWin, dailyPuzzle, tehranDay } from './learning-engine';
import { checkWinner } from './dooz-engine';
import { CellValue } from './dooz.types';
import { ShareCard, challengeCode } from './share-card';
import { AdSlotComponent } from '../ui/ad-slot';
import { DoozIcon } from '../ui/dooz-icon';

@Component({
  selector: 'app-daily-challenge',
  imports: [TranslatePipe, DoozBoard, ReactiveFormsModule, DoozIcon, AdSlotComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="challenge animate-panel-in">
      @if (showBack()) {
        <button class="back" type="button" (click)="back.emit()">
          <app-dooz-icon name="arrow" class="rtl:rotate-180" />
          <span>{{ 'برگشت به بازی' | t }}</span>
        </button>
      }

      <div class="challenge-hero">
        <span class="eyebrow">{{ 'دو حرکت، یک فکر تازه' | t }}</span>
        <h1>{{ (date() === today() ? 'معمای امروز' : 'معمای دوستت') | t }}</h1>
        <p>{{ 'تو X هستی. حتی با بهترین دفاع حریف، با حداکثر دو حرکت خودت ببر.' | t }}</p>
        <div class="meta">
          <span class="meta-code">{{ code() }}</span>
          <span class="meta-streak"><app-dooz-icon name="flame" />{{ '{0} روز پیاپی' | t: [n(journey.streak())] }}</span>
        </div>
      </div>

      <div class="board-stage">
        <app-dooz-board
          [board]="board()"
          currentTurn="X"
          [theme]="stats.boardTheme()"
          [pieceStyle]="stats.pieceStyle()"
          [colorMode]="stats.colorMode()"
          [disabled]="status() !== 'PLAYING'"
          [showCellNumbers]="false"
          [winResult]="win()"
          (cellSelected)="play($event)"
        />
        <p class="message" [class.solved]="status() === 'SOLVED'" [class.failed]="status() === 'FAILED'" role="status">
          {{ (message() | t) }}
        </p>

        @if (status() === 'SOLVED' || status() === 'FAILED') {
          <div class="actions">
            @if (status() === 'SOLVED') {
              <button type="button" class="primary" [disabled]="sharing()" (click)="share()">
                <app-dooz-icon name="sparkle" />
                <span>{{ sharing() ? ('آماده‌سازی کارت…' | t) : ('کارت نتیجه و دعوت دوست' | t) }}</span>
              </button>
            } @else if (status() === 'FAILED') {
              <button type="button" class="primary" (click)="reset()">
                <app-dooz-icon name="restart" />
                <span>{{ 'یک بار دیگه امتحان کن' | t }}</span>
              </button>
            }
          </div>
        }
      </div>

      <details class="code-box">
        <summary>
          <span>{{ 'کد چالش دوستت را داری؟' | t }}</span>
          <app-dooz-icon name="chevron" />
        </summary>
        <form (submit)="$event.preventDefault(); openCode()">
          <input [attr.aria-label]="'کد چالش' | t" dir="ltr" placeholder="DOOZ-20261126" [formControl]="codeControl" maxlength="20" />
          <button type="submit">{{ 'باز کردن' | t }}</button>
        </form>
      </details>

      <p class="note">{{ 'معما هر روز در نیمه‌شب به وقت ایران عوض می‌شود.' | t }}</p>

      <app-ad-slot
        slotId="daily-puzzle-banner"
        variant="banner"
        badgeText="تبلیغات"
        networkHint="Banner 320×50"
        title="جایگاه تبلیغاتی معمای روزانه"
        subtitle="نمایش تمیز و غیرمزاحم زیر صفحهٔ معما"
        ctaLabel="مشاهده"
      />
    </section>
  `,
  styles: `
    :host { display: block; }
    .challenge { display: flex; flex-direction: column; gap: 14px; }

    .back {
      align-self: flex-start;
      display: inline-flex; align-items: center; gap: 7px;
      min-height: 40px; padding: 0 14px; border-radius: 999px;
      background: var(--surface); color: var(--ink); font-size: 12px; font-weight: 750;
      box-shadow: var(--shadow); transition: transform .14s;
    }
    .back:active { transform: scale(.96); }

    .challenge-hero {
      padding: 18px 20px; border-radius: 24px;
      background: linear-gradient(135deg, #2d1b4e 0%, #6d3b9e 58%, #f07a1f 135%);
      color: #fff; box-shadow: 0 12px 28px rgba(109, 59, 158, .26);
    }
    .eyebrow {
      display: inline-block; padding: 3px 10px; border-radius: 999px;
      background: rgba(255, 255, 255, .18); color: #ffe08a; font-size: 10.5px; font-weight: 800;
    }
    h1 { font-size: 27px; font-weight: 900; margin: 10px 0 6px; letter-spacing: -.02em; }
    .challenge-hero p { font-size: 12.5px; line-height: 1.85; color: rgba(248, 250, 252, .88); margin: 0; }
    .meta { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 8px; margin-top: 14px; }
    .meta-code {
      direction: ltr; padding: 5px 11px; border-radius: 999px;
      background: rgba(0, 0, 0, .25); font-family: monospace; font-size: 11.5px; font-weight: 800; color: #fff;
    }
    .meta-streak {
      display: inline-flex; align-items: center; gap: 5px;
      padding: 5px 11px; border-radius: 999px;
      background: rgba(255, 224, 138, .2); color: #ffe08a; font-size: 11.5px; font-weight: 800;
    }
    .meta-streak app-dooz-icon { width: 15px; height: 15px; }

    .board-stage {
      padding: 16px; border-radius: 24px; background: var(--surface); box-shadow: var(--shadow);
      display: flex; flex-direction: column; gap: 14px;
    }
    .message {
      margin: 0; padding: 12px 14px; border-radius: 14px;
      background: var(--canvas); color: var(--ink); font-size: 12.5px; font-weight: 700; line-height: 1.8; text-align: center;
    }
    .message.solved { background: rgba(31, 169, 113, .14); color: #1fa971; }
    .message.failed { background: rgba(229, 72, 77, .12); color: var(--danger); }

    .actions { display: flex; gap: 10px; }
    .primary {
      width: 100%; min-height: 50px; border-radius: 999px; padding: 10px 18px;
      display: inline-flex; align-items: center; justify-content: center; gap: 8px;
      background: var(--grad); color: #fff; font-weight: 850; font-size: 13.5px;
      box-shadow: 0 8px 18px rgba(42, 171, 238, .3); transition: transform .14s;
    }
    .primary:active:not(:disabled) { transform: scale(.98); }
    .primary:disabled { opacity: .55; }

    .code-box {
      padding: 0 16px; border-radius: 20px; background: var(--surface); box-shadow: var(--shadow);
    }
    summary {
      min-height: 52px; display: flex; align-items: center; justify-content: space-between;
      font-size: 13px; font-weight: 750; color: var(--ink); cursor: pointer; list-style: none;
    }
    summary::-webkit-details-marker { display: none; }
    summary app-dooz-icon { color: var(--accent); transition: transform .2s; }
    details[open] > summary app-dooz-icon { transform: rotate(180deg); }
    form { display: flex; gap: 8px; padding-bottom: 16px; }
    input {
      width: 100%; min-width: 0; min-height: 44px; padding: 8px 12px;
      border: 1.5px solid var(--line); border-radius: 13px; background: var(--canvas); color: var(--ink);
      font-family: monospace; font-size: 12.5px;
    }
    input:focus { outline: none; border-color: var(--accent); }
    form button {
      min-height: 44px; padding: 0 16px; border-radius: 13px; white-space: nowrap;
      background: var(--soft); color: var(--accent); font-weight: 800; font-size: 12px;
    }
    .note { font-size: 11px; color: var(--muted); text-align: center; margin: 0; }
  `,
})
export class DailyChallenge {
  readonly i18n = inject(I18n);
  readonly showBack = input<boolean>(false);
  readonly back = output<void>();
  readonly journey = inject(PlayerJourney);
  readonly stats = inject(PlayerStats);
  private readonly sound = inject(SoundFx);
  private readonly cards = inject(ShareCard);
  readonly today = signal(tehranDay());
  readonly date = signal(this.today());
  readonly board = signal<CellValue[]>(dailyPuzzle(this.today()));
  readonly status = signal<'PLAYING' | 'FAILED' | 'SOLVED'>('PLAYING');
  readonly moves = signal(0);
  readonly message = signal('یک موقعیت کوچک؛ یک برد هوشمندانه.');
  readonly sharing = signal(false);
  readonly codeControl = new FormControl('', { nonNullable: true });
  readonly n = this.i18n.digits;
  readonly code = computed(() => challengeCode(this.date()));
  readonly win = computed(() => checkWinner(this.board()));
  private started = false;
  constructor() {
    if (typeof window !== 'undefined') {
      const timer = setInterval(() => {
        const day = tehranDay(), old = this.today();
        if (day !== old) {
          this.today.set(day);
          if (this.date() === old) this.loadDate(day);
        }
      }, 60000);
      inject(DestroyRef).onDestroy(() => clearInterval(timer));
    }
    if (typeof window !== 'undefined') {
      const date = new URLSearchParams(window.location.search).get('puzzle');
      if (date) this.loadDate(date);
    }
    this.restoreSolved();
  }
  play(index: number): void {
    if (this.status() !== 'PLAYING' || this.board()[index] !== null) return;
    if (!this.started) { this.journey.startAttempt(this.date()); this.started = true; }
    const board = [...this.board()]; board[index] = 'X'; this.moves.update(n => n + 1); this.sound.playMoveX();
    if (checkWinner(board)?.winner === 'X') {
      this.board.set(board); this.status.set('SOLVED'); this.journey.solve(this.date(), this.moves());
      this.message.set('آفرین! بهترین دفاع هم جلوی فکرت را نگرفت.'); this.sound.playWin(); return;
    }
    const replies = bestClassicMoves(board, 'O');
    const reply = replies.find(i => { const b = [...board]; b[i] = 'O'; return !canForceWin(b, 'X', 'X', 2 - this.moves()); }) ?? replies[0];
    if (reply !== undefined) board[reply] = 'O'; this.board.set(board);
    if (this.moves() >= 2 || checkWinner(board) || !board.includes(null)) {
      this.status.set('FAILED'); this.message.set('این مسیر به برد دوحرکتی نرسید. از موقعیت اول دوباره فکر کن.');
    } else this.message.set('حریف پاسخ داد؛ حرکت برنده را پیدا کن.');
  }
  reset(): void {
    this.board.set(dailyPuzzle(this.date())); this.status.set('PLAYING'); this.moves.set(0); this.started = false;
    this.message.set('یک فرصت تازه؛ قبل از لمس، هر دو حرکت را ببین.');
  }
  openCode(): void {
    const text = this.codeControl.value.trim().toUpperCase();
    const match = /^(?:DOOZ-)?(\d{4})-?(\d{2})-?(\d{2})$/.exec(text);
    if (!match || !this.loadDate(`${match[1]}-${match[2]}-${match[3]}`)) this.message.set('کد چالش معتبر نیست یا روز آن هنوز نرسیده است.');
  }
  private loadDate(date: string): boolean {
    try { if (date > this.today()) return false; dailyPuzzle(date); this.date.set(date); this.reset(); this.restoreSolved(); return true; } catch { return false; }
  }
  private restoreSolved(): void {
    const result = this.journey.state().solved.find(r => r.date === this.date());
    if (result) { this.status.set('SOLVED'); this.moves.set(result.moves); this.message.set('این معما را قبلاً حل کرده‌ای؛ کارت نتیجه‌ات آماده است.'); }
  }
  async share(): Promise<void> {
    if (this.status() !== 'SOLVED' || this.sharing()) return;
    this.sharing.set(true);
    try {
      const r = await this.cards.daily(this.date(), this.journey.state().solved.find(s => s.date === this.date())?.attempts ?? 1, this.moves());
      if (r === 'downloaded') this.message.set('کارت ذخیره شد؛ می‌تونی برای دوستت بفرستی.');
    } catch { this.message.set('اشتراک‌گذاری انجام نشد؛ دوباره امتحان کن.'); } finally { this.sharing.set(false); }
  }
}
