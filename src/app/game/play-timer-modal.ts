import { ChangeDetectionStrategy, Component, computed, inject, input, output, signal } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { I18n, TranslatePipe } from '../i18n';
import { DoozIcon } from '../ui/dooz-icon';
import { PLAY_TIMER_CONFIG, TimerBackgroundBehavior, TimerEndBehavior } from './play-timer.config';
import { PlayTimerService } from './play-timer.service';

@Component({
  selector: 'app-play-timer-modal',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [TranslatePipe, ReactiveFormsModule, DoozIcon],
  template: `
    <div class="ux-sheet-backdrop" (click)="closed.emit()" aria-hidden="true"></div>
    <section class="ux-sheet" role="dialog" aria-modal="true" [attr.aria-label]="'تنظیمات زمان بازی' | t">
      <div class="ux-sheet-handle" aria-hidden="true"></div>
      <div class="ux-sheet-head">
        <div class="flex items-center gap-2">
          <app-dooz-icon name="stopwatch" class="text-teal-500" />
          <h2>{{ 'زمان بازی همراه' | t }}</h2>
        </div>
        <button type="button" class="icon-button" (click)="closed.emit()" [attr.aria-label]="'بستن' | t">
          <app-dooz-icon name="close" />
        </button>
      </div>

      <div class="ux-sheet-body space-y-4">
        @if (timer.dailyCapReached()) {
          <p role="alert" class="rounded-xl bg-amber-500/15 px-3 py-2 text-sm font-bold">{{ 'سقف روزانهٔ بازی پر شده است.' | t }}</p>
        }
        <!-- Optional Parent PIN Lock -->
        <div class="space-y-2 rounded-2xl border border-slate-200 bg-white p-3.5 text-xs dark:border-white/10 dark:bg-[#17212b]">
          <div class="flex items-center justify-between">
            <strong class="font-bold">{{ 'رمز والدین برای تغییر یا بستن تایمر' | t }}</strong>
            <span class="text-[11px] font-bold" [class.text-amber-600]="timer.hasParentPin()" [class.text-slate-400]="!timer.hasParentPin()">
              {{ timer.hasParentPin() ? ('قفل فعال' | t) : ('اختیاری' | t) }}
            </span>
          </div>
          <div class="flex gap-2">
            <input
              type="password"
              dir="ltr"
              autocomplete="off"
              [attr.aria-label]="'رمز والدین فعلی' | t"
              [formControl]="pinControl"
              [placeholder]="timer.hasParentPin() ? ('رمز والدین فعلی' | t) : ('تعیین رمز ۴ رقمی' | t)"
              class="min-h-10 flex-1 rounded-xl border border-slate-300 bg-transparent px-3 text-xs dark:border-white/15"
            />
            @if (timer.hasParentPin()) {
              <button type="button" (click)="removePin()" class="min-h-10 rounded-xl bg-rose-500/15 px-3 font-bold text-rose-600 dark:text-rose-300">
                {{ 'حذف رمز' | t }}
              </button>
            } @else {
              <button type="button" (click)="saveNewPin()" class="min-h-10 rounded-xl bg-teal-600 px-3 font-bold text-white">
                {{ 'ثبت رمز' | t }}
              </button>
            }
          </div>
        </div>

        @if (feedback()) {
          <p role="status" class="rounded-xl bg-teal-500/15 px-3 py-2 text-center text-xs font-bold text-teal-700 dark:text-teal-300">
            {{ feedback()! | t }}
          </p>
        }
        <!-- Enable / Disable Toggle -->
        <div class="flex items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-3.5 dark:border-white/10 dark:bg-[#17212b]">
          <div>
            <strong class="block text-sm font-extrabold">{{ 'زمان بازی' | t }}</strong>
            <span class="text-xs text-slate-500 dark:text-slate-400">
              {{ 'یادآور دوستانه برای همراهی با زمان استراحت تو' | t }}
            </span>
          </div>
          <button
            type="button"
            role="switch"
            [attr.aria-checked]="timer.settings().enabled"
            (click)="toggleEnabled()"
            class="min-h-10 rounded-full px-4 text-xs font-extrabold transition-colors"
            [class.bg-teal-600]="timer.settings().enabled"
            [class.text-white]="timer.settings().enabled"
            [class.bg-slate-200]="!timer.settings().enabled"
            [class.text-slate-700]="!timer.settings().enabled"
            [class.dark:bg-white/15]="!timer.settings().enabled"
            [class.dark:text-slate-200]="!timer.settings().enabled"
          >
            {{ timer.settings().enabled ? ('فعال' | t) : ('غیرفعال' | t) }}
          </button>
        </div>

        <!-- Presets -->
        <div class="space-y-2">
          <div class="text-xs font-bold text-slate-600 dark:text-slate-300">{{ 'حالت‌های آماده' | t }}</div>
          <div class="grid grid-cols-3 gap-2">
            @for (preset of config.presets; track preset.id) {
              <button
                type="button"
                (click)="applyDuration(preset.minutes)"
                class="flex flex-col items-start gap-1 rounded-2xl border p-2.5 text-start transition-colors"
                [class.border-teal-500]="timer.settings().durationMinutes === preset.minutes && timer.settings().enabled"
                [class.bg-teal-500/10]="timer.settings().durationMinutes === preset.minutes && timer.settings().enabled"
                [class.border-slate-200]="timer.settings().durationMinutes !== preset.minutes || !timer.settings().enabled"
                [class.bg-white]="timer.settings().durationMinutes !== preset.minutes || !timer.settings().enabled"
                [class.dark:border-white/10]="timer.settings().durationMinutes !== preset.minutes || !timer.settings().enabled"
                [class.dark:bg-[#17212b]]="timer.settings().durationMinutes !== preset.minutes || !timer.settings().enabled"
              >
                <div class="flex items-center gap-1.5 text-teal-600 dark:text-teal-300">
                  <app-dooz-icon [name]="preset.icon" class="!h-4 !w-4 !text-[16px]" />
                  <span class="text-xs font-extrabold">{{ preset.label | t }}</span>
                </div>
                <span class="text-[11px] font-bold">{{ '{0} دقیقه' | t: [n(preset.minutes)] }}</span>
                <small class="text-[10px] text-slate-500 dark:text-slate-400">{{ preset.subtitle | t }}</small>
              </button>
            }
          </div>
        </div>

        <!-- Slider + Quick Chips -->
        <div class="space-y-3 rounded-2xl border border-slate-200 bg-white p-3.5 dark:border-white/10 dark:bg-[#17212b]">
          <div class="flex items-center justify-between">
            <span class="text-xs font-bold">{{ 'مدت جلسه' | t }}</span>
            <strong class="rounded-full bg-teal-500/15 px-3 py-1 text-sm font-black text-teal-700 tabular-nums dark:text-teal-300">
              {{ '{0} دقیقه' | t: [n(timer.settings().durationMinutes)] }}
            </strong>
          </div>
          <input
            type="range"
            [min]="config.minMinutes"
            [max]="config.maxMinutes"
            [step]="config.stepMinutes"
            [value]="timer.settings().durationMinutes"
            (input)="onSliderInput($event)"
            [attr.aria-label]="'اسلایدر مدت بازی بر حسب دقیقه' | t"
            class="w-full accent-teal-600"
          />
          <div class="grid grid-cols-6 gap-1.5">
            @for (min of config.quickMinutes; track min) {
              <button
                type="button"
                (click)="applyDuration(min)"
                class="min-h-9 rounded-xl border text-xs font-bold tabular-nums"
                [class.border-teal-500]="timer.settings().durationMinutes === min"
                [class.bg-teal-600]="timer.settings().durationMinutes === min"
                [class.text-white]="timer.settings().durationMinutes === min"
                [class.border-slate-200]="timer.settings().durationMinutes !== min"
                [class.dark:border-white/10]="timer.settings().durationMinutes !== min"
              >
                {{ n(min) }}
              </button>
            }
          </div>

          @if (inMatch() && timer.isActiveSession() && timer.settings().enabled && !timer.dailyCapReached()) {
            <div class="flex gap-2 pt-1">
              <button
                type="button"
                (click)="extendTime()"
                class="flex-1 min-h-10 rounded-xl bg-emerald-600 px-3 text-xs font-extrabold text-white"
              >
                {{ '+۵ دقیقه' | t }}
              </button>
            </div>
          }
        </div>

        <!-- End Behavior -->
        <div class="space-y-2 rounded-2xl border border-slate-200 bg-white p-3.5 dark:border-white/10 dark:bg-[#17212b]">
          <div class="text-xs font-bold">{{ 'وقتی زمان تمام می‌شود' | t }}</div>
          <div class="grid gap-1.5">
            @for (opt of endOptions; track opt.id) {
              <button
                type="button"
                (click)="setEndBehavior(opt.id)"
                class="flex items-center justify-between rounded-xl border px-3 py-2.5 text-start text-xs font-semibold"
                [class.border-teal-500]="timer.settings().endBehavior === opt.id"
                [class.bg-teal-500/10]="timer.settings().endBehavior === opt.id"
                [class.border-slate-200]="timer.settings().endBehavior !== opt.id"
                [class.dark:border-white/10]="timer.settings().endBehavior !== opt.id"
              >
                <span>{{ opt.label | t }}</span>
                @if (timer.settings().endBehavior === opt.id) {
                  <app-dooz-icon name="check" class="!h-4 !w-4 text-teal-600 dark:text-teal-300" />
                }
              </button>
            }
          </div>
        </div>

        <!-- Background, Sound/Haptic & Eye Care -->
        <div class="space-y-2.5 rounded-2xl border border-slate-200 bg-white p-3.5 text-xs dark:border-white/10 dark:bg-[#17212b]">
          <div class="flex items-center justify-between gap-2">
            <span class="font-semibold">{{ 'در تماس یا رفتن به پس‌زمینه' | t }}</span>
            <div class="flex gap-1 rounded-xl bg-slate-100 p-1 dark:bg-black/30">
              <button
                type="button"
                (click)="setBackgroundBehavior('PAUSE')"
                class="rounded-lg px-2.5 py-1 text-[11px] font-bold"
                [class.bg-white]="timer.settings().backgroundBehavior === 'PAUSE'"
                [class.dark:bg-slate-700]="timer.settings().backgroundBehavior === 'PAUSE'"
              >
                {{ 'توقف تایمر' | t }}
              </button>
              <button
                type="button"
                (click)="setBackgroundBehavior('CONTINUE')"
                class="rounded-lg px-2.5 py-1 text-[11px] font-bold"
                [class.bg-white]="timer.settings().backgroundBehavior === 'CONTINUE'"
                [class.dark:bg-slate-700]="timer.settings().backgroundBehavior === 'CONTINUE'"
              >
                {{ 'ادامه + اعلان' | t }}
              </button>
            </div>
          </div>
          <div class="flex items-center justify-between gap-2">
            <span class="font-semibold">{{ 'لرزش و صدای ملایم هشدار' | t }}</span>
            <button type="button" (click)="timer.updateSettings({ hapticAndSound: !timer.settings().hapticAndSound })" class="rounded-full px-3 py-1 font-bold" [class.bg-teal-600]="timer.settings().hapticAndSound" [class.text-white]="timer.settings().hapticAndSound" [class.bg-slate-200]="!timer.settings().hapticAndSound" [class.dark:bg-white/10]="!timer.settings().hapticAndSound">
              {{ timer.settings().hapticAndSound ? ('روشن' | t) : ('خاموش' | t) }}
            </button>
          </div>
          <div class="flex items-center justify-between gap-2">
            <span class="font-semibold">{{ 'یادآوری سلامت چشم (بعد از ۳۰ دقیقه)' | t }}</span>
            <button type="button" (click)="timer.updateSettings({ eyeCareReminder: !timer.settings().eyeCareReminder })" class="rounded-full px-3 py-1 font-bold" [class.bg-teal-600]="timer.settings().eyeCareReminder" [class.text-white]="timer.settings().eyeCareReminder" [class.bg-slate-200]="!timer.settings().eyeCareReminder" [class.dark:bg-white/10]="!timer.settings().eyeCareReminder">
              {{ timer.settings().eyeCareReminder ? ('روشن' | t) : ('خاموش' | t) }}
            </button>
          </div>
        </div>

        <!-- Weekly Usage Chart + Daily Cap + Disciplined Progress -->
        <div class="space-y-3 rounded-2xl border border-slate-200 bg-white p-3.5 dark:border-white/10 dark:bg-[#17212b]">
          <div class="flex items-center justify-between text-xs">
            <strong class="font-extrabold">{{ 'این هفته چقدر بازی کردی' | t }}</strong>
            <span class="font-bold text-teal-600 tabular-nums dark:text-teal-300">
              {{ 'منضبط: {0}/{1}' | t: [n(Math.min(config.disciplinedTargetCount, timer.disciplinedCount())), n(config.disciplinedTargetCount)] }}
            </span>
          </div>
          <div class="grid h-24 grid-cols-7 items-end gap-1.5 pt-2">
            @for (day of timer.weeklySeries(); track day.date) {
              <div class="flex h-full flex-col items-center justify-end gap-1">
                <span class="text-[10px] text-slate-500 tabular-nums">{{ n(day.minutes) }}</span>
                <div class="w-full max-w-[22px] rounded-t-md bg-teal-500/80 transition-all" [style.height.%]="Math.max(8, Math.min(100, Math.round((day.minutes / maxWeeklyMinutes()) * 100)))"></div>
                <span class="text-[9px] text-slate-400 tabular-nums">{{ day.date.slice(8) }}</span>
              </div>
            }
          </div>

          <div class="flex items-center justify-between gap-2 border-t border-slate-200 pt-2.5 text-xs dark:border-white/10">
            <span class="font-semibold">{{ 'سقف روزانه ({0} از {1} د)' | t: [n(timer.todayUsedMinutes()), n(timer.settings().dailyCapMinutes)] }}</span>
            <button type="button" (click)="toggleDailyCap()" class="rounded-full px-3 py-1 font-bold" [class.bg-amber-500]="timer.settings().dailyCapEnabled" [class.text-slate-950]="timer.settings().dailyCapEnabled" [class.bg-slate-200]="!timer.settings().dailyCapEnabled" [class.dark:bg-white/10]="!timer.settings().dailyCapEnabled">
              {{ timer.settings().dailyCapEnabled ? ('فعال' | t) : ('غیرفعال' | t) }}
            </button>
          </div>
          @if (timer.settings().dailyCapEnabled) {
            <input
              type="range"
              min="15"
              max="240"
              step="15"
              [value]="timer.settings().dailyCapMinutes"
              (input)="onCapSliderInput($event)"
              [attr.aria-label]="'سقف روزانه دقیقه' | t"
              class="w-full accent-amber-500"
            />
          }
        </div>

      </div>
    </section>
  `,
})
export class PlayTimerModal {
  readonly timer = inject(PlayTimerService);
  readonly n = inject(I18n).digits;
  readonly config = PLAY_TIMER_CONFIG;
  readonly Math = Math;

