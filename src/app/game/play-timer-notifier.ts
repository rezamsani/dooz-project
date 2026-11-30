import { isPlatformBrowser } from '@angular/common';
import { Injectable, InjectionToken, PLATFORM_ID, inject } from '@angular/core';
import { Capacitor, registerPlugin } from '@capacitor/core';

export interface PlayTimerNotifyPlugin {
  schedule(options: { delayMs: number; title: string; body: string }): Promise<void>;
  cancel(): Promise<void>;
  requestPermission(): Promise<{ granted: boolean }>;
}

const NativePlayTimerNotify = registerPlugin<PlayTimerNotifyPlugin>('PlayTimerNotify');

export const PLAY_TIMER_NOTIFY_PLUGIN = new InjectionToken<PlayTimerNotifyPlugin | null>(
  'play timer native notify',
  {
    providedIn: 'root',
    factory: () => (Capacitor.isNativePlatform() ? NativePlayTimerNotify : null),
  },
);

@Injectable({ providedIn: 'root' })
export class PlayTimerNotifier {
  private readonly platformId = inject(PLATFORM_ID);
  private readonly nativePlugin = inject(PLAY_TIMER_NOTIFY_PLUGIN);

  async requestPermissionIfNeeded(): Promise<boolean> {
    if (!isPlatformBrowser(this.platformId)) return false;
    if (this.nativePlugin) {
      try {
        const res = await this.nativePlugin.requestPermission();
        return Boolean(res?.granted);
      } catch {
        return false;
      }
    }
    if (typeof Notification === 'undefined') return false;
    if (Notification.permission === 'granted') return true;
    if (Notification.permission === 'denied') return false;
    try {
      return (await Notification.requestPermission()) === 'granted';
    } catch {
      return false;
    }
  }

  async scheduleBackgroundFinish(delayMs: number, title: string, body: string): Promise<void> {
    if (!isPlatformBrowser(this.platformId) || delayMs <= 0) return;
    if (this.nativePlugin) {
      try {
        await this.nativePlugin.schedule({ delayMs: Math.round(delayMs), title, body });
      } catch {
        // Ignore platform restriction if notifications disabled
      }
    }
  }

  async cancelScheduled(): Promise<void> {
    if (!isPlatformBrowser(this.platformId)) return;
    if (this.nativePlugin) {
      try {
        await this.nativePlugin.cancel();
      } catch {
        // Ignore cancel errors
      }
    }
  }

  notifyImmediateWeb(title: string, body: string): void {
    if (!isPlatformBrowser(this.platformId) || this.nativePlugin) return;
    if (typeof Notification === 'undefined' || Notification.permission !== 'granted') return;
    try {
      new Notification(title, { body, icon: '/icon-512.png' });
    } catch {
      // Ignore environments blocking Notification constructor
    }
  }

  vibrateSoft(pattern: number | number[] = 45): void {
    if (!isPlatformBrowser(this.platformId)) return;
    try {
      if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
        navigator.vibrate(pattern);
      }
    } catch {
      // Ignore vibration blocks
    }
  }
}
