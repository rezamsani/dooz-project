import { DoozIcon } from '../ui/dooz-icon';
import { I18n, TranslatePipe } from '../i18n';
import { ChangeDetectionStrategy, Component, ElementRef, computed, inject, input, output } from '@angular/core';
import { BOTS, BotId } from './bot-personalities';
import { CoinService } from './coin.service';
import { GameVariant } from './dooz.types';
import { PlayerJourney, BADGES } from './player-journey';
import { PlayerAvatarComponent } from './player-avatar';
import { getBotModeMaxCoins } from './reward-calculator';
import { StoreService } from './store.service';

@Component({
  selector: 'app-bot-roster',
  imports: [TranslatePipe, PlayerAvatarComponent, DoozIcon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <fieldset class="roster">
      <legend>{{ 'حریف حماسی‌ات را انتخاب کن' | t }}</legend>
      <div class="roster-progress">
        <div class="progress-head">
          <span class="wallet"><app-dooz-icon name="coin" />{{ 'موجودی سکه' | t }} <b class="tabular-nums">{{ n(coinBalance()) }}</b></span>
          <span class="beaten-pill tabular-nums">{{ '{0} از {1} حریف در این حالت شکست‌داده شده' | t: [n(beatenCount()), n(bots.length)] }}</span>
        </div>
        <div class="bar-track" aria-hidden="true">
          <div class="bar-fill" [style.width.%]="bots.length ? (beatenCount() / bots.length) * 100 : 0"></div>
        </div>
      </div>
      <div class="bots">
        @for (bot of bots; track bot.id) {
          @let selected = journey.bot().id === bot.id;
          @let unlocked = journey.isUnlocked(bot.id, variant());
          @let record = store.getBotRecord(variant(), bot.id);
          @let maxCoins = maxCoinsForBot(bot.id);
          <button type="button" class="bot-card" [class.selected]="selected" [disabled]="!unlocked"
            [attr.aria-pressed]="selected" (click)="choose.emit(bot.id)">
            <div class="card-top">
              <app-player-avatar [rivalLevel]="bot.level" aria-hidden="true" />
              <span class="strength">{{ 'سطح {0} از {1}' | t: [n(bot.level), n(bots.length)] }}</span>
            </div>
            <strong>{{ bot.name | t }}</strong>
            <span class="bot-style">{{ bot.style | t }}</span>
            <div class="reward-row">
              @if (record.firstWinClaimed) {
                <span class="stars" [attr.aria-label]="'بهترین ستاره' | t">
                  @for (star of [1, 2, 3]; track star) {
                    <span [class.lit]="star <= record.bestStars">★</span>
                  }
                </span>
                @if (record.bestStars < 3) {
                  <span class="delta-hint" [attr.aria-label]="'+{0} سکه با ۳★' | t: [n(maxCoins - record.claimedCoins)]">
                    <app-dooz-icon name="coin" />
                    <bdi class="tabular-nums">+{{ n(maxCoins - record.claimedCoins) }}</bdi>
                    <span>{{ 'با ۳★' | t }}</span>
                  </span>
                } @else {
                  <span class="done-badge">{{ 'تکمیل' | t }}</span>
                }
              } @else {
                <span class="first-win-coin"><app-dooz-icon name="coin" />{{ 'اولین برد: +{0}' | t: [n(maxCoins)] }}</span>
              }
            </div>
            @if (selected) {
              <span class="bot-state active-state"><app-dooz-icon name="check" />{{ 'انتخاب فعلی' | t }}</span>
            } @else if (!unlocked) {
              <span class="bot-state locked-state"><app-dooz-icon name="lock" />{{ variant() === 'NINE' ? ('حریف قبلی را در ۹ تایی ببر' | t) : ('حریف قبلی را در ۳×۳ ببر' | t) }}</span>
            } @else {
              <span class="bot-state">{{ 'انتخاب حریف' | t }}</span>
            }
          </button>
        }
      </div>
    </fieldset>
  `,
  styles: `
    :host { display: block; margin-block: 14px 16px; }
    .roster { min-inline-size: 0; border: 0; padding: 0; margin: 0; }
    legend { margin: 0 4px 10px; font-size: 13px; font-weight: 800; color: var(--muted); }
    .roster-progress {
      display: flex; flex-direction: column; gap: 9px;
      margin-bottom: 12px; padding: 12px 14px;
      border-radius: 18px; background: var(--surface); box-shadow: var(--shadow);
      color: var(--ink); font-size: 11px;
    }
    .progress-head { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 6px 12px; }
    .wallet {
      display: inline-flex; align-items: center; gap: 5px;
      padding: 4px 10px; border-radius: 999px;
      background: color-mix(in srgb, var(--gold) 15%, transparent); color: var(--gold); font-weight: 800;
    }
    .wallet app-dooz-icon { width: 15px; height: 15px; }
    .beaten-pill { color: var(--muted); font-weight: 700; }
    .bar-track { width: 100%; height: 6px; border-radius: 999px; background: var(--track); overflow: hidden; }
    .bar-fill { height: 100%; border-radius: 999px; background: var(--grad); transition: width .3s ease; }

    .bots {
      display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 9px;
      padding: 2px 2px 6px;
    }
    .bot-card {
      display: flex; flex-direction: column; align-items: stretch; gap: 5px;
      min-width: 0; padding: 10px; border: 2px solid transparent; border-radius: 18px;
      text-align: start; background: var(--surface); color: var(--ink); box-shadow: var(--shadow);
      transition: transform .15s, border-color .15s, background .15s;
    }
    .bot-card:active:not(:disabled) { transform: scale(.97); }
    .card-top { display: flex; align-items: center; justify-content: space-between; gap: 6px; }
    .card-top app-player-avatar {
      width: 52px; height: 52px;
      box-shadow: 0 4px 12px rgba(15, 23, 42, .16), 0 0 0 2px color-mix(in srgb, var(--accent) 24%, transparent);
    }
    .bot-card.selected .card-top app-player-avatar {
      box-shadow: 0 6px 14px rgba(15, 23, 42, .22), 0 0 0 2.5px var(--accent);
    }
    .strength {
      padding: 3px 8px; border-radius: 999px;
      background: var(--canvas); color: var(--muted); font-size: 10px; font-weight: 750;
    }
    .bot-card strong { font-size: 13.5px; font-weight: 850; }
    .bot-style { color: var(--muted); font-size: 11px; line-height: 1.5; }
    .reward-row { display: flex; align-items: center; justify-content: space-between; gap: 4px; font-size: 10.5px; margin-top: 2px; }
    .first-win-coin {
      display: inline-flex; align-items: center; gap: 4px;
      padding: 2px 8px; border-radius: 999px;
      background: color-mix(in srgb, var(--gold) 14%, transparent); color: var(--gold); font-weight: 800;
    }
    .first-win-coin app-dooz-icon, .delta-hint app-dooz-icon { width: 14px; height: 14px; }
    .stars { letter-spacing: 1px; color: var(--line); font-size: 13px; }
    .stars .lit { color: #f5b94c; }
    .delta-hint { display: inline-flex; align-items: center; gap: 3px; color: var(--accent); font-weight: 750; }
    .done-badge {
      padding: 2px 7px; border-radius: 999px;
      background: rgba(31, 169, 113, .16); color: #1fa971; font-weight: 800; font-size: 10px;
    }
    .bot-state {
      display: flex; align-items: center; justify-content: center; gap: 4px; margin-top: auto;
      padding: 6px 8px; border-radius: 11px;
      background: var(--soft); color: var(--accent); font-size: 10.5px; font-weight: 800;
    }
    .bot-state.active-state { background: var(--grad); color: #fff; }
    .bot-state.locked-state { background: var(--canvas); color: var(--muted); font-weight: 700; }
    .bot-card.selected {
      border-color: var(--accent);
      background: color-mix(in srgb, var(--accent) 7%, var(--surface));
    }
    .bot-card:disabled { border-color: var(--line); border-style: dashed; box-shadow: none; cursor: default; opacity: .72; }
    .bot-card:focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; }
    @media (orientation: landscape) and (max-height: 540px) {
      .bots { grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 8px; }
    }
  `,
})
export class BotRoster {
  private readonly element: ElementRef<HTMLElement> = inject(ElementRef);
  private readonly coins = inject(CoinService);
  readonly store = inject(StoreService);
  readonly n = inject(I18n).digits;
  readonly journey = inject(PlayerJourney);
  readonly variant = input<GameVariant>('THREE');
  readonly bots = BOTS;
  readonly coinBalance = computed(() => this.coins.balance());
  readonly beatenCount = computed(() =>
    this.bots.filter((bot) => this.store.hasWonBot(this.variant(), bot.id)).length,
  );
  readonly choose = output<BotId>();

  maxCoinsForBot(id: BotId): number {
    return getBotModeMaxCoins(id, this.variant());
  }

  focusSelection(): void {
    const selected = this.element.nativeElement.querySelector<HTMLElement>('.bot-card.selected');
    selected?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    selected?.focus();
  }
}

@Component({
  selector: 'app-journey-panel',
  imports: [TranslatePipe, DoozIcon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="journey">
      <div class="journey-head">
        <h2>{{ 'نشان‌های سفر تو' | t }}</h2>
        <span class="earned-count tabular-nums">{{ earnedCount() }} / {{ badges.length }}</span>
      </div>
      <div class="badges">
        @for (badge of badges; track badge.id) {
          @let isEarned = !!journey.state().badges[badge.id];
          <div class="badge" [class.earned]="isEarned">
            <span class="badge-ico"><app-dooz-icon [name]="badge.icon" /></span>
            <div class="badge-copy">
              <strong>{{ badge.name | t }}</strong>
              <span>{{ badge.detail | t }}</span>
            </div>
            @if (isEarned) {
              <span class="badge-check" aria-hidden="true"><app-dooz-icon name="check" /></span>
            }
          </div>
        }
      </div>
    </section>
  `,
  styles: `
    :host { display: block; margin-bottom: 18px; }
    .journey-head { display: flex; align-items: center; justify-content: space-between; margin: 0 4px 10px; }
    h2 { font-size: 13.5px; font-weight: 850; color: var(--muted); margin: 0; }
    .earned-count {
      padding: 3px 9px; border-radius: 999px;
      background: var(--soft); color: var(--accent); font-size: 11px; font-weight: 800;
    }
    .badges { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px; }
    .badge {
      display: grid; grid-template-columns: 36px minmax(0, 1fr); gap: 9px; align-items: center;
      border: 1.5px solid transparent; border-radius: 16px; padding: 10px;
      background: var(--surface); box-shadow: var(--shadow); opacity: .6;
      transition: opacity .15s, border-color .15s;
    }
    .badge.earned {
      opacity: 1; border-color: color-mix(in srgb, var(--accent) 45%, transparent);
      background: color-mix(in srgb, var(--accent) 5%, var(--surface));
    }
    .badge-ico {
      width: 36px; height: 36px; display: grid; place-items: center; border-radius: 11px;
      background: var(--canvas); color: var(--muted);
    }
    .badge.earned .badge-ico {
      background: var(--grad); color: #fff; box-shadow: 0 5px 12px rgba(42, 171, 238, .28);
    }
    .badge-ico app-dooz-icon { width: 21px; height: 21px; }
    .badge-copy strong { display: block; font-size: 13px; font-weight: 850; color: var(--ink); }
    .badge-copy span { display: block; font-size: 11px; color: var(--muted); line-height: 1.65; margin-top: 2px; }
    .badge-check { display: none !important;
      width: 26px; height: 26px; border-radius: 50%; display: grid; place-items: center;
      background: rgba(31, 169, 113, .16); color: #1fa971;
    }
    .badge-check app-dooz-icon { width: 15px; height: 15px; }
  `,
})
export class JourneyPanel {
  readonly journey = inject(PlayerJourney);
  readonly badges = BADGES;
  readonly earnedCount = computed(() => this.badges.filter((b) => !!this.journey.state().badges[b.id]).length);
}
