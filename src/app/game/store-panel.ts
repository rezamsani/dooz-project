import { ChangeDetectionStrategy, Component, ElementRef, afterNextRender, computed, inject, input, model, signal } from '@angular/core';
import { I18n, TranslatePipe } from '../i18n';
import { AdSlotComponent } from '../ui/ad-slot';
import { AdiveryAds } from './adivery-ads';
import { DoozIcon } from '../ui/dooz-icon';
import { cartoonAvatarUrl } from './avatar';
import { CoinService } from './coin.service';
import { DoozPieceSvg } from './dooz-piece-svg';
import { PieceStyle } from './dooz.types';
import { ItemCategory, ItemTier } from './economy.config';
import { ItemCatalog, StoreItem } from './item-catalog';
import { PlayTimerService } from './play-timer.service';
import { SoundFx } from './sound-fx';
import { StoreService } from './store.service';
import { TwelveBilling } from './twelve-billing';

@Component({
  selector: 'app-store-panel',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [TranslatePipe, DoozIcon, DoozPieceSvg, AdSlotComponent],
  template: `
    <section class="store-shell" [attr.aria-label]="'فروشگاه دوز' | t">
      <div class="store-tabs" role="tablist" [attr.aria-label]="'دسته‌بندی فروشگاه' | t">
        @for (category of categories; track category.id) {
          <button type="button" role="tab"
            [attr.aria-selected]="tab() === category.id"
            [class.active]="tab() === category.id"
            (click)="selectTab(category.id)">
            <app-dooz-icon [name]="category.icon" />
            <span>{{ category.label | t }}</span>
            <small class="tabular-nums">{{ n(countOwned(category.id)) }}/{{ n(countTotal(category.id)) }}</small>
          </button>
        }
      </div>

      <!-- Wallet & Collection Progress Hero Card -->
      <div class="store-hero">
        <div class="hero-top">
          <div class="wallet-pill">
            <span class="wallet-ico"><app-dooz-icon name="coin" /></span>
            <div class="wallet-copy">
              <span>{{ 'موجودی سکه' | t }}</span>
              <strong class="tabular-nums">{{ n(coins.balance()) }}</strong>
            </div>
          </div>
          <button type="button" class="collection-pill" (click)="onSecretHeaderTap()">
            <app-dooz-icon name="sparkle" />
            <span>{{ '{0} از {1} آیتم باز شده' | t: [n(store.collectionProgress().unlocked), n(store.collectionProgress().total)] }}</span>
          </button>
        </div>

        <div class="progress-wrap">
          <div
            class="progress-fill"
            [style.width.%]="store.collectionProgress().total ? (store.collectionProgress().unlocked / store.collectionProgress().total) * 100 : 0"
          ></div>
        </div>

        <!-- Daily Login Reward Strip -->
        <div class="daily-bar">
          <div class="daily-info">
            <span class="daily-ico"><app-dooz-icon name="gift" /></span>
            <div>
              <strong>{{ 'پاداش روزانه (روز {0} از ۷)' | t: [n(coins.nextDailyDay())] }}</strong>
              <span>{{ coins.canClaimDaily() ? ('امروز +{0} سکه آمادهٔ دریافت است' | t: [n(coins.nextDailyAmount())]) : ('پاداش امروز دریافت شد؛ فردا برگرد!' | t) }}</span>
            </div>
          </div>
          <button
            type="button"
            class="daily-btn"
            [disabled]="!coins.canClaimDaily()"
            (click)="claimDaily()"
          >
            {{ coins.canClaimDaily() ? ('+{0} دریافت' | t: [n(coins.nextDailyAmount())]) : ('دریافت شد' | t) }}
          </button>
        </div>
      </div>

      <!-- Clear Coin & Scoring Calculation Guide -->
      <details class="econ-guide">
        <summary>
          <span class="econ-guide-title"><app-dooz-icon name="help" />{{ 'راهنمای محاسبهٔ سکه و ستاره‌ها' | t }}</span>
          <app-dooz-icon name="chevron" class="econ-chev" />
        </summary>
        <div class="econ-guide-body">
          <div class="econ-row">
            <strong>{{ 'ضریب نوع بازی' | t }}</strong>
            <span>{{ '۳ تایی (×۰.۳) · ۹ تایی (×۱) · ۱۲ تایی (×۱.۵)' | t }}</span>
          </div>
          <div class="econ-row">
            <strong>{{ 'ستاره و جریمهٔ کمک' | t }}</strong>
            <span>{{ '۰ کمک: ۳★ (۱۰۰٪) · ۱–۲ کمک: ۲★ (۷۰٪) · ۳+ کمک: ۱★ (۴۰٪)' | t }}</span>
          </div>
          <div class="econ-row">
            <strong>{{ 'ارتقای ستاره' | t }}</strong>
            <span>{{ 'اگر همان حریف را بعداً با کمک کمتر ببری، اختلاف سکه اضافه می‌شود.' | t }}</span>
          </div>
          <div class="econ-row">
            <strong>{{ 'درآمد روزانه و تبلیغ' | t }}</strong>
            <span>{{ 'ورود ۷ روزه (۱۰ تا ۷۰ سکه) · دستاوردها · تبلیغ ۲ برابری (تا ۳ بار در روز)' | t }}</span>
          </div>
        </div>
      </details>

      @if (ads.hasRewarded()) {
        <app-ad-slot
          slotId="store-rewarded-coins"
          variant="rewarded"
          badgeText="تبلیغ جایزه‌دار"
          title="سکه هدیه با تماشای تبلیغ"
          subtitle="با تماشای کامل تبلیغ، روزی یک بار ۲۵ سکه بگیر."
          [ctaLabel]="storeAdClaimed() ? 'امروز دریافت شد' : ads.isShowingRewarded() ? 'در حال باز کردن تبلیغ…' : '+۲۵ سکه هدیه'"
          [disabled]="storeAdClaimed() || ads.isShowingRewarded()"
          [dismissible]="false"
          (action)="claimStoreAdBonus()"
        />
        @if (adFeedback(); as message) {
          <p class="store-feedback" role="status">{{ message }}</p>
        }
      }

      @if (store.qaUnlocked()) {
        <section class="qa-toolbar" [attr.aria-label]="'ابزار تست توسعه‌دهنده' | t">
          <div class="qa-toolbar-head">
            <strong>{{ 'پنل تست مخفی (موقتی و درون‌حافظه‌ای)' | t }}</strong>
            <button type="button" class="clear-btn" (click)="store.lockQa()">{{ 'خروج از تست' | t }}</button>
          </div>
          <div class="qa-actions">
            <button type="button" class="qa-btn" (click)="runQaAction('unlockEverything')">{{ 'باز کردن همه برای تست' | t }}</button>
            <button type="button" class="qa-btn" (click)="runQaAction('coins500')">{{ '+۵۰۰ سکه' | t }}</button>
            <button type="button" class="qa-btn" (click)="runQaAction('coins2000')">{{ '+۲۰۰۰ سکه' | t }}</button>
            <button type="button" class="qa-btn" (click)="runQaAction('bots3')">{{ 'باز کردن ۱۰ حریف ۳×۳' | t }}</button>
            <button type="button" class="qa-btn" (click)="runQaAction('beat9')">{{ 'برد کل حریف‌های ۹ تایی' | t }}</button>
            <button type="button" class="qa-btn" (click)="runQaAction('beat12')">{{ 'برد کل حریف‌های ۱۲ تایی' | t }}</button>
            <button type="button" class="qa-btn" (click)="runQaAction('unlockAll')">{{ 'باز کردن همه آیتم‌ها' | t }}</button>
            <button type="button" class="qa-btn" (click)="runQaAction('toggle12')">
              {{ twelveBilling.canPlay() ? ('بستن تست ۱۲ تایی' | t) : ('باز کردن تست ۱۲ تایی' | t) }}
            </button>
            <button type="button" class="qa-btn" (click)="runQaAction('nextDay')">{{ 'شبیه‌سازی روز بعد پاداش' | t }}</button>
            <button type="button" class="qa-btn qa-danger" (click)="runQaAction('reset')">{{ 'ریست کامل تست' | t }}</button>
          </div>
        </section>
      }

      @if (feedback()) {
        <p class="store-feedback" role="status">{{ feedback() | t }}</p>
      }

      @if (tab() === 'avatar') {
      <p class="sr-only" role="status">{{ avatarAnnouncement() | t }}</p>
      <dialog #avatarUnlockDialog class="game-dialog avatar-unlock-dialog"
        aria-labelledby="avatar-unlock-title" aria-describedby="avatar-unlock-reason">
        <h2 id="avatar-unlock-title">{{ 'باز کردن آواتار' | t }}</h2>
        <p id="avatar-unlock-reason">{{ avatarUnlockReason() }}</p>
        <div class="assist-dialog-actions">
          <button type="button" class="assist-confirm" autofocus (click)="avatarUnlockDialog.close()">{{ 'متوجه شدم' | t }}</button>
        </div>
      </dialog>
      <div class="avatar-grid">
        @for (item of visibleItems(); track item.id; let index = $index) {
          @let access = store.getItemAccess(item);
          @let equipped = access.status === 'equipped';
          @let unlocked = equipped || access.status === 'owned';
          @let priced = !unlocked && item.price > 0;
          @let unavailable = !unlocked && !access.canBuy;
          @let milestone = access.status === 'locked_milestone';
          <button type="button" class="avatar-tile"
            [class.selected]="equipped"
            [class.locked]="unavailable"
            [attr.data-item-id]="item.id"
            [attr.aria-label]="priced
              ? ('خرید آواتار کارتونی {0} با {1} سکه' | t: [n(index + 1), n(item.price)])
              : ('آواتار کارتونی {0}' | t: [n(index + 1)])"
            [attr.aria-pressed]="unlocked ? equipped : null"
            [attr.aria-haspopup]="unavailable ? 'dialog' : null"
            [attr.aria-description]="milestone ? (item.subtitle | t) : null"
            (click)="activateAvatar(item, avatarUnlockDialog)">
            <img class="thumb-avatar" [src]="avatarSrc(item.assetId)" alt="" width="68" height="68" loading="lazy" />
            @if (unavailable) {
              <span class="avatar-lock" aria-hidden="true"><app-dooz-icon name="lock" /></span>
            }
            @if (priced) {
              <span class="avatar-price tabular-nums" aria-hidden="true">
                <app-dooz-icon name="coin" />{{ n(item.price) }}
              </span>
            } @else if (milestone) {
              <span class="avatar-requirement">{{ item.subtitle | t }}</span>
            }
          </button>
        }
      </div>
      } @else {
      <div class="items-grid">
        @for (item of visibleItems(); track item.id) {
          @let access = store.getItemAccess(item);
          <article
            class="item-card"
            tabindex="-1"
            [attr.data-item-id]="item.id"
            [class.equipped]="access.status === 'equipped'"
          >
            <div class="item-head">
              <span class="tier-badge" [class]="'tier-' + item.tier">{{ tierLabel(item.tier) | t }}</span>
              <span class="theme-chip">{{ item.themeName | t }}</span>
            </div>

            <div
              class="item-thumb"
              [class.thumb-rich]="item.tier === 'rare' || item.tier === 'special' || item.tier === 'milestone'"
              [style.background]="item.category === 'piece' ? 'radial-gradient(circle at 50% 35%, ' + item.palette.boardAccent + '26, ' + item.palette.boardBg + ')' : null"
            >
              @if (item.category === 'piece') {
                <div class="thumb-pair">
                  <svg appPieceSvg player="X" [style]="asPiece(item)" class="thumb-svg"></svg>
                  <svg appPieceSvg player="O" [style]="asPiece(item)" class="thumb-svg"></svg>
                </div>
              } @else {
                <svg
                  viewBox="0 0 80 80"
                  class="thumb-board-svg"
                  aria-hidden="true"
                >
                  <rect x="2" y="2" width="76" height="76" rx="12" [attr.fill]="item.palette.boardBg" [attr.stroke]="item.palette.boardAccent" stroke-width="2.5" />
                  <rect x="7" y="7" width="66" height="66" rx="8" fill="none" stroke="rgba(255,255,255,0.16)" stroke-width="1" />
                  <rect x="12" y="12" width="16" height="16" rx="3.5" fill="rgba(255,255,255,0.08)" [attr.stroke]="item.palette.boardAccent" stroke-opacity="0.35" stroke-width="0.9" />
                  <rect x="32" y="12" width="16" height="16" rx="3.5" fill="rgba(255,255,255,0.05)" [attr.stroke]="item.palette.boardAccent" stroke-opacity="0.25" stroke-width="0.9" />
                  <rect x="52" y="12" width="16" height="16" rx="3.5" fill="rgba(255,255,255,0.08)" [attr.stroke]="item.palette.boardAccent" stroke-opacity="0.35" stroke-width="0.9" />
                  <rect x="12" y="32" width="16" height="16" rx="3.5" fill="rgba(255,255,255,0.05)" [attr.stroke]="item.palette.boardAccent" stroke-opacity="0.25" stroke-width="0.9" />
                  <rect x="32" y="32" width="16" height="16" rx="3.5" fill="rgba(255,255,255,0.1)" [attr.stroke]="item.palette.winLineHex" stroke-opacity="0.6" stroke-width="1" />
                  <rect x="52" y="32" width="16" height="16" rx="3.5" fill="rgba(255,255,255,0.05)" [attr.stroke]="item.palette.boardAccent" stroke-opacity="0.25" stroke-width="0.9" />
                  <rect x="12" y="52" width="16" height="16" rx="3.5" fill="rgba(255,255,255,0.05)" [attr.stroke]="item.palette.boardAccent" stroke-opacity="0.25" stroke-width="0.9" />
                  <rect x="32" y="52" width="16" height="16" rx="3.5" fill="rgba(255,255,255,0.08)" [attr.stroke]="item.palette.boardAccent" stroke-opacity="0.35" stroke-width="0.9" />
                  <rect x="52" y="52" width="16" height="16" rx="3.5" fill="rgba(255,255,255,0.1)" [attr.stroke]="item.palette.winLineHex" stroke-opacity="0.6" stroke-width="1" />
                  <g [attr.stroke]="item.palette.xHex" stroke-width="2.4" stroke-linecap="round">
                    <line x1="16" y1="16" x2="24" y2="24" /><line x1="24" y1="16" x2="16" y2="24" />
                    <line x1="36" y1="36" x2="44" y2="44" /><line x1="44" y1="36" x2="36" y2="44" />
                    <line x1="56" y1="56" x2="64" y2="64" /><line x1="64" y1="56" x2="56" y2="64" />
                  </g>
                  <circle cx="60" cy="20" r="4.5" fill="none" [attr.stroke]="item.palette.oHex" stroke-width="2.4" />
                  <circle cx="40" cy="60" r="4.5" fill="none" [attr.stroke]="item.palette.oHex" stroke-width="2.4" />
                  <line x1="15" y1="15" x2="65" y2="65" [attr.stroke]="item.palette.winLineHex" stroke-width="2.6" stroke-linecap="round" opacity="0.78" />
                </svg>
              }
            </div>

            <h4>{{ item.name | t }}</h4>
            @if (item.subtitle) {
              <p class="item-sub">{{ item.subtitle | t }}</p>
            }

            <div class="item-actions">
              @if (access.status === 'equipped') {
                <span class="status-equipped"><app-dooz-icon name="check" />{{ 'در حال استفاده' | t }}</span>
              } @else if (access.status === 'owned') {
                <button type="button" class="btn-equip" (click)="equip(item)">
                  {{ 'انتخاب و استفاده' | t }}
                </button>
              } @else if (access.status === 'locked_price') {
                <button
                  type="button"
                  class="btn-buy"
                  [disabled]="!access.canBuy"
                  (click)="buy(item)"
                >
                  <app-dooz-icon name="coin" />
                  {{ '{0} سکه · خرید' | t: [n(item.price)] }}
                </button>
              } @else {
                <div class="lock-reason">
                  <app-dooz-icon name="lock" />
                  <span>{{ access.lockText }}</span>
                </div>
              }
            </div>
          </article>
        }
      </div>
      }

    </section>
  `,
  styles: `
    :host { display: block; }
    .store-tabs {
      display: grid;
      grid-template-columns: repeat(3, minmax(0, 1fr));
      gap: 6px;
    }
    .store-tabs button {
      display: grid;
      grid-template-columns: auto minmax(0, 1fr);
      align-items: center;
      justify-items: start;
      gap: 2px 6px;
      min-height: 60px;
      padding: 8px clamp(6px, 2vw, 14px);
      border: 1px solid var(--line);
      border-radius: 14px;
      background: var(--surface);
      color: var(--ink);
      font-size: 13px;
      font-weight: 800;
      line-height: 1.35;
      text-align: start;
      overflow-wrap: anywhere;
    }
    .store-tabs button:hover { border-color: var(--accent); }
    .store-tabs button:focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; }
    .store-tabs app-dooz-icon {
      grid-row: span 2;
      width: 19px;
      height: 19px;
      color: var(--accent);
    }
    .store-tabs small {
      grid-column: 2;
      padding: 1px 5px;
      border-radius: 6px;
      background: var(--canvas);
      color: var(--muted);
      font-size: 10px;
    }
    .store-tabs button.active {
      border-color: var(--accent);
      background: #155e91;
      color: #fff;
    }
    .store-tabs button.active app-dooz-icon, .store-tabs button.active small { color: inherit; }
    .store-tabs button.active small { background: rgb(255 255 255 / 16%); }
    .avatar-unlock-dialog { padding: 20px; }
    .avatar-unlock-dialog h2 { font-size: 1.125rem; font-weight: 800; }
    .avatar-unlock-dialog p { margin-block: 8px 12px; line-height: 1.7; }
    .avatar-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(78px, 1fr));
      gap: 6px;
    }
    .avatar-tile {
      position: relative;
      display: grid;
      align-self: start;
      place-items: center;
      gap: 5px;
      min-height: 84px;
      padding: 6px;
      border-radius: 14px;
    }
    .avatar-tile:hover, .avatar-tile.selected {
      background: var(--soft);
    }
    .avatar-tile:focus-visible {
      outline: 2px solid var(--accent);
      outline-offset: -2px;
    }
    .avatar-tile .thumb-avatar {
      width: 68px;
      height: auto;
      max-width: 100%;
      border-radius: 50%;
      object-fit: cover;
    }
    .avatar-tile.selected .thumb-avatar {
      outline: 2px solid var(--accent);
      outline-offset: 2px;
    }
    .avatar-tile.locked .thumb-avatar { opacity: .5; }
    .avatar-lock {
      position: absolute;
      inset-block-start: 4px;
      inset-inline-end: calc(50% - 35px);
      display: grid;
      place-items: center;
      width: 20px;
      height: 20px;
      border: 1px solid var(--line);
      border-radius: 50%;
      background: var(--surface);
      color: var(--ink);
    }
    .avatar-lock app-dooz-icon { width: 12px; height: 12px; }
    .avatar-price {
      position: absolute;
      inset-block-end: 2px;
      display: flex;
      align-items: center;
      gap: 3px;
      min-height: 19px;
      padding-inline: 5px;
      border: 1px solid var(--line);
      border-radius: 999px;
      background: var(--surface);
      color: var(--ink);
      font-size: 11px;
      font-weight: 800;
    }
    .avatar-price app-dooz-icon { width: 13px; height: 13px; color: var(--gold); }
    .avatar-requirement {
      width: 100%;
      padding: 3px 4px;
      border: 1px solid var(--line);
      border-radius: 8px;
      background: var(--surface);
      color: var(--ink);
      font-size: 11px;
      font-weight: 750;
      line-height: 1.5;
      text-align: center;
    }
  `,
})
export class StorePanel {
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  readonly i18n = inject(I18n);
  readonly n = this.i18n.digits;
  readonly catalog = inject(ItemCatalog);
  readonly coins = inject(CoinService);
  readonly ads = inject(AdiveryAds);
  readonly store = inject(StoreService);
  readonly twelveBilling = inject(TwelveBilling);
  private readonly playTimer = inject(PlayTimerService);
  private readonly sound = inject(SoundFx);


