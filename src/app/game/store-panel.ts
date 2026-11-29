import { ChangeDetectionStrategy, Component, computed, inject, output, signal } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { I18n, TranslatePipe } from '../i18n';
import { AdSlotComponent } from '../ui/ad-slot';
import { DoozIcon } from '../ui/dooz-icon';
import { cartoonAvatarUrl, CartoonAvatar } from './avatar';
import { CoinService } from './coin.service';
import { DoozBoard } from './dooz-board';
import { DoozPieceSvg } from './dooz-piece-svg';
import { BoardTheme, CellValue, PieceStyle } from './dooz.types';
import { ItemCategory, ItemTier } from './economy.config';
import { ItemCatalog, StoreItem } from './item-catalog';
import { PlayerStats } from './player-stats';
import { SoundFx } from './sound-fx';
import { StoreService } from './store.service';
import { TwelveBilling } from './twelve-billing';

@Component({
  selector: 'app-store-panel',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [TranslatePipe, ReactiveFormsModule, DoozIcon, DoozBoard, DoozPieceSvg, AdSlotComponent],
  template: `
    <section class="store-shell" [attr.aria-label]="'فروشگاه دوز' | t">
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

      <!-- Rewarded Video Ad Placement in Store -->
      <app-ad-slot
        slotId="store-rewarded-coins"
        variant="rewarded"
        badgeText="تبلیغ جایزه‌دار"
        networkHint="Rewarded Ad"
        title="سکه رایگان با تماشای تبلیغ کوتاه"
        subtitle="یک ویدیوی کوتاه ببین و بدون نیاز به پرداخت، سکه هدیه بگیر."
        [ctaLabel]="storeAdClaimed() ? 'امروز دریافت شد' : '+۲۵ سکه هدیه'"
        [disabled]="storeAdClaimed()"
        [dismissible]="false"
        (action)="claimStoreAdBonus()"
      />

      @if (store.qaPromptOpen()) {
        <form class="qa-gate" (submit)="$event.preventDefault(); submitQaCode()">
          <div class="qa-gate-head">
            <strong>{{ 'حالت تست توسعه‌دهنده' | t }}</strong>
            <button type="button" class="clear-btn" (click)="store.closeQaPrompt()">{{ 'بستن' | t }}</button>
          </div>
          <div class="qa-gate-row">
            <input
              type="password"
              autocomplete="off"
              [formControl]="qaCodeControl"
              [placeholder]="'کد مخفی تست را وارد کن' | t"
              [attr.aria-label]="'کد مخفی تست' | t"
            />
            <button type="submit" class="daily-btn">{{ 'ورود' | t }}</button>
          </div>
          @if (qaError()) {
            <p class="qa-error" role="alert">{{ qaError()! | t }}</p>
          }
        </form>
      }

      @if (store.qaUnlocked()) {
        <section class="qa-toolbar" [attr.aria-label]="'ابزار تست توسعه‌دهنده' | t">
          <div class="qa-toolbar-head">
            <strong>{{ 'پنل تست مخفی (موقتی و درون‌حافظه‌ای)' | t }}</strong>
            <button type="button" class="clear-btn" (click)="store.lockQa()">{{ 'خروج از تست' | t }}</button>
          </div>
          <div class="qa-actions">
            <button type="button" class="qa-btn" (click)="runQaAction('coins500')">{{ '+۵۰۰ سکه' | t }}</button>
            <button type="button" class="qa-btn" (click)="runQaAction('coins2000')">{{ '+۲۰۰۰ سکه' | t }}</button>
            <button type="button" class="qa-btn" (click)="runQaAction('bots3')">{{ 'باز کردن ۱۰ ربات ۳×۳' | t }}</button>
            <button type="button" class="qa-btn" (click)="runQaAction('beat9')">{{ 'برد کل ربات‌های ۹ تایی' | t }}</button>
            <button type="button" class="qa-btn" (click)="runQaAction('beat12')">{{ 'برد کل ربات‌های ۱۲ تایی' | t }}</button>
            <button type="button" class="qa-btn" (click)="runQaAction('unlockAll')">{{ 'باز کردن همه آیتم‌ها' | t }}</button>
            <button type="button" class="qa-btn" (click)="runQaAction('toggle12')">
              {{ twelveBilling.canPlay() ? ('بستن تست ۱۲ تایی' | t) : ('باز کردن تست ۱۲ تایی' | t) }}
            </button>
            <button type="button" class="qa-btn" (click)="runQaAction('nextDay')">{{ 'شبیه‌سازی روز بعد پاداش' | t }}</button>
            <button type="button" class="qa-btn qa-danger" (click)="runQaAction('reset')">{{ 'ریست کامل تست' | t }}</button>
          </div>
        </section>
      }

      <!-- On-Demand Live Preview Modal (Zero-Scroll Store: only opens when user taps Preview) -->
      @if (store.previewItem(); as pv) {
        <div class="preview-modal-backdrop" (click)="store.stopPreview()" aria-hidden="true"></div>
        <div class="preview-modal" role="dialog" aria-modal="true" [attr.aria-label]="'پیش‌نمایش زنده' | t">
          <div class="preview-meta">
            <div>
              <span class="preview-tag">{{ 'پیش‌نمایش زنده' | t }}</span>
              <h3>{{ pv.name | t }}</h3>
            </div>
            <div class="preview-actions">
              <button type="button" class="trial-btn" (click)="launchTrial.emit(pv)">
                <app-dooz-icon name="play" />
                {{ 'بازی امتحانی' | t }}
              </button>
              <button type="button" class="clear-btn" (click)="store.stopPreview()">
                {{ 'بستن' | t }}
              </button>
            </div>
          </div>
          <div class="preview-stage">
            <div class="preview-board-wrap">
              <app-dooz-board
                [board]="previewBoard()"
                currentTurn="X"
                [theme]="activePreviewBoard()"
                [pieceStyle]="activePreviewPiece()"
                [colorMode]="stats.colorMode()"
                [showCellNumbers]="false"
                [disabled]="false"
                (cellSelected)="onPreviewCellClick($event)"
              />
            </div>
            <div class="preview-avatar-box">
              <div class="avatar-ring">
                <img [src]="avatarSrc(activePreviewAvatar())" alt="" width="72" height="72" />
              </div>
              <span>{{ 'آواتار نمایشی' | t }}</span>
            </div>
          </div>
        </div>
      }

      <!-- Category Tabs: Avatar | Piece | Board -->
      <div class="store-tabs" role="tablist">
        <button
          type="button"
          role="tab"
          [attr.aria-selected]="tab() === 'avatar'"
          [class.active]="tab() === 'avatar'"
          (click)="selectTab('avatar')"
        >
          <span>{{ 'آواتار' | t }}</span>
          <small class="tabular-nums">{{ n(countOwned('avatar')) }}/{{ n(countTotal('avatar')) }}</small>
        </button>
        <button
          type="button"
          role="tab"
          [attr.aria-selected]="tab() === 'piece'"
          [class.active]="tab() === 'piece'"
          (click)="selectTab('piece')"
        >
          <span>{{ 'مهره' | t }}</span>
          <small class="tabular-nums">{{ n(countOwned('piece')) }}/{{ n(countTotal('piece')) }}</small>
        </button>
        <button
          type="button"
          role="tab"
          [attr.aria-selected]="tab() === 'board'"
          [class.active]="tab() === 'board'"
          (click)="selectTab('board')"
        >
          <span>{{ 'صفحه' | t }}</span>
          <small class="tabular-nums">{{ n(countOwned('board')) }}/{{ n(countTotal('board')) }}</small>
        </button>
      </div>

      @if (tab() === 'avatar') {
        <div class="avatar-subfilters" role="tablist" [attr.aria-label]="'دسته‌بندی آواتارها' | t">
          @for (f of avatarFilters; track f.id) {
            <button
              type="button"
              role="tab"
              class="subfilter-chip"
              [class.active]="avatarFilter() === f.id"
              [attr.aria-selected]="avatarFilter() === f.id"
              (click)="avatarFilter.set(f.id)"
            >
              {{ f.label | t }}
            </button>
          }
        </div>
      }

      @if (feedback()) {
        <p class="store-feedback" role="status">{{ feedback() }}</p>
      }

      <!-- Items Grid -->
      <div class="items-grid">
        @for (item of visibleItems(); track item.id) {
          @let access = store.getItemAccess(item);
          <article
            class="item-card"
            [class.equipped]="access.status === 'equipped'"
            [class.previewing]="store.previewItem()?.id === item.id"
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
              @if (item.category === 'avatar') {
                <img
                  [src]="avatarSrc(asAvatar(item))"
                  [alt]="item.name"
                  width="72"
                  height="72"
                  loading="lazy"
                  class="thumb-avatar"
                  [style.border-color]="item.palette.boardAccent"
                />
              } @else if (item.category === 'piece') {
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
            <p class="item-sub">{{ item.subtitle | t }}</p>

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
                <button type="button" class="btn-preview" (click)="preview(item)">
                  {{ 'پیش‌نمایش' | t }}
                </button>
              } @else {
                <div class="lock-reason">
                  <app-dooz-icon name="lock" />
                  <span>{{ access.lockText }}</span>
                </div>
                <button type="button" class="btn-preview" (click)="preview(item)">
                  {{ 'پیش‌نمایش زنده' | t }}
                </button>
              }
            </div>
          </article>
        }
      </div>

      <!-- Native Sponsored Ad Placement at bottom of Store -->
      <app-ad-slot
        slotId="store-footer-native"
        variant="native"
        badgeText="پیشنهاد ویژه تبلیغاتی"
        networkHint="Native Ad"
        title="جایگاه تبلیغ همسان فروشگاه"
        subtitle="نمایش پیشنهادها و اسپانسرهای مرتبط با طراحی هماهنگ با فروشگاه دوز"
        ctaLabel="اطلاعات بیشتر"
      />
    </section>
  `,
  styles: `
    :host { display: block; }
    .store-shell { display: flex; flex-direction: column; gap: 10px; }

    /* Premium Gradient Wallet Hero */
    .store-hero {
      position: relative;
      overflow: hidden;
      padding: 14px;
      border-radius: 20px;
      background: linear-gradient(135deg, #102a43 0%, #1a569c 55%, #2aabee 125%);
      color: #f8fafc;
      box-shadow: 0 12px 28px rgba(26, 134, 216, .26);
      display: flex;
      flex-direction: column;
      gap: 13px;
    }
    .store-hero::after {
      content: '';
      position: absolute;
      inset-block-start: -40px;
      inset-inline-end: -30px;
      width: 150px;
      height: 150px;
      border-radius: 50%;
      background: radial-gradient(circle, rgba(255, 224, 138, .28), transparent 68%);
      pointer-events: none;
    }
    .hero-top { display: flex; align-items: center; justify-content: space-between; gap: 10px; flex-wrap: wrap; position: relative; z-index: 1; }
    .wallet-pill { display: inline-flex; align-items: center; gap: 10px; }
    .wallet-ico {
      width: 44px; height: 44px; display: grid; place-items: center; border-radius: 15px;
      background: rgba(255, 255, 255, .16); color: #ffe08a; backdrop-filter: blur(8px);
    }
    .wallet-ico app-dooz-icon { width: 23px; height: 23px; font-size: 23px; }
    .wallet-copy { display: grid; gap: 1px; }
    .wallet-copy span { font-size: 11px; color: rgba(241, 245, 249, .8); font-weight: 600; }
    .wallet-copy strong { font-size: 24px; line-height: 1.1; font-weight: 900; color: #fff; }
    .collection-pill {
      display: inline-flex; align-items: center; gap: 5px;
      padding: 7px 12px; border-radius: 999px;
      background: rgba(255, 255, 255, .16); color: #fff;
      font-size: 11px; font-weight: 750; backdrop-filter: blur(6px);
      transition: background .15s;
    }
    .collection-pill:hover { background: rgba(255, 255, 255, .24); }
    .collection-pill app-dooz-icon { width: 14px; height: 14px; color: #ffe08a; }

    .progress-wrap {
      width: 100%; height: 7px; border-radius: 999px;
      background: rgba(255, 255, 255, .18); overflow: hidden; position: relative; z-index: 1;
    }
    .progress-fill {
      height: 100%; border-radius: 999px;
      background: linear-gradient(90deg, #ffe08a, #f5b94c);
      transition: width .35s cubic-bezier(.22, 1, .36, 1);
    }

    .daily-bar {
      position: relative; z-index: 1;
      display: flex; align-items: center; justify-content: space-between; gap: 10px;
      padding: 11px 13px; border-radius: 16px;
      background: rgba(15, 26, 36, .28); border: 1px solid rgba(255, 255, 255, .16);
      backdrop-filter: blur(10px);
    }
    .daily-info { display: flex; align-items: center; gap: 10px; min-width: 0; }
    .daily-ico {
      width: 36px; height: 36px; flex: none; display: flex; align-items: center; justify-content: center; border-radius: 12px;
      background: linear-gradient(135deg, #f7b733, #f07a1f); color: #fff;
    }
    .daily-ico app-dooz-icon { width: 18px; height: 18px; }
    .daily-info > div > strong { display: block; font-size: 12.5px; font-weight: 800; color: #fff; }
    .daily-info > div > span { display: block; font-size: 10.5px; color: rgba(226, 232, 240, .86); margin-top: 1px; }
    .daily-btn {
      min-height: 38px; padding: 0 14px; border-radius: 999px;
      background: #fff; color: #0f3c6e; font-size: 11.5px; font-weight: 850; white-space: nowrap;
      box-shadow: 0 4px 12px rgba(0, 0, 0, .18); transition: transform .15s, opacity .15s;
    }
    .daily-btn:active:not(:disabled) { transform: scale(.96); }
    .daily-btn:disabled { opacity: .55; background: rgba(255, 255, 255, .25); color: #fff; box-shadow: none; }

    /* On-Demand Live Preview Modal */
    .preview-modal-backdrop {
      position: fixed; inset: 0; z-index: 55;
      background: rgba(5, 10, 16, .56); backdrop-filter: blur(4px);
    }
    .preview-modal {
      position: fixed; inset: auto 12px 16px; z-index: 60;
      width: min(calc(100% - 24px), 460px); margin: 0 auto;
      padding: 16px; border-radius: 24px; border: 1px solid var(--line);
      background: var(--surface); box-shadow: 0 20px 55px rgba(5, 10, 16, .42);
    }
    @media (min-width: 600px) {
      .preview-modal { inset: 50% auto auto 50%; transform: translate(-50%, -50%); margin: 0; }
    }
    .preview-meta { display: flex; align-items: center; justify-content: space-between; gap: 8px; margin-bottom: 12px; flex-wrap: wrap; }
    .preview-tag {
      display: inline-block; padding: 2px 9px; border-radius: 999px;
      background: var(--soft); color: var(--accent); font-size: 10px; font-weight: 800; margin-bottom: 4px;
    }
    .preview-meta h3 { font-size: 14.5px; font-weight: 850; color: var(--ink); margin: 0; }
    .preview-actions { display: flex; gap: 6px; }
    .trial-btn {
      display: inline-flex; align-items: center; gap: 5px; min-height: 36px; padding: 0 13px; border-radius: 999px;
      background: var(--grad); color: #fff; font-size: 11px; font-weight: 800;
      box-shadow: 0 4px 12px rgba(42, 171, 238, .32);
    }
    .clear-btn {
      min-height: 36px; padding: 0 12px; border-radius: 999px;
      background: var(--soft); color: var(--ink); font-size: 11px; font-weight: 750;
    }
    .preview-stage {
      display: flex; align-items: center; gap: 16px; justify-content: space-between;
      padding: 12px; border-radius: 18px; background: var(--canvas); border: 1px solid var(--line);
    }
    .preview-board-wrap { width: 136px; flex-shrink: 0; }
    .preview-avatar-box { display: flex; flex-direction: column; align-items: center; gap: 8px; flex: 1; font-size: 11px; font-weight: 700; color: var(--muted); }
    .avatar-ring {
      padding: 3px; border-radius: 50%;
      background: conic-gradient(from 210deg, #f9ce34, #ee2a7b, #6228d7, #2aabee, #f9ce34);
      box-shadow: 0 6px 16px rgba(0, 0, 0, .14);
    }
    .preview-avatar-box img {
      display: block; width: 70px; height: 70px; border-radius: 50%;
      border: 3px solid var(--surface); object-fit: cover;
    }

    /* Segmented Tabs */
    .store-tabs {
      display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 4px;
      padding: 5px; border-radius: 18px; background: var(--track);
    }
    .store-tabs button {
      display: flex; align-items: center; justify-content: center; gap: 6px;
      min-height: 44px; border-radius: 14px; font-size: 12px; font-weight: 750; color: var(--muted);
      transition: background .16s, color .16s, box-shadow .16s;
    }
    .store-tabs button small {
      padding: 1px 6px; border-radius: 999px; font-size: 10px;
      background: color-mix(in srgb, var(--muted) 14%, transparent); color: inherit;
    }
    .store-tabs button.active {
      background: var(--surface); color: var(--accent); font-weight: 850;
      box-shadow: 0 2px 8px rgba(0, 0, 0, .1);
    }
    .store-tabs button.active small {
      background: var(--soft); color: var(--accent);
    }

    .avatar-subfilters {
      display: flex; flex-wrap: wrap; gap: 6px; width: 100%;
    }
    .avatar-subfilters::-webkit-scrollbar { display: none; }
    .subfilter-chip {
      flex: none; min-height: 32px; padding: 4px 12px; border-radius: 999px;
      background: var(--surface); border: 1px solid var(--line);
      color: var(--muted); font-size: 11px; font-weight: 750; transition: all .15s;
    }
    .subfilter-chip.active {
      background: var(--grad); color: #fff; border-color: transparent;
      box-shadow: 0 3px 10px rgba(42, 171, 238, .25);
    }

    .store-feedback {
      padding: 10px 14px; border-radius: 14px;
      background: color-mix(in srgb, var(--accent) 12%, var(--surface));
      border: 1px solid color-mix(in srgb, var(--accent) 28%, transparent);
      color: var(--accent); font-size: 12px; font-weight: 750; text-align: center;
    }

    /* Items Grid */
    .items-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 11px; }
    .item-card {
      display: flex; flex-direction: column; gap: 7px; padding: 12px;
      border-radius: 20px; border: 2px solid transparent;
      background: var(--surface); box-shadow: var(--shadow);
      transition: transform .16s ease, border-color .16s ease, box-shadow .16s ease;
    }
    .item-card:hover { transform: translateY(-2px); }
    .item-card.equipped {
      border-color: var(--accent);
      background: color-mix(in srgb, var(--accent) 6%, var(--surface));
    }
    .item-card.previewing { border-color: var(--gold); }
    .item-head { display: flex; align-items: center; justify-content: space-between; gap: 4px; }
    .tier-badge { padding: 3px 8px; border-radius: 999px; font-size: 9.5px; font-weight: 800; }
    .tier-starter { background: color-mix(in srgb, var(--muted) 16%, transparent); color: var(--ink); }
    .tier-common { background: rgba(42, 171, 238, .16); color: #1b8fd6; }
    .tier-rare { background: rgba(124, 92, 252, .18); color: #7c5cfc; }
    .tier-special { background: rgba(245, 185, 76, .22); color: var(--gold); }
    .tier-milestone { background: rgba(31, 169, 113, .18); color: #1fa971; }
    .theme-chip { font-size: 9.5px; font-weight: 650; color: var(--muted); }

    .item-thumb {
      display: grid; place-items: center; height: 76px; border-radius: 13px;
      background: var(--canvas); border: 1px solid var(--line);
      box-shadow: inset 0 1px 8px rgba(0, 0, 0, .08); overflow: hidden;
    }
    .item-thumb.thumb-rich { box-shadow: inset 0 1px 12px rgba(0, 0, 0, .22), 0 4px 12px rgba(0, 0, 0, .1); }
    .thumb-avatar { width: 72px; height: 72px; border-radius: 50%; object-fit: cover; border: 2.5px solid var(--accent); box-shadow: 0 4px 12px rgba(0, 0, 0, .24); }
    .thumb-pair { display: flex; align-items: center; gap: 10px; }
    .thumb-svg { width: 48px; height: 48px; filter: drop-shadow(0 3px 6px rgba(0, 0, 0, .32)); }
    .thumb-board-svg { width: 76px; height: 76px; filter: drop-shadow(0 4px 10px rgba(0, 0, 0, .25)); }

    .item-card h4 { font-size: 13px; font-weight: 850; color: var(--ink); margin: 0; }
    .item-sub { font-size: 10.5px; color: var(--muted); line-height: 1.55; min-height: 30px; margin: 0; }
    .item-actions { margin-top: auto; display: flex; flex-direction: column; gap: 6px; padding-top: 2px; }
    .status-equipped {
      display: inline-flex; align-items: center; justify-content: center; gap: 5px;
      min-height: 36px; border-radius: 12px;
      background: color-mix(in srgb, #1fa971 16%, transparent); color: #1fa971;
      font-size: 11px; font-weight: 850;
    }
    .btn-equip, .btn-buy {
      display: inline-flex; align-items: center; justify-content: center; gap: 5px;
      min-height: 36px; border-radius: 12px; background: var(--grad); color: #fff;
      font-size: 11px; font-weight: 800; padding-inline: 10px;
      box-shadow: 0 4px 10px rgba(42, 171, 238, .25); transition: transform .14s, filter .14s;
    }
    .btn-equip:active, .btn-buy:active:not(:disabled) { transform: scale(.97); }
    .btn-buy:disabled { opacity: .45; box-shadow: none; filter: grayscale(.3); }
    .btn-preview {
      min-height: 32px; border-radius: 10px; background: var(--soft); color: var(--accent);
      font-size: 10.5px; font-weight: 750; transition: filter .14s;
    }
    .btn-preview:hover { filter: brightness(.96); }
    .lock-reason {
      display: flex; align-items: center; gap: 5px; padding: 6px 8px; border-radius: 10px;
      background: color-mix(in srgb, var(--gold) 12%, transparent);
      font-size: 10px; color: var(--gold); font-weight: 750; line-height: 1.45;
    }
    .lock-reason app-dooz-icon { width: 14px; height: 14px; flex-shrink: 0; }

    /* QA Panel */
    .qa-gate, .qa-toolbar {
      padding: 14px; border-radius: 20px; border: 1.5px dashed var(--gold);
      background: color-mix(in srgb, var(--gold) 10%, var(--surface));
      display: flex; flex-direction: column; gap: 10px;
    }
    .qa-gate-head, .qa-toolbar-head { display: flex; align-items: center; justify-content: space-between; gap: 8px; font-size: 12px; }
    .qa-gate-row { display: flex; gap: 8px; }
    .qa-gate-row input {
      flex: 1; min-height: 40px; border-radius: 12px; border: 1px solid var(--line);
      background: var(--canvas); color: var(--ink); padding-inline: 12px; font-size: 12px;
    }
    .qa-error { font-size: 11px; color: var(--danger); font-weight: 700; margin: 0; }
    .qa-actions { display: flex; flex-wrap: wrap; gap: 6px; }
    .qa-btn {
      min-height: 34px; padding: 5px 11px; border-radius: 10px;
      border: 1px solid var(--line); background: var(--surface); color: var(--ink); font-size: 11px; font-weight: 750;
    }
    .qa-btn.qa-danger { color: var(--danger); border-color: color-mix(in srgb, var(--danger) 40%, transparent); }

    @media (orientation: landscape) and (max-height: 540px) {
      .items-grid { grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 9px; }
      .store-hero { padding: 13px 16px; gap: 9px; }
    }
    @media (max-width: 400px) {
      .preview-stage { flex-direction: column; }
      .daily-bar { flex-direction: column; align-items: stretch; }
      .daily-btn { width: 100%; }
    }
  `,
})
export class StorePanel {
  readonly i18n = inject(I18n);
  readonly n = this.i18n.digits;
  readonly catalog = inject(ItemCatalog);
  readonly coins = inject(CoinService);
  readonly store = inject(StoreService);
  readonly stats = inject(PlayerStats);
  readonly twelveBilling = inject(TwelveBilling);
  private readonly sound = inject(SoundFx);

