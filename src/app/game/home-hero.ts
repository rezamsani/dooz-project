import { ChangeDetectionStrategy, Component } from '@angular/core';
import { TranslatePipe } from '../i18n';

@Component({
  selector: 'app-home-hero',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [TranslatePipe],
  template: `
    <img src="/assets/dooz-table.jpg" width="1200" height="800" alt="" fetchpriority="high" />
    <div>
      <h1>{{ 'دوز سه‌بعدی' | t }}</h1>
      <p>{{ 'دوز ۳، ۹ و ۱۲تایی' | t }}</p>
    </div>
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
    @media (orientation: landscape) and (max-height: 540px) and (max-width: 899px) { h1 { font-size: 1.9rem; } }
  `,
})
export class HomeHero {}