  readonly tab = model<ItemCategory>('piece');
  readonly returnItem = input<string | null>(null);
  protected readonly categories = [
    { id: 'avatar', label: 'آواتار', icon: 'profile' },
    { id: 'piece', label: 'مهره', icon: 'diamond' },
    { id: 'board', label: 'صفحه', icon: 'grid' },
  ] as const;

  constructor() {
    afterNextRender(() => {
      const itemId = this.returnItem();
      if (!itemId) {
        const view = this.host.nativeElement.ownerDocument.defaultView;
        if (view?.scrollY) view.scrollTo({ top: 0 });
        return;
      }
      const cards = this.host.nativeElement.querySelectorAll<HTMLElement>('[data-item-id]');
      Array.from(cards).find(card => card.dataset['itemId'] === itemId)?.focus();
    });
  }
  readonly feedback = signal<string | null>(null);
  protected readonly avatarAnnouncement = signal<string | null>(null);
  protected readonly avatarUnlockReason = signal('');
  readonly adFeedback = signal<string | null>(null);
  readonly storeAdKey = computed(() => `store-ad-${this.coins.today()}`);
  readonly storeAdClaimed = computed(() =>
    this.coins.wallet().claimedRewardedAdRounds.includes(this.storeAdKey()),
  );
  private secretTapCount = 0;
  private secretLastTapMs = 0;