  readonly launchTrial = output<StoreItem>();

  readonly tab = signal<ItemCategory>('piece');
  readonly feedback = signal<string | null>(null);
  readonly storeAdKey = computed(() => `store-ad-${this.coins.today()}`);
  readonly storeAdClaimed = computed(() =>
    this.coins.wallet().claimedRewardedAdRounds.includes(this.storeAdKey()),
  );
  readonly qaCodeControl = new FormControl<string>('', { nonNullable: true });
  readonly qaError = signal<string | null>(null);
  private secretTapCount = 0;
  private secretLastTapMs = 0;
  readonly previewBoard = signal<CellValue[]>(['X', 'O', null, null, 'X', null, 'O', null, null]);

  readonly avatarFilters = [
    { id: 'all', label: 'همه' },
    { id: 'فوتبالیست‌ها', label: 'فوتبالیست‌ها' },
    { id: 'بازیگران و چهره‌ها', label: 'بازیگران' },
    { id: 'شخصیت‌های کارتونی', label: 'کارتونی' },
    { id: 'حیوانات کارتونی', label: 'حیوانات' },
    { id: 'premium', label: 'ویژه و قفل‌دار' },
  ] as const;
  readonly avatarFilter = signal<string>('all');

  readonly visibleItems = computed(() => {
    const items = this.catalog.byCategory(this.tab());
    if (this.tab() !== 'avatar') return items;
    const f = this.avatarFilter();
    if (f === 'all') return items;
    if (f === 'premium') return items.filter((item) => item.tier !== 'starter');
    return items.filter((item) => item.themeName === f);
  });
  readonly activePreviewAvatar = computed<CartoonAvatar>(() => {
    const pv = this.store.previewItem();
    return pv?.category === 'avatar' ? (pv.assetId as CartoonAvatar) : this.store.activeAvatar();
  });
  readonly activePreviewPiece = computed<PieceStyle>(() => {
    const pv = this.store.previewItem();
    return pv?.category === 'piece' ? (pv.assetId as PieceStyle) : this.store.activePieceStyle();
  });
  readonly activePreviewBoard = computed<BoardTheme>(() => {
    const pv = this.store.previewItem();
    return pv?.category === 'board' ? (pv.assetId as BoardTheme) : this.store.activeBoardTheme();
  });

