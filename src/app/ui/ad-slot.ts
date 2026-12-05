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
            @if (ctaIcon(); as cIcon) {
              <app-dooz-icon [name]="cIcon" />
            } @else if (variant() === 'rewarded') {
              <app-dooz-icon name="video" />
            }
            <span>{{ ctaLabel() | t }}</span>
          </button>
        </div>
      </aside>
    }
  `,
  styles: `:host{display:block}`,
})
export class AdSlotComponent {
  readonly slotId = input<string>('dooz-slot-default');
  readonly variant = input<AdSlotVariant>('banner');
  readonly badgeText = input<string>('تبلیغات');
  readonly networkHint = input<string>('');
  readonly title = input<string>('جایگاه تبلیغاتی استاندارد');
  readonly subtitle = input<string>('آماده اتصال به شبکه تبلیغات تپسل، ادیوری یا AdSense');
  readonly ctaLabel = input<string>('مشاهده');
  readonly ctaIcon = input<DoozIconName | null>(null);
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
