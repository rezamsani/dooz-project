import { ChangeDetectionStrategy, Component, computed, inject, output } from '@angular/core';
import { I18n, TranslatePipe } from '../i18n';
import { DoozIcon } from '../ui/dooz-icon';
import { CoinService } from './coin.service';
import { ItemCatalog } from './item-catalog';
import { PLAY_TIMER_CONFIG } from './play-timer.config';
import { PlayTimerService } from './play-timer.service';
import { StoreService } from './store.service';

@Component({
  selector: 'app-play-session-summary',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [TranslatePipe, DoozIcon],
  template: `
    <div class="ux-sheet-backdrop" (click)="exit.emit()" aria-hidden="true"></div>
    <section class="ux-sheet" role="dialog" aria-modal="true" [attr.aria-label]="'خلاصه جلسه بازی' | t">
      <div class="ux-sheet-handle" aria-hidden="true"></div>
      <div class="ux-sheet-head">
        <div class="flex items-center gap-2">
          <app-dooz-icon name="sparkle" class="text-amber-500" />
          <h2>{{ 'خلاصهٔ این جلسهٔ بازی' | t }}</h2>
        </div>
        <button type="button" class="icon-button" (click)="exit.emit()" [attr.aria-label]="'بستن' | t">
          <app-dooz-icon name="close" />
        </button>
      </div>

      <div class="ux-sheet-body space-y-4">
        <p class="rounded-2xl bg-teal-500/10 px-3.5 py-2.5 text-xs font-semibold leading-relaxed text-teal-800 dark:text-teal-200">
          {{ 'عالی بازی کردی! هر وقت آماده بودی می‌توانی ادامه بدهی یا با خیال راحت استراحت کنی.' | t }}
        </p>

        <!-- Session KPI Grid -->
        <div class="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
          <div class="rounded-2xl border border-slate-200 bg-white p-3 dark:border-white/10 dark:bg-[#17212b]">
            <span class="block text-[11px] text-slate-500 dark:text-slate-400">{{ 'مدت بازی' | t }}</span>
            <strong class="mt-1 block text-base font-black tabular-nums">{{ durationLabel() }}</strong>
          </div>
          <div class="rounded-2xl border border-slate-200 bg-white p-3 dark:border-white/10 dark:bg-[#17212b]">
            <span class="block text-[11px] text-slate-500 dark:text-slate-400">{{ 'برد / باخت / مساوی' | t }}</span>
            <strong class="mt-1 block text-base font-black tabular-nums">
              {{ n(stats().wins) }} / {{ n(stats().losses) }} / {{ n(stats().draws) }}
            </strong>
          </div>
          <div class="rounded-2xl border border-slate-200 bg-white p-3 dark:border-white/10 dark:bg-[#17212b]">
            <span class="block text-[11px] text-slate-500 dark:text-slate-400">{{ 'سکهٔ این جلسه' | t }}</span>
            <strong class="mt-1 inline-flex items-center gap-1 text-base font-black text-amber-600 tabular-nums dark:text-amber-300">
              <app-dooz-icon name="coin" class="!h-4 !w-4" />+{{ n(stats().coinsEarned) }}
            </strong>
          </div>
          <div class="rounded-2xl border border-slate-200 bg-white p-3 dark:border-white/10 dark:bg-[#17212b]">
            <span class="block text-[11px] text-slate-500 dark:text-slate-400">{{ 'ستارهٔ ۳تایی' | t }}</span>
            <strong class="mt-1 block text-base font-black text-amber-500 tabular-nums">
              {{ n(stats().threeStarsCount) }} ★
            </strong>
          </div>
          <div class="col-span-2 rounded-2xl border border-slate-200 bg-white p-3 dark:border-white/10 dark:bg-[#17212b] sm:col-span-2">
            <span class="block text-[11px] text-slate-500 dark:text-slate-400">{{ 'دستاورد منضبط' | t }}</span>
            <strong class="mt-1 block text-sm font-extrabold">
              {{ '{0} از {1} جلسهٔ منظم تکمیل شد' | t: [n(Math.min(config.disciplinedTargetCount, timer.disciplinedCount())), n(config.disciplinedTargetCount)] }}
            </strong>
          </div>
        </div>

        <!-- Unlocked / Almost-Unlocked Items -->
        @if (unlockedItems().length) {
          <div class="space-y-1.5 rounded-2xl border border-emerald-500/35 bg-emerald-500/10 p-3 text-xs">
            <strong class="block font-extrabold text-emerald-700 dark:text-emerald-300">{{ 'آیتم‌های تازه‌بازشده در این جلسه' | t }}</strong>
            <div class="flex flex-wrap gap-1.5">
              @for (item of unlockedItems(); track item.id) {
                <span class="rounded-full bg-white/80 px-2.5 py-1 font-bold text-slate-800 dark:bg-black/30 dark:text-slate-100">{{ item.name | t }}</span>
              }
            </div>
          </div>
        }

        @if (nearestTarget(); as target) {
          <div class="flex items-center justify-between gap-2 rounded-2xl border border-amber-500/35 bg-amber-500/10 p-3 text-xs">
            <div>
              <strong class="block font-extrabold text-amber-700 dark:text-amber-300">{{ 'نزدیک به بازشدن' | t }}</strong>
              <span>
                @if (target.remainingCoins <= 0) {
                  {{ 'هم‌اکنون سکهٔ کافی برای «{0}» داری!' | t: [(target.item.name | t)] }}
                } @else {
                  {{ '{0} سکه تا «{1}»' | t: [n(target.remainingCoins), (target.item.name | t)] }}
                }
              </span>
            </div>
            <app-dooz-icon name="coin" class="text-amber-500" />
          </div>
        }

        <!-- Actions -->
        <div class="grid grid-cols-3 gap-2 pt-1">
          <button
            type="button"
            (click)="extend.emit(5)"
            class="min-h-11 rounded-xl bg-teal-600 px-2 text-xs font-extrabold text-white"
          >
            {{ '۵ دقیقهٔ دیگر' | t }}
          </button>
          <button
            type="button"
            (click)="extend.emit(10)"
            class="min-h-11 rounded-xl border border-teal-500/40 bg-teal-500/10 px-2 text-xs font-extrabold text-teal-700 dark:text-teal-300"
          >
            {{ 'تمدید ۱۰ دقیقه' | t }}
          </button>
          <button
            type="button"
            (click)="exit.emit()"
            class="min-h-11 rounded-xl bg-slate-200 px-2 text-xs font-extrabold text-slate-900 dark:bg-white/10 dark:text-white"
          >
            {{ 'خروج' | t }}
          </button>
        </div>
      </div>
    </section>
  `,
})
export class PlaySessionSummary {
  readonly timer = inject(PlayTimerService);
  private readonly store = inject(StoreService);
  private readonly coins = inject(CoinService);
  private readonly catalog = inject(ItemCatalog);
  readonly n = inject(I18n).digits;
  readonly config = PLAY_TIMER_CONFIG;
  readonly Math = Math;

  readonly extend = output<number>();
  readonly exit = output<void>();

  readonly stats = this.timer.sessionStats;

  readonly durationLabel = computed(() => {
    const sec = this.stats().playedSeconds;
    const min = Math.floor(sec / 60);
    const remSec = sec % 60;
    if (min <= 0) return `${this.n(remSec)} ثانیه`;
    return remSec > 0 ? `${this.n(min)} دقیقه و ${this.n(remSec)} ثانیه` : `${this.n(min)} دقیقه`;
  });

  readonly unlockedItems = computed(() =>
    this.stats()
      .unlockedItemIds.map((id) => this.catalog.byId(id))
      .filter((x): x is NonNullable<typeof x> => Boolean(x)),
  );

  readonly nearestTarget = computed(() => {
    const balance = this.coins.balance();
    const candidates = this.catalog.items
      .filter((item) => !this.store.isOwned(item.id) && item.price > 0 && this.store.isConditionMet(item))
      .map((item) => ({ item, remainingCoins: Math.max(0, item.price - balance) }))
      .sort((a, b) => a.remainingCoins - b.remainingCoins);
    return candidates[0] ?? null;
  });
}