  readonly inMatch = input<boolean>(false);
  readonly closed = output<void>();

  readonly pinControl = new FormControl<string>('', { nonNullable: true });
  readonly feedback = signal<string | null>(null);

  readonly endOptions: readonly { id: TimerEndBehavior; label: string }[] = [
    { id: 'FINISH_CURRENT_ROUND', label: 'تمام‌کردن دست فعلی (پیشنهادی)' },
    { id: 'SAVE_AND_PAUSE', label: 'توقف فوری و ذخیره برای ادامهٔ بعدی' },
    { id: 'REMINDER_ONLY', label: 'فقط یادآوری ملایم بدون قطع بازی' },
  ];

  readonly maxWeeklyMinutes = computed(() =>
    Math.max(15, ...this.timer.weeklySeries().map((d) => d.minutes)),
  );

  toggleEnabled(): void {
    const ok = this.timer.updateSettings({ enabled: !this.timer.settings().enabled }, this.pinControl.value);
    if (!ok) {
      this.feedback.set('برای تغییر وضعیت تایمر، ابتدا رمز والدین را درست وارد کن.');
      return;
    }
    this.feedback.set(this.timer.settings().enabled ? 'زمان بازی فعال شد.' : 'زمان بازی غیرفعال شد.');
  }

  applyDuration(minutes: number): boolean {
    const ok = this.timer.updateSettings({ enabled: true, durationMinutes: minutes }, this.pinControl.value);
    this.feedback.set(ok ? 'زمان جدید بدون ریست بازی اعمال شد.' : 'برای تغییر زمان، رمز والدین لازم است.');
    return ok;
  }

