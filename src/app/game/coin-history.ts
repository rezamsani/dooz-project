import { ChangeDetectionStrategy, Component, computed, inject, input, signal } from '@angular/core';
import { I18n, TranslatePipe } from '../i18n';
import { DoozIcon } from '../ui/dooz-icon';
import { BOTS } from './bot-personalities';
import { CoinService, CoinTransaction } from './coin.service';
import { BADGES } from './player-journey';

const PIECE_COUNTS: Readonly<Record<string, number>> = { THREE: 3, NINE: 9, TWELVE: 12 };
const PAGE_SIZE = 20;

@Component({
  selector: 'app-coin-history',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DoozIcon, TranslatePipe],
  template: `
    <div class="grid gap-3 p-4 pt-0">
      @if (!earningsOnly()) {
        <div class="flex items-center justify-between gap-2 rounded-xl bg-amber-500/10 px-3 py-2.5">
          <span class="flex items-center gap-2 text-sm font-bold"><app-dooz-icon name="coin" />{{ 'موجودی سکه' | t }}</span>
          <bdi class="text-lg font-extrabold tabular-nums">{{ n(coins.balance()) }}</bdi>
        </div>
      }
      @if (entries().length) {
        <ul class="m-0 list-none divide-y divide-current/10 p-0">
          @for (row of visibleEntries(); track $index) {
            <li class="flex items-start justify-between gap-3 py-2.5">
              <div class="min-w-0">
                <strong class="block text-sm wrap-break-word">{{ title(row) }}</strong>
                @if (detail(row); as origin) {
                  <span class="mt-0.5 block text-xs font-semibold">{{ origin }}</span>
                }
                <time class="mt-1 block text-xs opacity-70">{{ dateFormat().format(row.at) }}</time>
              </div>
              <bdi class="shrink-0 rounded-lg px-2 py-1 text-xs font-extrabold tabular-nums"
                [class]="row.amount > 0
                  ? 'bg-emerald-500/10 text-emerald-800 dark:text-emerald-300'
                  : 'bg-rose-500/10 text-rose-800 dark:text-rose-300'">
                {{ row.amount > 0 ? '+' : '−' }}{{ n(abs(row.amount)) }}
              </bdi>
            </li>
          }
        </ul>
        @if (displayLimit() < entries().length) {
          <button type="button" class="min-h-10 rounded-xl border border-current/20 px-3 text-sm font-bold"
            (click)="showMore()">{{ 'سابقهٔ بیشتر' | t }}</button>
        }
      } @else if (!unattributedCoins()) {
        <p class="py-2 text-center text-sm opacity-75">{{ 'هنوز سکه‌ای به دست نیاورده‌ای.' | t }}</p>
      }
      @if (unattributedCoins(); as amount) {
        <p class="rounded-xl border border-current/15 px-3 py-2 text-xs leading-relaxed">
          {{ '{0} سکه از قبل دریافت شده و جزئیاتش در دسترس نیست.' | t: [n(amount)] }}
        </p>
      }
    </div>
  `,
})
export class CoinHistory {
  private readonly i18n = inject(I18n);
  readonly earningsOnly = input(false);
  protected readonly coins = inject(CoinService);
  protected readonly n = this.i18n.digits;
  protected readonly abs = Math.abs;
  private readonly additionalEntries = signal(0);
  protected readonly displayLimit = computed(() => (this.earningsOnly() ? 3 : PAGE_SIZE) + this.additionalEntries());
  protected readonly entries = computed(() => {
    const ledger = this.coins.wallet().ledger;
    return this.earningsOnly() ? ledger.filter(row => row.amount > 0) : ledger;
  });
  protected readonly visibleEntries = computed(() => this.entries().slice(0, this.displayLimit()));
  protected readonly dateFormat = computed(() => new Intl.DateTimeFormat(this.i18n.language(), { dateStyle: 'medium' }));
  protected readonly unattributedCoins = computed(() => {
    const wallet = this.coins.wallet();
    const recorded = wallet.ledger.reduce((total, row) => total + Math.max(0, row.amount), 0);
    return Math.max(0, wallet.totalEarned - recorded);
  });

  protected showMore(): void {
    this.additionalEntries.update(count => count + PAGE_SIZE);
  }

  protected title(row: CoinTransaction): string {
    if (row.id.startsWith('botwin:')) {
      return this.i18n.text(row.reason.startsWith('ارتقای ستاره') ? 'ارتقای ستارهٔ مرحله' : 'اولین برد مرحله');
    }
    if (row.id.startsWith('daily:')) {
      const day = row.reason.match(/\d+$/)?.[0];
      return day ? this.i18n.text('پاداش روزانه · روز {0}', [this.n(day)]) : this.i18n.text(row.reason);
    }
    if (row.id.startsWith('ach:')) {
      const id = row.id.slice(4);
      const name = BADGES.find(badge => badge.id === id)?.name
        ?? (id === 'twelve_explorer' ? 'دوازده‌گام' : id === 'disciplined_play' ? 'دستاورد منضبط' : null);
      return name ? this.i18n.text('دستاورد «{0}»', [this.i18n.text(name)]) : this.i18n.text(row.reason);
    }
    if (row.id.startsWith('ad:')) {
      return this.i18n.text(row.id.startsWith('ad:store-ad-') ? 'پاداش تبلیغ فروشگاه' : 'پاداش دوبرابر کردن سکهٔ بازی');
    }
    if (row.id.startsWith('buy:') && row.reason.startsWith('خرید ')) {
      return this.i18n.text('خرید {0}', [this.i18n.text(row.reason.slice(5))]);
    }
    return this.i18n.text(row.reason);
  }

  protected detail(row: CoinTransaction): string {
    const source = row.source;
    if (source?.type === 'daily-login') return this.i18n.text('پاداش ورود روزانه');
    if (source?.type === 'daily-puzzle') return this.i18n.text('معمای روز');

    const [, storedVariant, storedBot] = row.id.startsWith('botwin:') ? row.id.split(':') : [];
    const bot = BOTS.find(candidate => candidate.id === (source?.type === 'stage' ? source.botId : storedBot));
    const pieces = PIECE_COUNTS[(source?.type === 'stage' ? source.variant : storedVariant) ?? ''];
    if (!bot || !pieces) return '';
    const level = source?.type === 'stage' ? source.level : bot.level;
    const stage = this.i18n.text('مرحلهٔ {0}', [this.n(level)]);
    const variant = this.i18n.text('دوز {0} مهره‌ای', [this.n(pieces)]);
    const stars = source?.type === 'stage' ? this.i18n.text('{0} ستاره', [this.n(source.stars)]) : '';
    return [stage, this.i18n.text(bot.name), variant, stars].filter(Boolean).join(' · ');
  }
}
