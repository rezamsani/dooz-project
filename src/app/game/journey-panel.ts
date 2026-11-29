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
      <legend>{{ 'حریف رباتی‌ات را انتخاب کن' | t }}</legend>
      <div class="roster-progress">
        <span class="wallet"><app-dooz-icon name="coin" />{{ 'موجودی سکه' | t }} <b>{{ n(coinBalance()) }}</b></span>
        <span>{{ '{0} از {1} ربات در این حالت شکست‌داده شده' | t: [n(beatenCount()), n(bots.length)] }}</span>
        <progress [value]="beatenCount()" [max]="bots.length" [attr.aria-label]="'پیشرفت شکست دادن ربات‌ها' | t"></progress>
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
              <app-player-avatar [robot]="bot.difficulty" aria-hidden="true" />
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
                  <span class="delta-hint">{{ '+{0} سکه با ۳★' | t: [n(maxCoins - record.claimedCoins)] }}</span>
                } @else {
                  <span class="done-badge">{{ 'تکمیل' | t }}</span>
                }
              } @else {
                <span class="first-win-coin"><app-dooz-icon name="coin" />{{ 'اولین برد: +{0}' | t: [n(maxCoins)] }}</span>
              }
            </div>
            @if (selected) {
              <span class="bot-state"><app-dooz-icon name="check" />{{ 'انتخاب فعلی' | t }}</span>
            } @else if (!unlocked) {
              <span class="bot-state"><app-dooz-icon name="lock" />{{ 'ربات قبلی را در ۳×۳ ببر' | t }}</span>
            } @else {
              <span class="bot-state">{{ 'انتخاب حریف' | t }}</span>
            }
          </button>
        }
      </div>
    </fieldset>
  `,
  styles: `
    :host { display: block; margin-block: 18px 22px; }
    .roster { min-inline-size: 0; }
    legend { margin: 0 4px 12px; font-size: 14px; font-weight: 800; }
    .roster-progress { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between;
      gap: 8px 14px; margin-bottom: 10px; padding: 10px 12px; border: 1px solid var(--line);
      border-radius: 14px; background: var(--soft); color: var(--ink); font-size: 11px; }
    .roster-progress span { display: inline-flex; align-items: center; gap: 5px; }
    .wallet app-dooz-icon { color: var(--gold, #d97706); }
    progress { display: block; width: 100%; height: 5px; accent-color: var(--accent); }
    .bots { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px; }
    .bot-card { display: flex; flex-direction: column; align-items: stretch; gap: 5px;
      min-width: 0; padding: 10px; border: 1px solid var(--line); border-radius: 14px;
      text-align: start; background: var(--surface); color: var(--ink); }
    .card-top { display: flex; align-items: center; justify-content: space-between; gap: 5px; }
    .card-top app-player-avatar { width: 30px; height: 30px; }
    .strength { font-size: 10px; color: var(--muted); }
    .bot-card strong { font-size: 13px; }
    .bot-style { color: var(--muted); font-size: 11px; line-height: 1.45; }
    .reward-row { display: flex; align-items: center; justify-content: space-between; gap: 4px; font-size: 10px; margin-top: 2px; }
    .first-win-coin { display: inline-flex; align-items: center; gap: 3px; color: var(--gold, #d97706); font-weight: 700; }
    .first-win-coin app-dooz-icon { width: 13px; height: 13px; }
    .stars { letter-spacing: 1px; color: var(--line); font-size: 12px; }
    .stars .lit { color: #f59e0b; }
    .delta-hint { color: var(--accent); font-weight: 600; }
    .done-badge { color: #10b981; font-weight: 700; }
    .bot-state { display: flex; align-items: center; gap: 4px; margin-top: auto;
      padding-top: 3px; color: var(--accent); font-size: 10px; font-weight: 700; }
    .bot-card.selected { border-color: var(--accent); background: var(--soft); box-shadow: inset 0 0 0 1px var(--accent); }
    .bot-card:disabled { border-style: dashed; cursor: default; opacity: 0.72; }
    .bot-card:disabled .bot-state { color: var(--muted); }
    .bot-card:focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; }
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
      <h2>{{ 'نشان‌های سفر تو' | t }}</h2>
      <div class="badges">
        @for (badge of badges; track badge.id) {
          <div class="badge" [class.earned]="!!journey.state().badges[badge.id]">
            <app-dooz-icon [name]="badge.icon" />
            <div><strong>{{ badge.name | t }}</strong><span>{{ badge.detail | t }}</span></div>
          </div>
        }
      </div>
    </section>
  `,
  styles: `
    :host{display:block;margin-bottom:24px}h2{font-size:13px;font-weight:800;margin-bottom:14px}
    .badges{display:grid;gap:10px}.badge{display:flex;gap:12px;align-items:center;border:1px solid var(--line);border-radius:16px;padding:12px 14px;opacity:.55}.badge.earned{opacity:1;border-color:var(--accent);background:var(--soft)}
    .badge app-dooz-icon{width:34px;height:34px;padding:7px;border-radius:10px;background:var(--surface);color:var(--accent)}strong{display:block;font-size:12px}span{font-size:11px;color:var(--muted);line-height:1.8}
  `,
})
export class JourneyPanel {
  readonly journey = inject(PlayerJourney);
  readonly badges = BADGES;
}
