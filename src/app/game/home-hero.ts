import { ChangeDetectionStrategy, Component, booleanAttribute, input, output } from '@angular/core';
import { TranslatePipe } from '../i18n';
import { DoozIcon } from '../ui/dooz-icon';

@Component({
  selector: 'app-home-hero',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [TranslatePipe, DoozIcon],
  host: { '[class.home-extras]': 'extras()' },
  template: `
    @if (extras()) {
      <button type="button" class="home-daily-action" (click)="daily.emit()">
        <span class="home-daily-icon"><app-dooz-icon name="puzzle" /></span>
        <strong>{{ 'معمای امروز' | t }}</strong>
        <app-dooz-icon class="leading-arrow" name="arrow" />
      </button>
      <ng-content />
      <section class="home-library">
        <span class="home-library-art" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></span>
        <button type="button" (click)="guide.emit()">
          <app-dooz-icon name="help" /><span>{{ 'راهنمای بازی' | t }}</span>
        </button>
        <button type="button" (click)="history.emit()">
          <app-dooz-icon name="arch" /><span>{{ 'تاریخچهٔ دوز' | t }}</span>
        </button>
      </section>
    } @else {
    <img src="/assets/dooz-table.jpg" width="1200" height="800" alt="" fetchpriority="high" />
    <div>
      <h1>{{ 'دوز سه‌بعدی' | t }}</h1>
      <p>{{ 'دوز ۳، ۹ و ۱۲تایی' | t }}</p>
    </div>
    }
  `,
  styles: `
    :host {
      position: relative; isolation: isolate; display: flex; align-items: flex-end;
      min-height: inherit; height: 100%; color: #fff3da;
    }
    img, :host::after { position: absolute; inset: 0; width: 100%; height: 100%; }
    img { z-index: -2; object-fit: cover; object-position: 90% 40%; }
    :host::after {
      content: ''; z-index: -1;
      background: linear-gradient(0deg, #04180f 1%, rgb(4 24 15 / .87) 16%, rgb(4 24 15 / .15) 52%, transparent 76%);
    }
    div { padding: clamp(18px, 5vw, 30px); text-shadow: 0 2px 12px rgb(0 0 0 / .7); }
    div::before {
      content: ''; display: block; width: 30px; height: 2px; margin-block-end: 8px;
      border-radius: 4px; background: #efb969;
    }
    h1 { margin: 0; font-size: clamp(1.9rem, 7.7vw, 3.35rem); font-weight: 900; line-height: 1.2; }
    p { margin: 6px 0 0; color: #f0d7af; font-size: clamp(.78rem, 2.8vw, 1rem); font-weight: 700; }
    :host(.home-extras) { display: grid; gap: 12px; min-height: 0; height: auto; width: 100%; color: var(--ink); }
    :host(.home-extras)::after { content: none; }
    .home-daily-action {
      min-height: 82px; gap: 12px; padding: 12px 14px; border-radius: 20px;
      border-color: #347b70;
      background: radial-gradient(ellipse at 12% 0%, #367367, transparent 80%), #143e37;
      color: #f0fbf7;
    }
    .home-daily-action strong { font-size: 1.05rem; font-weight: 900; }
    .home-daily-action > app-dooz-icon { color: #b6e5d6; }
    .home-daily-icon {
      width: 43px; height: 43px; border-radius: 14px;
      background: #275b51; color: #dcf8ef;
    }
    .home-library {
      position: relative; isolation: isolate; overflow: hidden; display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px; padding: 46px 10px 10px;
      border: 1px solid color-mix(in srgb, #498d7d 32%, var(--line)); border-radius: 20px;
      background: radial-gradient(ellipse at 50% 0%, color-mix(in srgb, #498d7d 20%, transparent), transparent 80%), var(--surface);
      box-shadow: var(--shadow);
    }
    .home-library-art {
      position: absolute; z-index: -1; display: grid; grid-template-columns: repeat(3, 21px);
      grid-template-rows: repeat(3, 21px); place-items: center; inset-block-start: -14px;
      inset-inline-start: calc(50% - 32px); transform: rotate(-15deg);
      color: #498d7d; border: 1px solid color-mix(in srgb, currentColor 50%, transparent);
      border-radius: 10px; background: color-mix(in srgb, currentColor 9%, var(--surface));
    }
    .home-library-art i { width: 9px; height: 9px; border: 2px solid currentColor; border-radius: 50%; }
    .home-library-art i:nth-child(even) { border-radius: 2px; transform: rotate(45deg); }
    .home-library button {
      display: flex; align-items: center; justify-content: center; flex-wrap: wrap; gap: 5px;
      min-height: 44px; padding: 6px; border: 1px solid var(--line); border-radius: 12px;
      background: var(--surface); color: var(--ink); font-size: .75rem; font-weight: 800;
    }
    .home-library button:hover { border-color: #498d7d; }
    .home-library button:focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; }
    .home-library app-dooz-icon { color: #498d7d; font-size: 15px; }
    @media (orientation: landscape) and (max-height: 540px) and (max-width: 899px) { h1 { font-size: 1.9rem; } }
  `,
})
export class HomeHero {
  readonly extras = input(false, { transform: booleanAttribute });
  readonly daily = output<void>();
  readonly guide = output<void>();
  readonly history = output<void>();
}