  readonly visibleItems = computed(() => {
    const items = this.catalog.byCategory(this.tab());
    const tierOrder: Record<ItemTier, number> = { starter: 0, common: 1, rare: 2, special: 3, milestone: 4 };
    return [...items].sort((a, b) => {
      const tDiff = tierOrder[a.tier] - tierOrder[b.tier];
      if (tDiff !== 0) return tDiff;
      if (a.price !== b.price) return a.price - b.price;
      const aBot = a.unlockCondition.type === 'bot' ? (a.unlockCondition.variant === 'TWELVE' ? 100 : 0) + a.unlockCondition.botIndex : 0;
      const bBot = b.unlockCondition.type === 'bot' ? (b.unlockCondition.variant === 'TWELVE' ? 100 : 0) + b.unlockCondition.botIndex : 0;
      return aBot - bBot;
    });
  });
  async claimStoreAdBonus(): Promise<void> {
    if (!this.ads.hasRewarded() || this.ads.isShowingRewarded() || this.storeAdClaimed()) return;
    const claimId = this.storeAdKey();
    this.adFeedback.set(null);
    this.playTimer.pauseFor('ad');
    try {
      const status = await this.ads.showRewarded();
      if (status !== 'rewarded') {
        this.adFeedback.set(this.i18n.text(status === 'dismissed'
          ? 'برای دریافت سکه، تماشای تبلیغ را کامل کنید.'
          : status === 'limit' ? 'سقف نمایش تبلیغ امروز پر شده است.' : 'تبلیغ فعلاً در دسترس نیست. دوباره امتحان کنید.'));
        return;
      }
      const bonus = this.coins.claimRewardedAdBonus(claimId, 25);
      if (bonus > 0) {
        this.sound.playCoinReward();
        this.adFeedback.set(this.i18n.text('{0} سکه به کیف پول اضافه شد.', [this.n(bonus)]));
      }
    } finally {
      this.playTimer.resumeFrom('ad');
    }
  }

