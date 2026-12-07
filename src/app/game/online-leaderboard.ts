import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { I18n, TranslatePipe } from '../i18n';
import { OnlineClient } from './online-client';
import { PlayerAvatarComponent } from './player-avatar';

@Component({
  selector: 'app-online-leaderboard',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [TranslatePipe, PlayerAvatarComponent],
  template: `
    <div class="grid gap-3 p-4 pt-1">
      <!-- Two Leaderboard Tabs: Top Points / Most Wins -->
      <div class="grid grid-cols-2 gap-1.5 rounded-xl bg-amber-950/10 p-1 dark:bg-white/10" role="tablist">
        <button
          type="button"
          role="tab"
          [attr.aria-selected]="tab() === 'points'"
          (click)="tab.set('points')"
          [class]="tab() === 'points'
            ? 'min-h-10 rounded-lg bg-amber-500 text-xs font-extrabold text-amber-950 shadow-xs'
            : 'min-h-10 rounded-lg text-xs font-bold text-slate-600 dark:text-slate-300'"
        >
          {{ 'برترین مبارزان (امتیاز)' | t }}
        </button>
        <button
          type="button"
          role="tab"
          [attr.aria-selected]="tab() === 'wins'"
          (click)="tab.set('wins')"
          [class]="tab() === 'wins'
            ? 'min-h-10 rounded-lg bg-amber-500 text-xs font-extrabold text-amber-950 shadow-xs'
            : 'min-h-10 rounded-lg text-xs font-bold text-slate-600 dark:text-slate-300'"
        >
          {{ 'بیشترین برد' | t }}
        </button>
      </div>

      @if (online.leaderboardLoading() && !online.leaderboard()) {
        <p class="py-8 text-center text-xs font-semibold text-slate-500 dark:text-slate-400">
          {{ 'در حال دریافت جدول رتبه‌بندی…' | t }}
        </p>
      } @else if (online.leaderboardError(); as err) {
        <div class="grid justify-items-center gap-2 py-6 text-center">
          <p class="text-xs font-bold text-rose-600 dark:text-rose-300">{{ err | t }}</p>
          <button type="button" class="rounded-xl bg-teal-600 px-3.5 py-2 text-xs font-bold text-white" (click)="online.loadLeaderboard()">
            {{ 'تلاش دوباره' | t }}
          </button>
        </div>
      } @else {
        <!-- Table Header -->
        <div class="grid grid-cols-[44px_1fr_72px] items-center rounded-xl bg-amber-800/85 px-2.5 py-1.5 text-[11px] font-extrabold text-amber-50">
          <span class="text-center">{{ 'رتبه' | t }}</span>
          <span>{{ 'نام' | t }}</span>
          <span class="text-end">{{ tab() === 'points' ? ('امتیاز' | t) : ('برد' | t) }}</span>
        </div>

        @if (rows().length) {
          <ol class="m-0 grid max-h-[48vh] list-none gap-1.5 overflow-y-auto p-0">
            @for (row of rows(); track row.rank + '-' + row.username) {
              <li
                class="grid grid-cols-[44px_1fr_72px] items-center rounded-xl border px-2.5 py-2"
                [class]="row.rank <= 3
                  ? 'border-amber-500/35 bg-amber-500/10 dark:bg-amber-400/10'
                  : 'border-slate-200/80 bg-slate-50/70 dark:border-white/10 dark:bg-white/[0.04]'"
              >
                <span class="flex items-center justify-center">
                  <span
                    class="inline-flex h-7 w-7 items-center justify-center rounded-full text-xs font-black tabular-nums"
                    [class]="row.rank === 1
                      ? 'bg-amber-400 text-amber-950'
                      : row.rank === 2
                        ? 'bg-slate-300 text-slate-900'
                        : row.rank === 3
                          ? 'bg-amber-700/80 text-amber-50'
                          : 'bg-slate-200/80 text-slate-700 dark:bg-white/10 dark:text-slate-300'"
                  >
                    {{ n(row.rank) }}
                  </span>
                </span>
                <div class="flex min-w-0 items-center gap-2">
                  <app-player-avatar [avatar]="row.avatar" [label]="row.username" class="!h-8 !w-8" />
                  <div class="min-w-0">
                    <strong class="block truncate text-xs font-extrabold text-slate-900 dark:text-white">{{ row.username }}</strong>
                    <span class="block text-[10px] font-bold text-emerald-700 dark:text-emerald-300">
                      {{ row.rankTitle | t }}
                    </span>
                  </div>
                </div>
                <div class="text-end tabular-nums">
                  <strong class="block text-sm font-black text-slate-900 dark:text-white">
                    {{ n(tab() === 'points' ? row.points : row.wins) }}
                  </strong>
                  <span class="block text-[10px] text-slate-500 dark:text-slate-400">
                    {{ tab() === 'points' ? ('{0} برد' | t: [n(row.wins)]) : ('{0} امتیاز' | t: [n(row.points)]) }}
                  </span>
                </div>
              </li>
            }
          </ol>
        } @else {
          <p class="py-8 text-center text-xs text-slate-500 dark:text-slate-400">
            {{ 'هنوز مسابقه‌ای در جدول ثبت نشده است. اولین نفر باش!' | t }}
          </p>
        }

        @if (me(); as self) {
          <div class="grid grid-cols-[44px_1fr_72px] items-center rounded-xl border-2 border-teal-500/45 bg-teal-500/12 px-2.5 py-2 dark:bg-teal-400/15">
            <span class="text-center text-xs font-black tabular-nums text-teal-800 dark:text-teal-200">
              {{ n(tab() === 'points' ? self.rankByPoints : self.rankByWins) }}
            </span>
            <div class="flex min-w-0 items-center gap-2">
              <app-player-avatar [avatar]="self.avatar" [label]="self.username" class="!h-8 !w-8" />
              <div class="min-w-0">
                <strong class="block truncate text-xs font-extrabold text-slate-900 dark:text-white">
                  {{ self.username }} <span class="text-[10px] text-teal-700 dark:text-teal-300">({{ 'شما' | t }})</span>
                </strong>
                <span class="block text-[10px] font-bold text-emerald-700 dark:text-emerald-300">{{ self.rankTitle | t }}</span>
              </div>
            </div>
            <strong class="text-end text-sm font-black tabular-nums text-teal-900 dark:text-teal-100">
              {{ n(tab() === 'points' ? self.points : self.wins) }}
            </strong>
          </div>
        }
      }
    </div>
  `,
})
export class OnlineLeaderboard {
  protected readonly online = inject(OnlineClient);
  protected readonly n = inject(I18n).digits;
  protected readonly tab = signal<'points' | 'wins'>('points');
  protected readonly rows = computed(() => {
    const data = this.online.leaderboard();
    if (!data) return [];
    return this.tab() === 'points' ? data.byPoints : data.byWins;
  });
  protected readonly me = computed(() => this.online.leaderboard()?.me ?? null);
}
