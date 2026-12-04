import { DOCUMENT, isPlatformBrowser } from '@angular/common';
import { Injectable, PLATFORM_ID, computed, effect, inject, signal, untracked } from '@angular/core';
import { DeviceStorage } from './device-storage';
import { CoinService } from './coin.service';
import type { ColorMode } from './dooz.types';
import { PlayerStats } from './player-stats';
import { NATIVE_TWELVE_BILLING, TwelveBilling, TwelveStoreStatus } from './twelve-billing';

export const INTERFACE_THEMES = [
  { id: 'jade', name: 'یشم ایرانی', mode: 'dark', board: '#36685a', productId: 'dooz_theme_jade' },
  { id: 'cobalt', name: 'لاجورد شب', mode: 'dark', board: '#405f92', productId: 'dooz_theme_cobalt' },
  { id: 'pomegranate', name: 'شب انار', mode: 'dark', board: '#845265', productId: 'dooz_theme_pomegranate' },
  { id: 'parchment', name: 'کاغذ و مس', mode: 'light', board: '#d8b486', productId: 'dooz_theme_parchment' },
  { id: 'mist', name: 'مه نقره‌ای', mode: 'light', board: '#a8bbbd', productId: 'dooz_theme_mist' },
  { id: 'peach', name: 'گلبهی', mode: 'light', board: '#edb89e', productId: 'dooz_theme_peach' },
  { id: 'ruby-ember', name: 'یاقوت آتشی', mode: 'dark', board: '#78433d', productId: 'dooz_theme_ruby_ember' },
  { id: 'smoke-gold', name: 'دودی و طلایی', mode: 'dark', board: '#55514b', productId: 'dooz_theme_smoke_gold' },
  { id: 'pure-gold', name: 'طلایی خالص', mode: 'light', board: '#d9a637', productId: 'dooz_theme_pure_gold' },
] as const satisfies readonly { id: string; name: string; mode: ColorMode; board: string; productId: string }[];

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
  readonly bundle = inject(TwelveBilling);
  private preferred = this.browser ? this.storage.getItem(KEY) : null;
  private readonly ownedIds = signal<readonly string[]>([]);
  readonly active = signal<PremiumInterfaceTheme | null>(null);
  private readonly legacyBusy = signal(false);
  private readonly legacyMessage = signal('');
  readonly available = computed(() => this.bundle.status()?.store === 'bazaar' && !!this.bundle.status()?.configured);
  readonly busy = computed(() => this.legacyBusy() || !!this.bundle.busy());
  readonly message = computed(() => this.legacyMessage() || this.bundle.message());
  readonly testing = this.coins.sandboxActive.asReadonly();
  readonly ready = this.initialize();

  constructor() {
    effect(() => {
      this.bundle.ownsPurchase();
      untracked(() => this.applyPreferred());
    });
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
    return this.testing() || this.bundle.ownsPurchase() || this.ownedIds().includes(theme.id);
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

  async purchaseBundle(): Promise<void> {
    if (this.testing() || !this.available() || this.busy()) return;
    this.legacyMessage.set('');
    await this.bundle.purchase();
  }

  async restore(): Promise<void> {
    const billing = this.billing;
    if (this.testing() || !billing || !this.available() || this.busy()) return;
    this.legacyBusy.set(true);
    this.legacyMessage.set('');
    try {
      await this.bundle.restore();
      if (!this.bundle.ownsPurchase()) {
        // Keep individual theme purchases restorable for earlier buyers.
        for (const theme of INTERFACE_THEMES) {
          this.updateOwnership(theme, await billing.restore({ productId: theme.productId }));
        }
      }
      this.applyPreferred();
      if (this.bundle.ownsPurchase() || this.ownedIds().length) this.legacyMessage.set('خریدهای تم بازیابی شدند.');
    } catch {
      this.applyPreferred();
      this.legacyMessage.set('اتصال به پرداخت فروشگاه برقرار نشد.');
    } finally {
      this.legacyBusy.set(false);
    }
  }

  private async initialize(): Promise<void> {
    const billing = this.billing;
    if (!billing) return;
    this.legacyBusy.set(true);
    try {
      const statuses = await Promise.all(INTERFACE_THEMES.map(theme => billing.getStatus({ productId: theme.productId })));
      statuses.forEach((status, index) => this.updateOwnership(INTERFACE_THEMES[index], status));
      this.applyPreferred();
    } catch {
      this.legacyMessage.set('اتصال به پرداخت فروشگاه برقرار نشد.');
    } finally {
      this.legacyBusy.set(false);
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
