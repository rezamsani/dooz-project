import { ChangeDetectionStrategy, Component, computed, inject, output } from '@angular/core';
import { I18n, TranslatePipe } from '../i18n';
import { DoozIcon } from '../ui/dooz-icon';
import { PlayTimerService } from './play-timer.service';

const RING_R = 16;
const RING_C = 2 * Math.PI * RING_R;

@Component({
  selector: 'app-play-timer-ring',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [TranslatePipe, DoozIcon],
  template: `
    @if (timer.trackingEnabled() && timer.isActiveSession()) {
      <div class="inline-flex items-center gap-1.5">
        @if (!timer.ringHidden()) {
          <button
            type="button"
            (click)="timer.toggleRingDisplay()"
            [attr.aria-label]="'زمان باقیمانده جلسه بازی' | t"
            class="inline-flex h-10 items-center gap-2 rounded-full border border-slate-300/80 bg-white/90 px-2.5 text-xs font-bold text-slate-800 shadow-xs transition-colors dark:border-white/15 dark:bg-[#17212b]/90 dark:text-slate-100"
          >
            <svg viewBox="0 0 40 40" class="h-7 w-7 -rotate-90" aria-hidden="true">
              <circle cx="20" cy="20" [attr.r]="radius" fill="none" stroke="rgba(148,163,184,0.28)" stroke-width="3.6" />
              <circle
                cx="20"
                cy="20"
                [attr.r]="radius"
                fill="none"
                [attr.stroke]="strokeColor()"
                stroke-width="3.8"
                stroke-linecap="round"
                [attr.stroke-dasharray]="circumference"
                [attr.stroke-dashoffset]="dashOffset()"
                style="transition: stroke-dashoffset 400ms linear, stroke 600ms ease"
              />
            </svg>
            @if (timer.ringShowExact()) {
              <span dir="ltr" class="tabular-nums">{{ formattedRemaining() }}</span>
            }
          </button>
          @if (timer.ringShowExact()) {
            @if (timer.settings().enabled && !timer.hasParentPin()) {
            <button
              type="button"
              (click)="timer.extendMinutes(5)"
              class="h-8 rounded-full bg-emerald-500/15 px-2.5 text-[11px] font-extrabold text-emerald-700 dark:text-emerald-300"
              [attr.title]="'افزودن ۵ دقیقه' | t"
            >
              {{ '+۵ د' | t }}
            </button>
            }
            <button
              type="button"
              (click)="openSettings.emit()"
              class="inline-flex h-8 w-8 items-center justify-center rounded-full border border-slate-300/70 bg-white/80 text-slate-600 dark:border-white/15 dark:bg-[#17212b] dark:text-slate-300"
              [attr.aria-label]="'تغییر زمان بازی' | t"
            >
              <app-dooz-icon name="stopwatch" class="!h-4 !w-4 !text-[16px]" />
            </button>
          }
        } @else {
          <button
            type="button"
            (click)="timer.toggleRingDisplay()"
            [attr.aria-label]="'نمایش تایمر بازی' | t"
            class="inline-flex h-8 w-8 items-center justify-center rounded-full border border-slate-300/70 bg-white/80 text-slate-500 dark:border-white/15 dark:bg-[#17212b] dark:text-slate-300"
          >
            <app-dooz-icon name="stopwatch" class="!h-4 !w-4 !text-[16px]" />
          </button>
        }
      </div>
    }
  `,
})
export class PlayTimerRing {
  readonly timer = inject(PlayTimerService);
  private readonly i18n = inject(I18n);
  readonly openSettings = output<void>();

  readonly radius = RING_R;
  readonly circumference = RING_C;

  readonly dashOffset = computed(() => RING_C * (1 - this.timer.ringFraction()));

  readonly strokeColor = computed(() => {
    switch (this.timer.ringPhase()) {
      case 'green':
        return '#10B981';
      case 'yellow':
        return '#F59E0B';
      case 'orange':
        return '#F97316';
    }
  });

  readonly formattedRemaining = computed(() => {
    const total = this.timer.remainingSeconds();
    const min = Math.floor(total / 60);
    const sec = total % 60;
    return `${this.i18n.digits(String(min).padStart(2, '0'))}:${this.i18n.digits(String(sec).padStart(2, '0'))}`;
  });
}
