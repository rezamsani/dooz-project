import { isPlatformBrowser } from '@angular/common';
import { Injectable, InjectionToken, PLATFORM_ID, computed, inject, signal } from '@angular/core';
import { Capacitor, registerPlugin } from '@capacitor/core';

export interface TwelveStoreStatus {
  store: 'standalone' | 'bazaar';
  configured: boolean;
  owned: boolean;
  price?: string;
  productId?: string;
}

interface TwelveBillingPlugin {
  getStatus(options?: { productId: string }): Promise<TwelveStoreStatus>;
  getOffer(options?: { productId: string }): Promise<TwelveStoreStatus>;
  restore(options?: { productId: string }): Promise<TwelveStoreStatus>;
  purchase(options?: { productId: string }): Promise<TwelveStoreStatus>;
}

const plugin = registerPlugin<TwelveBillingPlugin>('DoozBilling');
export const NATIVE_TWELVE_BILLING = new InjectionToken<TwelveBillingPlugin | null>('Android store billing', {
  providedIn: 'root',
  factory: () => isPlatformBrowser(inject(PLATFORM_ID)) && Capacitor.getPlatform() === 'android' ? plugin : null,
});

type Operation = 'getOffer' | 'restore' | 'purchase';

const BILLING_ERROR_MESSAGES: Record<string, string> = {
  CANCELED: 'خرید لغو شد.',
  BAZAAR_NOT_INSTALLED: 'برنامهٔ کافه‌بازار روی گوشی نصب نیست.',
  BAZAAR_UPDATE_REQUIRED: 'لطفاً برنامهٔ کافه‌بازار را به آخرین نسخه به‌روزرسانی کن.',
  FAILED_TO_BEGIN: 'شروع پرداخت در کافه‌بازار ناموفق بود. از خاموش بودن فیلترشکن و ورود به حساب بازار مطمئن شو.',
  PURCHASE_FAILED: 'شروع پرداخت در کافه‌بازار ناموفق بود. از خاموش بودن فیلترشکن و ورود به حساب بازار مطمئن شو.',
  PURCHASE_VERIFICATION_FAILED: 'تأیید رسید پرداخت انجام نشد.',
};

@Injectable({ providedIn: 'root' })
export class TwelveBilling {
  private readonly native = inject(NATIVE_TWELVE_BILLING);
  private activeTask: Promise<void> | null = null;
  readonly status = signal<TwelveStoreStatus | null>(null);
  readonly busy = signal<Operation | 'loading' | null>(null);
  readonly message = signal('');
  readonly price = signal<string | null>(null);
  readonly qaOverride = signal<boolean>(false);
  readonly ownsPurchase = computed(() => !!this.native && !!this.status()?.owned);
  readonly canPlay = computed(() => this.qaOverride() || this.ownsPurchase());
  readonly ready = this.native ? this.loadStatus(this.native) : Promise.resolve();

  readonly storefrontRequired = computed(() => !this.qaOverride() && (!this.native || this.status()?.store === 'standalone'));

  setQaOverride(enabled: boolean): void {
    this.qaOverride.set(enabled);
  }

  constructor() {
    if (this.native) void this.ready.then(() => {
      if (this.status()?.owned) void this.run('restore', true);
    });
  }

  prepareOffer(): void {
    this.ready.then(() => {
      if (!this.canPlay() && !this.price()) void this.run('getOffer');
    });
  }

  purchase(): Promise<void> {
    return this.run('purchase');
  }

  restore(): Promise<void> {
    return this.run('restore');
  }

  private async loadStatus(native: TwelveBillingPlugin): Promise<void> {
    this.busy.set('loading');
    try {
      this.status.set(await native.getStatus());
    } catch {
      this.message.set('اتصال به پرداخت فروشگاه برقرار نشد.');
    } finally {
      this.busy.set(null);
    }
  }

  private async run(operation: Operation, background = false): Promise<void> {
    if (!this.native) return;
    if (!background) await this.ready;
    if (!this.status()?.configured) return;

    const currentBusy = this.busy();
    if (currentBusy) {
      if (background || currentBusy === operation || !this.activeTask) return;
      await this.activeTask;
    }

    if (this.busy() || !this.status()?.configured || (!background && this.canPlay())) return;

    const task = this.executeRun(this.native, operation, background);
    this.activeTask = task;
    try {
      await task;
    } finally {
      if (this.activeTask === task) this.activeTask = null;
    }
  }

  private async executeRun(native: TwelveBillingPlugin, operation: Operation, background: boolean): Promise<void> {
    this.busy.set(operation);
    this.message.set('');
    try {
      const status = await native[operation]();
      this.status.set(status);
      if (status.price) this.price.set(status.price);
      if (!background && operation === 'restore' && !status.owned) this.message.set('خرید بسته در این حساب پیدا نشد.');
    } catch (error) {
      if (background) return;
      const code = error && typeof error === 'object' && typeof (error as { code?: unknown }).code === 'string'
        ? (error as { code: string }).code
        : undefined;
      this.message.set((code && BILLING_ERROR_MESSAGES[code]) ?? 'اتصال به پرداخت فروشگاه برقرار نشد.');
    } finally {
      this.busy.set(null);
    }
  }
}
