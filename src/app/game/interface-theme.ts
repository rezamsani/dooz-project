import { DOCUMENT, isPlatformBrowser } from '@angular/common';
import { Injectable, PLATFORM_ID, inject, signal } from '@angular/core';
import { DeviceStorage } from './device-storage';
import { CoinService } from './coin.service';
import type { ColorMode } from './dooz.types';
import { PlayerStats } from './player-stats';
import { NATIVE_TWELVE_BILLING, TwelveStoreStatus } from './twelve-billing';

export const INTERFACE_THEMES = [
  { id: 'jade', name: 'یشم ایرانی', mode: 'dark', board: '#36685a', productId: 'dooz_theme_jade', priceToman: 20_000 },
  { id: 'cobalt', name: 'لاجورد شب', mode: 'dark', board: '#405f92', productId: 'dooz_theme_cobalt', priceToman: 20_000 },
  { id: 'pomegranate', name: 'شب انار', mode: 'dark', board: '#845265', productId: 'dooz_theme_pomegranate', priceToman: 20_000 },
  { id: 'parchment', name: 'کاغذ و مس', mode: 'light', board: '#d8b486', productId: 'dooz_theme_parchment', priceToman: 20_000 },
  { id: 'mist', name: 'مه نقره‌ای', mode: 'light', board: '#a8bbbd', productId: 'dooz_theme_mist', priceToman: 20_000 },
  { id: 'peach', name: 'گلبهی', mode: 'light', board: '#edb89e', productId: 'dooz_theme_peach', priceToman: 20_000 },
  { id: 'ruby-ember', name: 'یاقوت آتشی', mode: 'dark', board: '#78433d', productId: 'dooz_theme_ruby_ember', priceToman: 20_000 },
  { id: 'smoke-gold', name: 'دودی و طلایی', mode: 'dark', board: '#55514b', productId: 'dooz_theme_smoke_gold', priceToman: 20_000 },
  { id: 'pure-gold', name: 'طلایی خالص', mode: 'light', board: '#d9a637', productId: 'dooz_theme_pure_gold', priceToman: 30_000 },
] as const satisfies readonly { id: string; name: string; mode: ColorMode; board: string; productId: string; priceToman: number }[];

export type PremiumInterfaceTheme = typeof INTERFACE_THEMES[number];
const KEY = 'dooz_interface_theme_v1';

@Injectable({ providedIn: 'root' })
export class InterfaceTheme {
  private readonly document = inject(DOCUMENT);
  private readonly browser = isPlatformBrowser(inject(PLATFORM_ID));
  private readonly storage = inject(DeviceStorage);
  private readonly stats = inject(PlayerStats);
  private readonly coins = inject(CoinService);
  private readonly billing = inject(NATIVE_TWELVE_BILLING);
  private preferred = this.browser ? this.storage.getItem(KEY) : null;
  private readonly ownedIds = signal<readonly string[]>([]);
  readonly active = signal<PremiumInterfaceTheme | null>(null);
  readonly available = signal(false);
  readonly busy = signal(false);
  readonly message = signal('');
  readonly testing = this.coins.sandboxActive.asReadonly();
  readonly ready = this.initialize();

  constructor() {
    let previous: PremiumInterfaceTheme | null = null;
    this.coins.registerSandboxParticipant(
      () => { previous = this.active(); },
      () => {
        this.apply(previous, this.stats.colorMode());
        if (!previous) this.applyPreferred();
      },
    );
  }

  owns(theme: PremiumInterfaceTheme): boolean {
    return this.testing() || this.ownedIds().includes(theme.id);
  }

  setBase(mode: ColorMode): void {
    if (!this.testing()) {
      this.preferred = null;
      if (this.browser) this.storage.removeItem(KEY);
    }
    this.apply(null, mode);
  }

  select(theme: PremiumInterfaceTheme): boolean {
    if (!this.owns(theme)) return false;
    if (!this.testing()) {
      this.preferred = theme.id;
      this.storage.setItem(KEY, theme.id);
    }
    this.apply(theme, theme.mode);
    return true;
  }

  async purchase(theme: PremiumInterfaceTheme): Promise<void> {
    const billing = this.billing;
    if (this.testing() || !billing || !this.available() || this.busy() || this.select(theme)) return;
    this.busy.set(true);
    this.message.set('');
    try {
      const status = await billing.purchase({ productId: theme.productId });
      this.updateOwnership(theme, status);
      if (!this.testing() && !this.select(theme)) this.message.set('خرید تم تأیید نشد.');
    } catch (error) {
      const canceled = error && typeof error === 'object' && 'code' in error && error.code === 'CANCELED';
      this.message.set(canceled ? 'خرید لغو شد.' : 'اتصال به پرداخت فروشگاه برقرار نشد.');
    } finally {
      this.busy.set(false);
    }
  }

  async restore(): Promise<void> {
    const billing = this.billing;
    if (this.testing() || !billing || !this.available() || this.busy()) return;
    this.busy.set(true);
    this.message.set('');
    try {
      // The Android bridge accepts one payment or restore request at a time.
      for (const theme of INTERFACE_THEMES) {
        this.updateOwnership(theme, await billing.restore({ productId: theme.productId }));
      }
      this.applyPreferred();
      this.message.set(this.ownedIds().length ? 'خریدهای تم بازیابی شدند.' : 'خرید تم برای این حساب پیدا نشد.');
    } catch {
      this.applyPreferred();
      this.message.set('اتصال به پرداخت فروشگاه برقرار نشد.');
    } finally {
      this.busy.set(false);
    }
  }

  private async initialize(): Promise<void> {
    const billing = this.billing;
    if (!billing) return;
    this.busy.set(true);
    try {
      const statuses = await Promise.all(INTERFACE_THEMES.map(theme => billing.getStatus({ productId: theme.productId })));
      statuses.forEach((status, index) => this.updateOwnership(INTERFACE_THEMES[index], status));
      this.available.set(statuses.every((status, index) => status.store === 'bazaar' && status.configured &&
        status.productId === INTERFACE_THEMES[index].productId));
      this.applyPreferred();
    } catch {
      this.message.set('اتصال به پرداخت فروشگاه برقرار نشد.');
    } finally {
      this.busy.set(false);
    }
  }

  private updateOwnership(theme: PremiumInterfaceTheme, status: TwelveStoreStatus): void {
    const owned = this.ownedIds().filter(id => id !== theme.id);
    if (status.store === 'bazaar' && status.configured && status.productId === theme.productId && status.owned) {
      owned.push(theme.id);
    }
    this.ownedIds.set(owned);
  }

  private applyPreferred(): void {
    if (this.testing()) return;
    const theme = INTERFACE_THEMES.find(option => option.id === this.preferred && this.owns(option));
    if (theme) this.apply(theme, theme.mode);
    else if (this.active()) this.apply(null, this.stats.colorMode());
  }

  private apply(theme: PremiumInterfaceTheme | null, mode: ColorMode): void {
    this.active.set(theme);
    if (this.browser) {
      const root = this.document.documentElement;
      if (theme) root.dataset['doozTheme'] = theme.id;
      else delete root.dataset['doozTheme'];
    }
    this.stats.setColorMode(mode);
  }
}
