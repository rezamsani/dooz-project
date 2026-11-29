import { ChangeDetectionStrategy, Component, input, output, signal } from '@angular/core';
import { TranslatePipe } from '../i18n';
import { DoozIcon, DoozIconName } from './dooz-icon';

export type AdSlotVariant = 'banner' | 'native' | 'rewarded' | 'compact';

@Component({
  selector: 'app-ad-slot',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [TranslatePipe, DoozIcon],
  template: `
    @if (!dismissed()) {
      <aside
        class="ad-slot"
        [class]="'ad-slot ad-' + variant()"
        [attr.data-ad-slot]="slotId()"
        [attr.data-ad-format]="variant()"
        role="region"
        [attr.aria-label]="(badgeText() | t) + ': ' + (title() | t)"
      >
        <div class="ad-chrome">
          <span class="ad-pill">
            <span class="ad-dot" aria-hidden="true"></span>
            {{ badgeText() | t }}
          </span>
          @if (networkHint()) {
            <span class="ad-network">{{ networkHint() }}</span>
          }
          @if (dismissible() && variant() !== 'rewarded') {
            <button
              type="button"
              class="ad-dismiss"
              (click)="dismiss()"
              [attr.aria-label]="'بستن تبلیغ' | t"
            >
              <app-dooz-icon name="close" />
            </button>
          }
        </div>

        <div class="ad-body">
          <div class="ad-visual" [class.ad-visual-gold]="variant() === 'rewarded'" aria-hidden="true">
            <app-dooz-icon [name]="resolvedIcon()" />
          </div>

          <div class="ad-copy">
            <strong>{{ title() | t }}</strong>
            @if (subtitle()) {
              <p>{{ subtitle() | t }}</p>
            }
          </div>

          <button
            type="button"
            class="ad-cta"
            [disabled]="disabled()"
            (click)="action.emit(slotId())"
          >
            @if (variant() === 'rewarded') {
              <app-dooz-icon name="video" />
            }
            <span>{{ ctaLabel() | t }}</span>
          </button>
        </div>
      </aside>
    }
  `,
  styles: `
    :host {
      display: block;
      width: 100%;
    }

    .ad-slot {
      position: relative;
      overflow: hidden;
      display: flex;
      flex-direction: column;
      gap: 10px;
      padding: 12px 14px;
      border-radius: 20px;
      background: var(--surface, #ffffff);
      border: 1px solid color-mix(in srgb, var(--line, #e2e8ef) 90%, transparent);
      box-shadow: var(--shadow, 0 1px 2px rgba(15, 26, 36, .06), 0 4px 14px rgba(15, 26, 36, .06));
      transition: transform .18s ease, box-shadow .18s ease, border-color .18s ease;
    }

    .ad-slot::before {
      content: '';
      position: absolute;
      inset-block-start: 0;
      inset-inline: 0;
      height: 3px;
      background: linear-gradient(90deg, var(--accent, #1b8fd6), #7c5cfc, #2aabee);
      opacity: .72;
    }

    .ad-slot:hover {
      border-color: color-mix(in srgb, var(--accent, #1b8fd6) 42%, var(--line, #e2e8ef));
    }

    /* Native Sponsored Card */
    .ad-native {
      padding: 14px 16px;
      background:
        radial-gradient(circle at 95% 10%, color-mix(in srgb, var(--accent, #1b8fd6) 11%, transparent), transparent 55%),
        var(--surface, #ffffff);
    }

    /* Standard Horizontal Banner (320x50 / 728x90 responsive) */
    .ad-banner {
      padding: 10px 13px;
      gap: 8px;
      border-radius: 18px;
      background:
        linear-gradient(135deg, color-mix(in srgb, var(--soft, #e8f3fc) 75%, var(--surface, #fff)), var(--surface, #fff));
    }
    .ad-banner::before {
      height: 2px;
      opacity: .55;
    }

    /* Compact Inline Strip */
    .ad-compact {
      padding: 9px 12px;
      gap: 6px;
      border-radius: 16px;
      border-style: dashed;
      background: color-mix(in srgb, var(--soft, #e8f3fc) 55%, var(--surface, #fff));
      box-shadow: none;
    }
    .ad-compact::before {
      display: none;
    }

    /* Rewarded Video Ad Card */
    .ad-rewarded {
      padding: 14px 16px;
      border-color: color-mix(in srgb, var(--gold, #d98a12) 48%, transparent);
      background:
        radial-gradient(circle at 8% 15%, rgba(245, 185, 76, .22), transparent 55%),
        radial-gradient(circle at 92% 90%, rgba(240, 122, 31, .16), transparent 50%),
        var(--surface, #ffffff);
    }
    .ad-rewarded::before {
      background: linear-gradient(90deg, #f5b94c, #f07a1f, #f5b94c);
      opacity: 1;
    }

    .ad-chrome {
      display: flex;
      align-items: center;
      gap: 8px;
      min-height: 20px;
    }

    .ad-pill {
      display: inline-flex;
      align-items: center;
      gap: 5px;
      padding: 2px 8px;
      border-radius: 999px;
      background: color-mix(in srgb, var(--muted, #6b7a8a) 13%, transparent);
      color: var(--muted, #6b7a8a);
      font-size: 10px;
      font-weight: 800;
      letter-spacing: .01em;
    }
    .ad-rewarded .ad-pill {
      background: color-mix(in srgb, var(--gold, #d98a12) 18%, transparent);
      color: var(--gold, #d98a12);
    }

    .ad-dot {
      width: 6px;
      height: 6px;
      border-radius: 50%;
      background: currentColor;
      opacity: .85;
    }

    .ad-network {
      font-size: 10px;
      font-weight: 600;
      color: var(--muted, #6b7a8a);
      opacity: .75;
      direction: ltr;
    }

    .ad-dismiss {
      margin-inline-start: auto;
      width: 26px;
      height: 26px;
      display: grid;
      place-items: center;
      border-radius: 50%;
      color: var(--muted, #6b7a8a);
      background: color-mix(in srgb, var(--muted, #6b7a8a) 10%, transparent);
      transition: background .15s, color .15s;
    }
    .ad-dismiss:hover {
      background: color-mix(in srgb, var(--danger, #e5484d) 14%, transparent);
      color: var(--danger, #e5484d);
    }
    .ad-dismiss app-dooz-icon {
      width: 14px;
      height: 14px;
      font-size: 14px;
    }

    .ad-body {
      display: grid;
      grid-template-columns: 44px minmax(0, 1fr) auto;
      align-items: center;
      gap: 11px;
    }

    .ad-compact .ad-body {
      grid-template-columns: 36px minmax(0, 1fr) auto;
      gap: 9px;
    }

    .ad-visual {
      width: 44px;
      height: 44px;
      display: grid;
      place-items: center;
      border-radius: 14px;
      color: #fff;
      background: linear-gradient(135deg, #2aabee 0%, #5b6cf0 100%);
      box-shadow: 0 6px 14px rgba(42, 171, 238, .28);
    }
    .ad-compact .ad-visual {
      width: 36px;
      height: 36px;
      border-radius: 11px;
    }
    .ad-visual app-dooz-icon {
      width: 21px;
      height: 21px;
      font-size: 21px;
    }
    .ad-compact .ad-visual app-dooz-icon {
      width: 17px;
      height: 17px;
      font-size: 17px;
    }
    .ad-visual-gold {
      background: linear-gradient(135deg, #f7b733 0%, #f07a1f 100%);
      box-shadow: 0 6px 16px rgba(240, 122, 31, .34);
    }

    .ad-copy {
      min-width: 0;
    }
    .ad-copy strong {
      display: block;
      font-size: 13px;
      font-weight: 850;
      line-height: 1.45;
      color: var(--ink, #0f1a24);
    }
    .ad-compact .ad-copy strong {
      font-size: 12px;
    }
    .ad-copy p {
      margin: 2px 0 0;
      font-size: 11px;
      line-height: 1.65;
      color: var(--muted, #6b7a8a);
    }

    .ad-cta {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 6px;
      min-height: 38px;
      padding: 0 14px;
      border-radius: 999px;
      background: var(--soft, #e8f3fc);
      color: var(--accent, #1b8fd6);
      font-size: 11.5px;
      font-weight: 800;
      white-space: nowrap;
      transition: transform .15s, filter .15s, background .15s;
    }
    .ad-cta:hover:not(:disabled) {
      filter: brightness(0.96);
    }
    .ad-cta:active:not(:disabled) {
      transform: scale(.96);
    }
    .ad-cta:disabled {
      opacity: .5;
      cursor: not-allowed;
    }
    .ad-cta app-dooz-icon {
      width: 15px;
      height: 15px;
      font-size: 15px;
    }

    .ad-native .ad-cta {
      background: var(--grad, linear-gradient(135deg, #2aabee 0%, #1a86d8 100%));
      color: #fff;
      box-shadow: 0 6px 14px rgba(42, 171, 238, .3);
    }

    .ad-rewarded .ad-cta {
      background: linear-gradient(135deg, #f5b94c 0%, #f07a1f 100%);
      color: #1c1205;
      box-shadow: 0 6px 14px rgba(240, 122, 31, .3);
    }

    @media (max-width: 420px) {
      .ad-native .ad-body,
      .ad-rewarded .ad-body {
        grid-template-columns: 40px minmax(0, 1fr);
      }
      .ad-native .ad-cta,
      .ad-rewarded .ad-cta {
        grid-column: 1 / -1;
        width: 100%;
        min-height: 40px;
      }
    }
  `,
})
export class AdSlotComponent {
  readonly slotId = input<string>('dooz-slot-default');
  readonly variant = input<AdSlotVariant>('banner');
  readonly badgeText = input<string>('تبلیغات');
  readonly networkHint = input<string>('');
  readonly title = input<string>('جایگاه تبلیغاتی استاندارد');
  readonly subtitle = input<string>('آماده اتصال به شبکه تبلیغات تپسل، ادیوری یا AdSense');
  readonly ctaLabel = input<string>('مشاهده');
  readonly icon = input<DoozIconName | null>(null);
  readonly dismissible = input<boolean>(true);
  readonly disabled = input<boolean>(false);

  readonly action = output<string>();
  readonly dismissed = signal(false);

  resolvedIcon(): DoozIconName {
    const custom = this.icon();
    if (custom) return custom;
    switch (this.variant()) {
      case 'rewarded':
        return 'gift';
      case 'native':
        return 'sparkle';
      default:
        return 'megaphone';
    }
  }

  dismiss(): void {
    this.dismissed.set(true);
  }
}