  onSecretHeaderTap(): void {
    const now = Date.now();
    this.secretTapCount = now - this.secretLastTapMs <= 1800 ? this.secretTapCount + 1 : 1;
    this.secretLastTapMs = now;
    if (this.secretTapCount >= 7) {
      this.secretTapCount = 0;
      this.store.openQaPanel();
    }
  }

  runQaAction(action: 'unlockEverything' | 'coins500' | 'coins2000' | 'bots3' | 'beat9' | 'beat12' | 'unlockAll' | 'toggle12' | 'nextDay' | 'reset'): void {
    this.sound.playClick();
    switch (action) {
      case 'unlockEverything':
        this.store.qaUnlockAllForTest();
        this.feedback.set('همهٔ بخش‌ها، ۱۲ خانه‌ای، ۵۰۰۰ سکه، حریف‌ها و آیتم‌ها برای تست باز شدند.');
        break;
      case 'coins500':
        this.store.qaGrantCoins(500);
        this.feedback.set('+۵۰۰ سکه تست اضافه شد.');
        break;
      case 'coins2000':
        this.store.qaGrantCoins(2000);
        this.feedback.set('+۲۰۰۰ سکه تست اضافه شد.');
        break;
      case 'bots3':
        this.store.qaUnlockAllThreeBots();
        this.feedback.set('همهٔ ۱۰ حریف ۳×۳ باز شدند.');
        break;
      case 'beat9':
        this.store.qaBeatAllBots('NINE');
        this.feedback.set('همهٔ حریف‌های ۹ خانه‌ای شکست‌خورده علامت خوردند.');
        break;
      case 'beat12':
        this.store.qaBeatAllBots('TWELVE');
        this.feedback.set('همهٔ حریف‌های ۱۲ خانه‌ای شکست‌خورده علامت خوردند.');
        break;
      case 'unlockAll':
        this.store.qaUnlockAllItems();
        this.feedback.set('تمام آیتم‌های فروشگاه برای تست باز شدند.');
        break;
      case 'toggle12': {
        const next = !this.twelveBilling.canPlay();
        this.store.qaToggleTwelve(next);
        this.feedback.set(next ? 'آزمایش ۱۲ خانه‌ای فعال شد.' : 'آزمایش ۱۲ خانه‌ای بسته شد.');
        break;
      }
      case 'nextDay':
        this.store.qaAdvanceDaily();
        this.feedback.set('تاریخ پاداش روزانه به دیروز منتقل شد؛ اکنون پاداش روز بعد قابل دریافت است.');
        break;
      case 'reset':
        this.store.qaResetAll();
        this.feedback.set('کیف‌پول، آیتم‌ها و دسترسی تست به حالت اولیه بازنشانی شد.');
        break;
    }
  }

