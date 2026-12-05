import { isPlatformBrowser } from '@angular/common';
import { ChangeDetectionStrategy, Component, PLATFORM_ID, effect, inject, signal, untracked } from '@angular/core';
import { I18n, TranslatePipe } from '../i18n';
import { DoozIcon } from '../ui/dooz-icon';
import { CoinService } from './coin.service';

@Component({
  selector: 'app-coin-reward-toast',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [TranslatePipe, DoozIcon],
  styleUrl: './coin-reward-toast.css',
  template: `
    <div role="status" aria-atomic="true">
      @if (reward(); as current) {
        <span class="sr-only">{{ '{0} سکه گرفتی' | t: [n(current.amount)] }}</span>
      }
    </div>
    @if (reward(); as current) {
      @for (item of [current]; track item.id) {
        <div class="reward-toast" aria-hidden="true">
          <span class="reward-chest">
            <app-dooz-icon class="chest-coin" name="coin" />
            <app-dooz-icon class="chest-coin" name="coin" />
            <app-dooz-icon class="chest-coin" name="coin" />
            <span class="chest-body"></span>
            <span class="chest-lid"></span>
          </span>
          <span class="reward-copy">
            <strong class="inline-flex items-center gap-1.5">
              <app-dooz-icon name="coin" class="!h-[18px] !w-[18px]" />
              <bdi class="tabular-nums">+{{ n(item.amount) }}</bdi>
            </strong>
            <span>{{ 'موجودی سکه' | t }} <b class="tabular-nums">{{ n(visibleBalance()) }}</b></span>
          </span>
        </div>
      }
    }
  `,
})
export class CoinRewardToast {
  private readonly coins = inject(CoinService);
  private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));
  protected readonly n = inject(I18n).digits;
  protected readonly reward = signal<{ id: number; amount: number } | null>(null);
  protected readonly visibleBalance = signal(0);

  constructor() {
    let previousTotal = this.coins.rewardedCoins();
    effect((onCleanup) => {
      const total = this.coins.rewardedCoins();
      const amount = total - previousTotal;
      previousTotal = total;
      if (!this.isBrowser || amount <= 0) return;

      const balance = untracked(this.coins.balance);
      const startBalance = Math.max(0, balance - amount);
      const animate = !window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches &&
        typeof window.requestAnimationFrame === 'function';
      this.reward.set({ id: total, amount });
      this.visibleBalance.set(animate ? startBalance : balance);

      let frame = 0;
      if (animate) {
        const countStart = performance.now() + 350;
        const countUp = (now: number) => {
          const progress = Math.max(0, Math.min(1, (now - countStart) / 900));
          const eased = 1 - (1 - progress) ** 2;
          this.visibleBalance.set(Math.round(startBalance + (balance - startBalance) * eased));
          if (progress < 1) frame = window.requestAnimationFrame(countUp);
        };
        frame = window.requestAnimationFrame(countUp);
      }

      const hide = setTimeout(() => this.reward.set(null), 2400);
      onCleanup(() => {
        if (animate) window.cancelAnimationFrame(frame);
        clearTimeout(hide);
      });
    });
  }
}
