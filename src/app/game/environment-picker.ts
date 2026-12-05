import { ChangeDetectionStrategy, Component, ElementRef, inject, input, output, signal, viewChild } from '@angular/core';
import { I18n, TranslatePipe } from '../i18n';
import { DoozIcon } from '../ui/dooz-icon';
import { CoinService } from './coin.service';
import { ENVIRONMENT_THEMES, EnvironmentOption, EnvironmentTheme } from './dooz.types';
import { ItemCatalog, StoreItem } from './item-catalog';
import { PlayerStats } from './player-stats';
import { SoundFx } from './sound-fx';
import { StoreService } from './store.service';

@Component({
  selector: 'app-environment-picker',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DoozIcon, TranslatePipe],
  styles: `
    :host { display: block; }
    .environment-grid { display: grid; grid-template-columns: repeat(2,minmax(0,1fr)); gap: 8px; }
    .environment-grid.compact { grid-template-columns: repeat(3,minmax(0,1fr)); gap: 6px; }
    .environment-card { display: grid; align-content: start; overflow: hidden; border: 1px solid var(--line);
      border-radius: 14px; background: var(--surface); color: var(--ink); text-align: start; }
    .environment-card[aria-pressed='true'] { border-color: #0d9488; box-shadow: inset 0 0 0 1px #0d9488; }
    .environment-card:focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; }
    .swatch { position: relative; display: grid; place-items: center; aspect-ratio: 2 / 1; color: white; overflow: hidden; }
    .swatch img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; }
    .swatch app-dooz-icon { width: 22px; height: 22px; }
    .card-label { display: grid; justify-items: center; gap: 3px; padding: 6px 5px; text-align: center; font-size: 11px; font-weight: 750; }
    .price { display: inline-flex; align-items: center; justify-content: center; gap: 4px; color: var(--gold); font-size: 11px; font-weight: 850; }
    .price app-dooz-icon { width: 15px; height: 15px; }
    .price-dialog { display: inline-flex; align-items: center; gap: 6px; font-size: 16px; font-weight: 850; color: var(--gold); }
    .price-dialog app-dooz-icon { width: 20px; height: 20px; }
  `,
  template: `
    <div class="environment-grid" [class.compact]="compact()">
      @for (environment of options(); track environment.id) {
        @let locked = lockedItem(environment.id);
        <button class="environment-card" type="button" (click)="choose(environment.id)"
          [attr.aria-pressed]="stats.environment() === environment.id">
          <span class="swatch" [style.background]="environment.fallbackGradient" aria-hidden="true">
            <app-dooz-icon [name]="environment.icon" />
            <img alt="" [src]="environment.imagePath.replace('.webp', '-thumb.webp')" loading="lazy" decoding="async" />
          </span>
          <span class="card-label">
            {{ environment.label | t }}
            @if (locked) {
              <span class="price" [attr.aria-label]="'{0} سکه' | t: [digits(locked.price)]">
                <app-dooz-icon name="coin" />
                <bdi class="tabular-nums">{{ digits(locked.price) }}</bdi>
              </span>
            }
          </span>
        </button>
      }
    </div>
    <dialog #purchase class="game-dialog assist-dialog" (close)="closePurchase()" (keydown.escape)="$event.stopPropagation()"
      [attr.aria-label]="'خرید محیط بازی' | t">
      <h2>{{ (pending()?.name ?? '') | t }}</h2>
      @if (pending(); as item) {
        <p class="price-dialog" [attr.aria-label]="'{0} سکه' | t: [digits(item.price)]">
          <app-dooz-icon name="coin" />
          <bdi class="tabular-nums">{{ digits(item.price) }}</bdi>
        </p>
        @if (coins.balance() < item.price || purchaseFailed()) {
          <p role="status">{{ 'سکه کافی نیست.' | t }}</p>
        }
      }
      <div class="assist-dialog-actions">
        <button class="assist-cancel" type="button" autofocus (click)="purchase.close()">{{ 'انصراف' | t }}</button>
        <button class="assist-confirm" type="button" (click)="confirmPurchase()" [disabled]="coins.balance() < (pending()?.price ?? 0)">
          {{ 'خرید و انتخاب محیط' | t }}
        </button>
      </div>
    </dialog>
  `,
})
export class EnvironmentPicker {
  private readonly catalog = inject(ItemCatalog);
  private readonly store = inject(StoreService);
  private readonly sound = inject(SoundFx);
  protected readonly stats = inject(PlayerStats);
  protected readonly coins = inject(CoinService);
  protected readonly digits = inject(I18n).digits;
  protected readonly pending = signal<StoreItem | null>(null);
  protected readonly purchaseFailed = signal(false);
  private readonly purchase = viewChild.required<ElementRef<HTMLDialogElement>>('purchase');

  readonly options = input<readonly EnvironmentOption[]>(ENVIRONMENT_THEMES);
  readonly compact = input(false);
  readonly selected = output<EnvironmentTheme>();

  protected lockedItem(id: EnvironmentTheme): StoreItem | undefined {
    const item = this.catalog.byAsset('environment', id);
    return item && !this.store.isOwned(item.id) ? item : undefined;
  }

  protected choose(id: EnvironmentTheme): void {
    const item = this.lockedItem(id);
    if (!item) {
      this.selected.emit(id);
      return;
    }
    this.pending.set(item);
    this.purchaseFailed.set(false);
    this.sound.playClick();
    this.purchase().nativeElement.showModal();
  }

  protected confirmPurchase(): void {
    const item = this.pending();
    if (!item) return;
    const result = this.store.buyItem(item.id);
    if (!result.ok) {
      this.purchaseFailed.set(true);
      return;
    }
    this.sound.playClick();
    this.purchase().nativeElement.close();
  }

  protected closePurchase(): void {
    this.pending.set(null);
  }
}
