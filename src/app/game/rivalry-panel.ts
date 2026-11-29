import { TranslatePipe } from '../i18n';
import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { RoomSnapshotDto } from './online.types';
import { DoozIcon } from '../ui/dooz-icon';

@Component({
  selector: 'app-rivalry-panel',
  imports: [TranslatePipe, DoozIcon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (room(); as r) {
      <section class="rivalry-card" [attr.aria-label]="'رقابت دوستانه' | t">
        @if (r.series?.targetWins === 3) {
          <div class="series-banner">
            <span class="series-ico"><app-dooz-icon name="trophy" /></span>
            <div>
              <strong>{{ r.series?.winner ? ('قهرمان رقابت: {0}' | t: [r.players[r.series!.winner!]!.name]) : ('رقابت تا سه برد' | t) }}</strong>
              <p class="score-line tabular-nums">{{ r.players.X?.name }} <b>{{ r.scores.X }}</b> — <b>{{ r.scores.O }}</b> {{ r.players.O?.name || ('منتظر دوستت' | t) }}</p>
            </div>
          </div>
          <small>{{ 'مساوی جزو سه برد حساب نمی‌شود.' | t }}</small>
        }
        @if (r.rivalry; as h) {
          <details>
            <summary>
              <span>{{ 'تاریخچهٔ رقابت شما دو نفر' | t }}</span>
              <app-dooz-icon name="chevron" />
            </summary>
            <div class="totals">
              <div><span>{{ r.players.X?.name }}</span><b class="tabular-nums">{{ h.X }}</b></div>
              <div><span>{{ 'مساوی' | t }}</span><b class="tabular-nums">{{ h.draws }}</b></div>
              <div><span>{{ r.players.O?.name }}</span><b class="tabular-nums">{{ h.O }}</b></div>
            </div>
            <p class="series-meta">{{ 'قهرمانی رقابت سه‌بردی: {0} — {1}' | t: [h.seriesX, h.seriesO] }}</p>
            <small>{{ h.persisted ? ('سابقه روی سرور ذخیره شده است.' | t) : ('ذخیرهٔ سرور فعلاً انجام نشده؛ سابقه موقت است.' | t) }}</small>
            <div class="recent">
              @for (result of h.recent; track $index) {
                <span>{{ result.winner ? r.players[result.winner]?.name : ('مساوی' | t) }}</span>
              }
            </div>
            <small>{{ 'هویت مهمان به همین دستگاه وابسته است؛ با پاک کردن داده‌های برنامه قابل بازیابی نیست.' | t }}</small>
          </details>
        }
      </section>
    }
  `,
  styles: `
    :host { display: block; width: 100%; max-width: 440px; }
    .rivalry-card {
      border-radius: 20px; background: var(--surface); box-shadow: var(--shadow);
      padding: 14px 16px; font-size: 12px; display: flex; flex-direction: column; gap: 10px;
    }
    .series-banner { display: flex; align-items: center; gap: 11px; }
    .series-ico {
      width: 38px; height: 38px; border-radius: 12px; flex: none; display: grid; place-items: center;
      background: color-mix(in srgb, var(--gold) 18%, transparent); color: var(--gold);
    }
    .series-ico app-dooz-icon { width: 19px; height: 19px; }
    strong { display: block; color: var(--accent); font-size: 13px; font-weight: 850; }
    .score-line { margin: 3px 0 0; font-size: 12.5px; color: var(--ink); }
    .score-line b { font-weight: 900; font-size: 14px; }
    small { display: block; color: var(--muted); line-height: 1.75; font-size: 10.5px; }
    details { border-top: 1px solid var(--line); padding-top: 6px; }
    summary {
      cursor: pointer; min-height: 42px; display: flex; align-items: center; justify-content: space-between;
      font-weight: 800; color: var(--ink); list-style: none;
    }
    summary::-webkit-details-marker { display: none; }
    summary app-dooz-icon { color: var(--accent); transition: transform .2s; }
    details[open] > summary app-dooz-icon { transform: rotate(180deg); }
    .totals { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 8px; margin-block: 10px; }
    .totals > div {
      padding: 10px 6px; border-radius: 14px; background: var(--canvas); text-align: center;
    }
    .totals span { display: block; font-size: 11px; color: var(--muted); font-weight: 650; }
    .totals b { display: block; font-size: 22px; font-weight: 900; color: var(--ink); margin-top: 2px; }
    .series-meta { margin: 6px 0; font-weight: 700; color: var(--ink); }
    .recent { display: flex; flex-wrap: wrap; gap: 6px; margin-block: 10px; }
    .recent span { padding: 4px 10px; background: var(--soft); color: var(--accent); border-radius: 999px; font-size: 10.5px; font-weight: 750; }
  `,
})
export class RivalryPanel {
  readonly room = input<RoomSnapshotDto | null>(null);
}
