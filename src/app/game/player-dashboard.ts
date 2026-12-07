import { I18n, TranslatePipe } from '../i18n';
import { ChangeDetectionStrategy, Component, inject, output } from '@angular/core';
import { DoozIcon } from '../ui/dooz-icon';
import { CoinService } from './coin.service';
import { CoinHistory } from './coin-history';
import { PlayerStats } from './player-stats';
import { PlayerProfile } from './player-profile';
import { PlayerAvatarComponent } from './player-avatar';

@Component({
  selector: 'app-player-dashboard',
  imports: [TranslatePipe, DoozIcon, PlayerAvatarComponent, CoinHistory],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="dash" [attr.aria-label]="'کارنامهٔ شخصی بازیکن' | t">
      <!-- Identity & Balance Hero -->
      <div class="coin-card">
        <div class="identity">
          <div class="avatar-ring">
            <app-player-avatar [avatar]="profile.avatar()" [customPhoto]="profile.customPhoto()" [label]="'آواتار شما' | t" />
          </div>
          <div class="identity-copy">
            <span>{{ 'کارنامهٔ شخصی' | t }}</span>
            <h2>{{ profile.name() || ('بازیکن دوز' | t) }}</h2>
          </div>
          <span class="personal-badge">{{ 'روی این دستگاه' | t }}</span>
        </div>

        <button type="button" class="balance-row w-full text-start" aria-haspopup="dialog" (click)="coinHistoryRequested.emit()">
          <span>
            <span class="coin-label"><app-dooz-icon name="coin" />{{ 'موجودی سکه' | t }}</span>
            <strong class="coin-amount tabular-nums">{{ n(coins.balance()) }}</strong>
          </span>
          <span class="coin-rule inline-flex min-h-10 items-center gap-1.5 rounded-xl border border-white/35 px-2.5">
            <app-dooz-icon name="history" />{{ 'همهٔ تراکنش‌ها' | t }}
          </span>
        </button>
      </div>

      <section class="rounded-2xl border border-[var(--line)] bg-[var(--surface)] shadow-[var(--shadow)]"
        aria-labelledby="profile-coin-earnings">
        <h2 id="profile-coin-earnings" class="flex items-center gap-2 px-4 pt-3 pb-2 text-sm font-extrabold">
          <app-dooz-icon name="coin" class="text-[var(--gold)]" />
          {{ 'تاریخچهٔ دریافت سکه‌ها' | t }}
        </h2>
        <app-coin-history [earningsOnly]="true" />
      </section>

      <!-- KPI Overview Cards -->
      <div class="overview">
        <div class="kpi-card">
          <span class="kpi-ico kpi-blue"><app-dooz-icon name="gamepad" /></span>
          <div>
            <span>{{ 'مسابقهٔ ثبت‌شده' | t }}</span>
            <strong class="tabular-nums">{{ n(stats.totalGames()) }}</strong>
          </div>
        </div>
        <div class="kpi-card">
          <span class="kpi-ico kpi-green"><app-dooz-icon name="trophy" /></span>
          <div>
            <span>{{ 'نرخ پیروزی' | t }}</span>
            <strong class="tabular-nums">{{ n(stats.winRate()) }}<small>{{ '٪' | t }}</small></strong>
          </div>
        </div>
      </div>

      <!-- Win / Draw / Loss Breakdown Card -->
      <div class="surface-card">
        <button
          type="button"
          (click)="leaderboardRequested.emit()"
          class="mb-3 flex min-h-11 w-full items-center justify-between gap-2 rounded-xl border border-amber-500/35 bg-amber-500/12 px-3.5 py-2 text-xs font-extrabold text-amber-900 transition-colors hover:bg-amber-500/20 dark:text-amber-200"
        >
          <span class="flex items-center gap-2"><app-dooz-icon name="trophy" class="text-amber-500" />{{ 'جدول ۲۰ نفر برتر آنلاین' | t }}</span>
          <app-dooz-icon name="arrow" class="back-direction" />
        </button>
        <div class="result-counts">
          <div class="res-pill res-win"><span class="dot win"></span><b class="tabular-nums">{{ n(stats.stats().wins) }}</b><span>{{ 'برد' | t }}</span></div>
          <div class="res-pill res-draw"><span class="dot draw"></span><b class="tabular-nums">{{ n(stats.stats().draws) }}</b><span>{{ 'مساوی' | t }}</span></div>
          <div class="res-pill res-loss"><span class="dot loss"></span><b class="tabular-nums">{{ n(stats.stats().losses) }}</b><span>{{ 'باخت' | t }}</span></div>
        </div>
        @if (stats.totalGames()) {
          <div class="result-bar" aria-hidden="true">
            <span class="win" [style.flex-grow]="stats.stats().wins"></span>
            <span class="draw" [style.flex-grow]="stats.stats().draws"></span>
            <span class="loss" [style.flex-grow]="stats.stats().losses"></span>
          </div>
        }
      </div>

      <!-- Streaks -->
      <div class="streaks">
        <div class="streak-card">
          <span class="streak-ico s-flame"><app-dooz-icon name="flame" /></span>
          <span>{{ 'برد پیاپی فعلی' | t }}<strong class="tabular-nums">{{ n(stats.stats().currentStreak) }}</strong></span>
        </div>
        <div class="streak-card">
          <span class="streak-ico s-trophy"><app-dooz-icon name="trophy" /></span>
          <span>{{ 'بهترین رکورد' | t }}<strong class="tabular-nums">{{ n(stats.stats().bestStreak) }}</strong></span>
        </div>
      </div>

      <!-- Recent Form Strip -->
      <div class="surface-card recent">
        <div class="section-title">
          <h3>{{ 'فرم اخیر تو' | t }}</h3>
          <span>{{ 'تا ۱۲ مسابقهٔ آخر' | t }}</span>
        </div>
        @if (stats.stats().recentResults.length) {
          <ol class="form-strip" [attr.aria-label]="'نتایج اخیر از قدیمی به جدید' | t">
            @for (result of stats.stats().recentResults; track result.id) {
              <li
                [class.win]="result.outcome === 'WIN'"
                [class.loss]="result.outcome === 'LOSS'"
                [class.draw]="result.outcome === 'DRAW'"
                [attr.aria-label]="outcomeLabel(result.outcome)"
              >
                {{ result.outcome === 'WIN' ? ('ب' | t) : result.outcome === 'LOSS' ? ('ش' | t) : ('م' | t) }}
              </li>
            }
          </ol>
          <p class="recent-note">{{ 'ب: برد · ش: شکست · م: مساوی' | t }}</p>
        } @else {
          <p class="empty">{{ stats.totalGames() ? ('نتایج تازه از مسابقهٔ بعدی اینجا ثبت می‌شوند.' | t) : ('اولین مسابقه‌ات رو شروع کن؛ اینجا جای داستان پیشرفت توئه.' | t) }}</p>
        }
      </div>

      @if (stats.storage.issue()) {
        <div class="storage-issue" role="alert">
          {{ stats.storage.issue() === 'load' ? ('اطلاعات ذخیره‌شده خوانده نشد. برای محافظت از آمار، برنامه را دوباره باز کنید.' | t) : ('آمار در این اجرا ثبت شده، اما ذخیرهٔ آن کامل نشده است.' | t) }}
          @if (stats.storage.issue() === 'write') {
            <button type="button" (click)="stats.storage.retry()">{{ 'تلاش دوباره برای ذخیره' | t }}</button>
          }
        </div>
      } @else if (stats.storage.pending()) {
        <p class="save-state" role="status">{{ 'در حال ذخیرهٔ کارنامه…' | t }}</p>
      }
    </section>
  `,
  styles: `:host{display:block}`,
})
export class PlayerDashboard {
  readonly coinHistoryRequested = output<void>();
  readonly leaderboardRequested = output<void>();
  readonly i18n = inject(I18n);
  readonly stats = inject(PlayerStats);
  readonly coins = inject(CoinService);
  readonly profile = inject(PlayerProfile);
  readonly n = this.i18n.digits;
  outcomeLabel(outcome: string): string {
    return outcome === 'WIN' ? this.i18n.text('برد') : outcome === 'LOSS' ? this.i18n.text('شکست') : this.i18n.text('مساوی');
  }
}
