import { I18n, TranslatePipe } from '../i18n';
import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { DoozIcon } from '../ui/dooz-icon';
import { CoinService } from './coin.service';
import { PlayerStats } from './player-stats';
import { PlayerProfile } from './player-profile';
import { PlayerAvatarComponent } from './player-avatar';

@Component({
  selector: 'app-player-dashboard',
  imports: [TranslatePipe, DoozIcon, PlayerAvatarComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="dash" [attr.aria-label]="'کارنامهٔ شخصی بازیکن' | t">
      <!-- Identity & Balance Hero -->
      <div class="coin-card">
        <div class="identity">
          <div class="avatar-ring">
            <app-player-avatar [avatar]="profile.avatar()" [label]="'آواتار شما' | t" />
          </div>
          <div class="identity-copy">
            <span>{{ 'کارنامهٔ شخصی' | t }}</span>
            <h2>{{ profile.name() || ('بازیکن دوز' | t) }}</h2>
          </div>
          <span class="personal-badge">{{ 'روی این دستگاه' | t }}</span>
        </div>

        <div class="balance-row">
          <div>
            <div class="coin-label"><app-dooz-icon name="coin" />{{ 'موجودی سکه' | t }}</div>
            <strong class="coin-amount tabular-nums">{{ n(coins.balance()) }}</strong>
          </div>
          <span class="coin-rule">{{ 'پاداش اولین برد ربات‌ها و ستاره‌ها' | t }}</span>
        </div>
      </div>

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
  styles: `
    :host { display: block; margin-bottom: 18px; }
    .dash { display: flex; flex-direction: column; gap: 12px; }

    .coin-card {
      position: relative; overflow: hidden;
      padding: 15px 16px; border-radius: 20px;
      background: linear-gradient(135deg, #0f2540 0%, #1d5ba8 55%, #5b6cf0 125%);
      color: #f8fafc;
      box-shadow: 0 14px 30px rgba(26, 134, 216, .28);
      display: flex; flex-direction: column; gap: 18px;
    }
    .coin-card::after {
      content: ''; position: absolute; inset-block-start: -45px; inset-inline-end: -35px;
      width: 170px; height: 170px; border-radius: 50%;
      background: radial-gradient(circle, rgba(255, 224, 138, .26), transparent 68%);
      pointer-events: none;
    }
    .identity { display: flex; align-items: center; gap: 12px; position: relative; z-index: 1; }
    .avatar-ring {
      padding: 2.5px; border-radius: 50%; flex: none;
      background: conic-gradient(from 210deg, #f9ce34, #ee2a7b, #6228d7, #2aabee, #f9ce34);
    }
    .identity app-player-avatar {
      display: block; width: 52px; height: 52px; border-radius: 50%; overflow: hidden; border: 2px solid #0f2540;
    }
    .identity-copy { min-width: 0; }
    .identity-copy span { display: block; font-size: 10.5px; color: rgba(226, 232, 240, .82); font-weight: 600; }
    .identity-copy h2 { font-size: 18px; font-weight: 900; margin: 2px 0 0; overflow-wrap: anywhere; color: #fff; }
    .personal-badge {
      margin-inline-start: auto; padding: 5px 10px; border-radius: 999px;
      background: rgba(255, 255, 255, .16); backdrop-filter: blur(6px);
      font-size: 10px; font-weight: 750; color: #fff; white-space: nowrap;
    }
    .balance-row {
      display: flex; flex-wrap: wrap; align-items: flex-end; justify-content: space-between;
      gap: 10px 16px; position: relative; z-index: 1;
      padding-top: 12px; border-top: 1px solid rgba(255, 255, 255, .16);
    }
    .coin-label { display: flex; align-items: center; gap: 6px; font-size: 11.5px; font-weight: 700; color: #ffe08a; }
    .coin-label app-dooz-icon { width: 18px; height: 18px; }
    .coin-amount { display: block; margin-top: 4px; font-size: 34px; line-height: 1; font-weight: 900; letter-spacing: -1.5px; color: #fff; }
    .coin-rule { font-size: 10.5px; color: rgba(241, 245, 249, .82); max-width: 180px; line-height: 1.6; }

    .overview { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; }
    .kpi-card {
      display: flex; align-items: center; gap: 11px;
      padding: 11px 12px; border-radius: 16px; background: var(--surface); box-shadow: var(--shadow);
    }
    .kpi-ico {
      width: 40px; height: 40px; flex: none; display: flex; align-items: center; justify-content: center; border-radius: 13px;
    }
    .kpi-ico app-dooz-icon { width: 20px; height: 20px; }
    .kpi-blue { color: #1b8fd6; background: rgba(27, 143, 214, .14); }
    .kpi-green { color: #1fa971; background: rgba(31, 169, 113, .15); }
    .kpi-card > div { min-width: 0; }
    .kpi-card > div > span { display: block; font-size: 11px; color: var(--muted); font-weight: 650; }
    .kpi-card > div > strong { display: block; font-size: 24px; line-height: 1.15; font-weight: 900; color: var(--ink); margin-top: 2px; }
    .kpi-card > div > strong small { font-size: 14px; font-weight: 800; }

    .surface-card {
      padding: 15px 16px; border-radius: 20px; background: var(--surface); box-shadow: var(--shadow);
    }
    .result-counts { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 8px; }
    .res-pill {
      display: flex; align-items: center; justify-content: center; gap: 6px;
      padding: 9px 6px; border-radius: 13px; background: var(--canvas); font-size: 11.5px; font-weight: 700;
    }
    .res-pill b { font-size: 16px; font-weight: 900; color: var(--ink); }
    .res-pill span:last-child { color: var(--muted); }
    .dot { width: 8px; height: 8px; border-radius: 50%; flex: none; }
    .win { background: #1fa971; }
    .draw { background: #f5b94c; }
    .loss { background: #e5484d; }
    .result-bar { display: flex; height: 7px; gap: 3px; border-radius: 999px; overflow: hidden; margin-top: 12px; }
    .result-bar span { flex-basis: 0; min-width: 0; border-radius: 999px; }

    .streaks { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; }
    .streak-card {
      display: flex; gap: 11px; align-items: center;
      border-radius: 20px; padding: 14px; background: var(--surface); box-shadow: var(--shadow);
    }
    .streak-ico {
      width: 40px; height: 40px; flex: none; display: flex; align-items: center; justify-content: center; border-radius: 13px;
    }
    .streak-ico app-dooz-icon { width: 20px; height: 20px; }
    .s-flame { color: #f07a1f; background: rgba(240, 122, 31, .16); }
    .s-trophy { color: #d98a12; background: rgba(245, 185, 76, .2); }
    .streak-card > span:last-child { font-size: 11px; color: var(--muted); font-weight: 650; }
    .streak-card strong { display: block; font-size: 23px; font-weight: 900; color: var(--ink); margin-top: 2px; line-height: 1.1; }

    .section-title { display: flex; align-items: center; justify-content: space-between; gap: 10px; }
    .section-title h3 { font-size: 13.5px; font-weight: 850; margin: 0; color: var(--ink); }
    .section-title > span, .recent-note { font-size: 10.5px; color: var(--muted); }
    .form-strip { display: flex; flex-wrap: wrap; gap: 7px; margin: 13px 0 0; padding: 0; list-style: none; }
    .form-strip li {
      display: grid; place-items: center; width: 32px; height: 32px; border-radius: 10px;
      color: #fff; font-size: 12px; font-weight: 800; box-shadow: 0 3px 8px rgba(0, 0, 0, .12);
    }
    .recent-note { margin: 10px 0 0; }
    .empty { font-size: 12px; line-height: 1.9; color: var(--muted); margin: 10px 0 0; }

    .storage-issue {
      padding: 14px; border-radius: 16px;
      background: color-mix(in srgb, var(--gold) 14%, var(--surface));
      border: 1px solid color-mix(in srgb, var(--gold) 35%, transparent);
      font-size: 12px; line-height: 1.9; color: var(--ink);
    }
    .storage-issue button { display: block; min-height: 40px; color: var(--accent); font-weight: 800; text-decoration: underline; }
    .save-state { font-size: 11px; color: var(--muted); text-align: center; margin: 4px 0 0; }

    @media (max-width: 360px) {
      .coin-card { padding: 16px; }
      .coin-amount { font-size: 34px; }
      .kpi-card, .streak-card { padding: 12px; gap: 8px; }
      .personal-badge { font-size: 9px; padding: 4px 8px; }
    }
  `,
})
export class PlayerDashboard {
  readonly i18n = inject(I18n);
  readonly stats = inject(PlayerStats);
  readonly coins = inject(CoinService);
  readonly profile = inject(PlayerProfile);
  readonly n = this.i18n.digits;
  outcomeLabel(outcome: string): string {
    return outcome === 'WIN' ? this.i18n.text('برد') : outcome === 'LOSS' ? this.i18n.text('شکست') : this.i18n.text('مساوی');
  }
}
