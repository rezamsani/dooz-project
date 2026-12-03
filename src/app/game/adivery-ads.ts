import { Injectable, signal } from '@angular/core';
import { Capacitor, registerPlugin } from '@capacitor/core';

export type RewardedAdStatus = 'rewarded' | 'dismissed' | 'unavailable' | 'limit';

interface AdiveryPlugin {
  getCapabilities(): Promise<{ rewarded: boolean; banner: boolean; interstitial: boolean }>;
  showBetweenRounds(): Promise<void>;
  showFirstLaunchAd(): Promise<void>;
  showRewarded(): Promise<{ status: RewardedAdStatus }>;
  setBannerVisible(options: { visible: boolean }): Promise<void>;
}

const plugin = registerPlugin<AdiveryPlugin>('DoozAds');

@Injectable({ providedIn: 'root' })
export class AdiveryAds {
  private readonly capabilities = signal({ rewarded: false, banner: false, interstitial: false });
  private readonly busy = signal(false);
  readonly isShowingRewarded = this.busy.asReadonly();

  constructor() {
    if (Capacitor.getPlatform() === 'android' && Capacitor.isPluginAvailable('DoozAds')) {
      void plugin.getCapabilities().then((value) => this.capabilities.set(value)).catch(() => {});
    }
  }

  readonly hasRewarded = () => this.capabilities().rewarded;
  readonly hasBanner = () => this.capabilities().banner;

  async showFirstLaunchAd(): Promise<void> {
    if (Capacitor.getPlatform() === 'android' && Capacitor.isPluginAvailable('DoozAds')) {
      await plugin.showFirstLaunchAd().catch(() => {});
    }
  }

  showBetweenRounds(): Promise<void> | undefined {
    if (this.capabilities().interstitial) return plugin.showBetweenRounds().catch(() => {});
    return undefined;
  }

  async showRewarded(): Promise<RewardedAdStatus> {
    if (!this.hasRewarded() || this.busy()) return 'unavailable';
    this.busy.set(true);
    try {
      return (await plugin.showRewarded()).status;
    } catch {
      return 'unavailable';
    } finally {
      this.busy.set(false);
    }
  }

  setBannerVisible(visible: boolean): void {
    void plugin.setBannerVisible({ visible }).catch(() => {});
  }
}