  selectTab(next: ItemCategory): void {
    this.sound.playClick();
    this.tab.set(next);
  }

  countOwned(category: ItemCategory): number {
    return this.catalog.byCategory(category).filter((item) => this.store.isOwned(item.id)).length;
  }

  countTotal(category: ItemCategory): number {
    return this.catalog.byCategory(category).length;
  }

  tierLabel(tier: ItemTier): string {
    switch (tier) {
      case 'starter':
        return 'رایگان';
      case 'common':
        return 'معمولی';
      case 'rare':
        return 'کمیاب';
      case 'special':
        return 'ویژه';
      case 'milestone':
        return 'دستاورد';
    }
  }

  protected readonly avatarSrc = cartoonAvatarUrl;

  protected activateAvatar(item: StoreItem, unlockDialog: HTMLDialogElement): void {
    const access = this.store.getItemAccess(item);
    if (access.status === 'owned') {
      this.equip(item);
    } else if (access.canBuy) {
      this.buy(item);
    } else if (access.status !== 'equipped') {
      this.avatarUnlockReason.set(access.status === 'locked_price'
        ? this.i18n.text('برای خرید این آواتار {0} سکهٔ دیگر لازم داری.', [this.n(item.price - this.coins.balance())])
        : this.i18n.text(access.lockText));
      unlockDialog.showModal();
    }
  }