  claimStoreAdBonus(): void {
    if (this.storeAdClaimed()) return;
    const bonus = this.coins.claimRewardedAdBonus(this.storeAdKey(), 25);
    if (bonus > 0) {
      this.sound.playCoinReward();
      this.feedback.set(`+${this.n(bonus)} سکه هدیهٔ تبلیغ به کیف‌پول اضافه شد!`);
    } else {
      this.feedback.set('پاداش تبلیغ امروز قبلاً دریافت شده است.');
    }
  }

  onSecretHeaderTap(): void {
    const now = Date.now();
    this.secretTapCount = now - this.secretLastTapMs <= 1800 ? this.secretTapCount + 1 : 1;
    this.secretLastTapMs = now;
    if (this.secretTapCount >= 7) {
      this.secretTapCount = 0;
      this.qaError.set(null);
      this.qaCodeControl.reset();
      this.store.openQaPrompt();
    }
  }

  submitQaCode(): void {
    const ok = this.store.unlockQa(this.qaCodeControl.value);
    if (!ok) {
      this.qaError.set('کد تست نادرست است.');
      return;
    }
    this.qaError.set(null);
    this.qaCodeControl.reset();
    this.feedback.set('حالت تست مخفی فعال شد.');
  }

  runQaAction(action: 'coins500' | 'coins2000' | 'bots3' | 'beat9' | 'beat12' | 'unlockAll' | 'toggle12' | 'nextDay' | 'reset'): void {
    this.sound.playClick();
    switch (action) {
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
        this.feedback.set('همهٔ ۱۰ ربات ۳×۳ باز شدند.');
        break;
      case 'beat9':
        this.store.qaBeatAllBots('NINE');
        this.feedback.set('همهٔ ربات‌های ۹ خانه‌ای شکست‌خورده علامت خوردند.');
        break;
      case 'beat12':
        this.store.qaBeatAllBots('TWELVE');
        this.feedback.set('همهٔ ربات‌های ۱۲ خانه‌ای شکست‌خورده علامت خوردند.');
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

  avatarSrc(id: CartoonAvatar): string {
    return cartoonAvatarUrl(id);
  }

  asAvatar(item: StoreItem): CartoonAvatar {
    return item.assetId as CartoonAvatar;
  }

  asPiece(item: StoreItem): PieceStyle {
    return item.assetId as PieceStyle;
  }

  onPreviewCellClick(index: number): void {
    this.sound.playMoveX();
    this.previewBoard.update((board) => {
      const next = [...board];
      next[index] = next[index] === null ? 'X' : next[index] === 'X' ? 'O' : null;
      return next;
    });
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

  preview(item: StoreItem): void {
    this.sound.playClick();
    this.store.startPreview(item, false);
    this.feedback.set(`در حال پیش‌نمایش زندهٔ «${item.name}»`);
  }

  buy(item: StoreItem): void {
    const res = this.store.buyItem(item.id);
    if (res.ok) {
      this.sound.playUnlock();
    }
    this.feedback.set(res.message);
  }

  equip(item: StoreItem): void {
    if (this.store.equipItem(item.id)) {
      this.sound.playClick();
      this.feedback.set(`«${item.name}» انتخاب شد.`);
    }
  }
}