  onSliderInput(event: Event): void {
    const slider = event.target as HTMLInputElement;
    if (!this.applyDuration(Number(slider.value))) slider.value = String(this.timer.settings().durationMinutes);
  }

  extendTime(): void {
    const ok = this.timer.extendMinutes(5, this.pinControl.value);
    this.feedback.set(ok ? '+۵ دقیقه به جلسه اضافه شد.' : 'برای تمدید، رمز والدین را وارد کن.');
  }

  setEndBehavior(endBehavior: TimerEndBehavior): void {
    const ok = this.timer.updateSettings({ endBehavior }, this.pinControl.value);
    this.feedback.set(ok ? null : 'برای تغییر زمان، رمز والدین لازم است.');
  }

  setBackgroundBehavior(backgroundBehavior: TimerBackgroundBehavior): void {
    const ok = this.timer.updateSettings({ backgroundBehavior }, this.pinControl.value);
    this.feedback.set(ok ? null : 'برای تغییر زمان، رمز والدین لازم است.');
  }

  toggleDailyCap(): void {
    const ok = this.timer.updateSettings({ dailyCapEnabled: !this.timer.settings().dailyCapEnabled }, this.pinControl.value);
    this.feedback.set(ok ? null : 'برای تغییر سقف روزانه، رمز والدین را وارد کن.');
  }

  onCapSliderInput(event: Event): void {
    const slider = event.target as HTMLInputElement;
    const ok = this.timer.updateSettings({ dailyCapMinutes: Number(slider.value) }, this.pinControl.value);
    if (!ok) slider.value = String(this.timer.settings().dailyCapMinutes);
    this.feedback.set(ok ? null : 'برای تغییر سقف روزانه، رمز والدین را وارد کن.');
  }

  saveNewPin(): void {
    if (this.timer.setParentPin(this.pinControl.value)) {
      this.pinControl.reset();
      this.feedback.set('رمز والدین با موفقیت ثبت شد.');
    } else {
      this.feedback.set('رمز باید حداقل ۴ کاراکتر باشد.');
    }
  }

  removePin(): void {
    if (this.timer.clearParentPin(this.pinControl.value)) {
      this.pinControl.reset();
      this.feedback.set('رمز والدین حذف شد.');
    } else {
      this.feedback.set('رمز فعلی نادرست است.');
    }
  }
}