  asPiece(item: StoreItem): PieceStyle {
    return item.assetId as PieceStyle;
  }

  claimDaily(): void {
    const earned = this.coins.claimDailyReward();
    if (earned > 0) {
      const streakDay = this.coins.wallet().dailyStreakDay;
      if (streakDay >= 3) this.store.grantAchievement('daily_3');
      if (streakDay >= 7) this.store.grantAchievement('daily_7');
      this.sound.playCoinReward();
      this.feedback.set(`+${this.n(earned)} سکهٔ پاداش روزانه دریافت شد!`);
    }
  }

  buy(item: StoreItem): void {
    const res = this.store.buyItem(item.id);
    if (res.ok) {
      this.playTimer.recordUnlockedItemInSession(item.id);
      this.sound.playUnlock();
    }
    if (item.category === 'avatar' && res.ok) {
      this.avatarAnnouncement.set(res.message);
    } else {
      this.feedback.set(res.message);
    }
  }

  equip(item: StoreItem): void {
    if (this.store.equipItem(item.id)) {
      this.sound.playClick();
      if (item.category === 'avatar') {
        this.avatarAnnouncement.set('آواتار کارتونی انتخاب شد.');
      } else {
        this.feedback.set(`«${item.name}» انتخاب شد.`);
      }
    }
  }
}
