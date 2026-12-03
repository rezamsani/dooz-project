import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { I18n, TranslatePipe } from '../i18n';
import { DoozIcon } from '../ui/dooz-icon';
import { INTERFACE_THEMES, InterfaceTheme, PremiumInterfaceTheme } from './interface-theme';
import { PlayerStats } from './player-stats';

@Component({
  selector: 'app-interface-theme-picker',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DoozIcon, TranslatePipe],
  styles: `
    :host { display: block; }
    header { display: flex; align-items: center; justify-content: space-between; gap: 8px; margin-block-end: 12px; }
    header h2 { font-weight: 800; }
    .base-modes, .themes { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px; }
    .base-modes { margin-block-end: 12px; }
    button { border: 1px solid var(--line); border-radius: 12px; }
    button:focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; }
    button[aria-pressed='true'] { border-color: var(--accent); box-shadow: 0 0 0 1px var(--accent); }
    .mode { min-height: 44px; background: var(--surface); font-weight: 750; }
    .theme { display: grid; grid-template-rows: auto 1fr; text-align: start; overflow: hidden; background: var(--surface); }
    .sample { min-height: 62px; padding: 9px; background: linear-gradient(135deg, var(--theme-soft), var(--theme-canvas));
      display: grid; grid-template-columns: .65fr 1fr; gap: 5px; pointer-events: none; }
    .sample > span { border: 1px solid var(--theme-line); border-radius: 8px; background: var(--theme-surface); }
    .sample > span:first-child { background: var(--theme-gradient); }
    .sample > span:last-child { display: grid; place-items: center; color: var(--theme-accent); }
    .sample app-dooz-icon { width: 20px; height: 20px; }
    .theme-label { display: grid; gap: 2px; padding: 8px; font-size: 12px; min-height: 58px; }
    .theme-label small, .store-note { color: var(--muted); font-size: 11px; }
    .store-note { margin-block-start: 10px; }
    .restore { min-height: 36px; padding-inline: 8px; color: var(--accent); font-size: 11px; font-weight: 750; }
  `,
  template: `
    <header>
      <h2>{{ 'تم برنامه' | t }}</h2>
      @if (themeStore.available() && !themeStore.testing()) {
        <button type="button" class="restore" (click)="themeStore.restore()" [disabled]="themeStore.busy()">
          {{ 'بازیابی خرید تم‌ها' | t }}
        </button>
      }
    </header>
    <div class="base-modes">
      <button type="button" class="mode" (click)="themeStore.setBase('light')"
        [attr.aria-pressed]="!themeStore.active() && stats.colorMode() === 'light'">{{ 'تم روشن' | t }}</button>
      <button type="button" class="mode" (click)="themeStore.setBase('dark')"
        [attr.aria-pressed]="!themeStore.active() && stats.colorMode() === 'dark'">{{ 'تم تاریک' | t }}</button>
    </div>
    <div class="themes" [attr.aria-busy]="themeStore.busy()">
      @for (theme of themes; track theme.id) {
        <button class="theme" type="button" (click)="choose(theme)"
          [disabled]="!themeStore.owns(theme) && (!themeStore.available() || themeStore.busy())"
          [attr.aria-pressed]="themeStore.active()?.id === theme.id"
          [attr.data-theme-sample]="theme.id">
          <span class="sample" aria-hidden="true"><span></span><span><app-dooz-icon name="style" /></span></span>
          <span class="theme-label">
            <strong>{{ theme.name | t }}</strong>
            <small>{{ themeStore.testing() ? ('حالت تست' | t) : themeStore.owns(theme) ? ('خریداری‌شده' | t) : ('{0} تومان' | t: [price(theme)]) }}</small>
          </span>
        </button>
      }
    </div>
    @if (!themeStore.testing() && !themeStore.available() && !themeStore.busy()) {
      <p class="store-note">{{ 'خرید تم در نسخهٔ اندروید بازار انجام می‌شود.' | t }}</p>
    }
    @if (themeStore.message()) {
      <p class="store-note" role="status">{{ themeStore.message() | t }}</p>
    }
  `,
})
export class InterfaceThemePicker {
  protected readonly themeStore = inject(InterfaceTheme);
  protected readonly stats = inject(PlayerStats);
  private readonly i18n = inject(I18n);
  protected readonly themes = INTERFACE_THEMES;
  protected readonly price = (theme: PremiumInterfaceTheme) =>
    new Intl.NumberFormat(this.i18n.language()).format(theme.priceToman);

  protected choose(theme: PremiumInterfaceTheme): void {
    if (!this.themeStore.select(theme)) void this.themeStore.purchase(theme);
  }
}
