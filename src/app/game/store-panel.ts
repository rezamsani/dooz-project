import { ChangeDetectionStrategy, Component, computed, inject, output, signal } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { I18n, TranslatePipe } from '../i18n';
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
  imports: [TranslatePipe, ReactiveFormsModule, DoozIcon, DoozBoard, DoozPieceSvg],
  template: `
    <section class="store-shell" [attr.aria-label]="'فروشگاه دوز' | t">
      <!-- Wallet & Collection Progress Header -->
      <div class="store-hero">
        <div class="hero-top">
          <div class="wallet-pill">
            <app-dooz-icon name="coin" />
            <span>{{ 'موجودی سکه' | t }}:</span>
            <strong>{{ n(coins.balance()) }}</strong>
          </div>
          <button type="button" class="collection-pill" (click)="onSecretHeaderTap()">
            {{ '{0} از {1} آیتم باز شده' | t: [n(store.collectionProgress().unlocked), n(store.collectionProgress().total)] }}
          </button>
        </div>
        <progress
          [value]="store.collectionProgress().unlocked"
          [max]="store.collectionProgress().total"
          [attr.aria-label]="'پیشرفت کل مجموعه' | t"
        ></progress>

        <!-- Daily Login Reward Strip -->
        <div class="daily-bar">
          <div>
            <strong>{{ 'پاداش روزانه (روز {0} از ۷)' | t: [n(coins.nextDailyDay())] }}</strong>
            <span>{{ coins.canClaimDaily() ? ('امروز +{0} سکه آمادهٔ دریافت است' | t: [n(coins.nextDailyAmount())]) : ('پاداش امروز دریافت شد؛ فردا برگرد!' | t) }}</span>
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

      <!-- Live Preview Stage -->
      <div class="preview-card">
        <div class="preview-meta">
          <div>
            <span class="preview-tag">{{ store.previewItem() ? ('پیش‌نمایش زنده' | t) : ('چیدمان فعال فعلی' | t) }}</span>
            <h3>{{ store.previewItem()?.name || ('نمای زندهٔ میز بازی' | t) }}</h3>
          </div>
          @if (store.previewItem(); as pv) {
            <div class="preview-actions">
              <button type="button" class="trial-btn" (click)="launchTrial.emit(pv)">
                <app-dooz-icon name="play" />
                {{ 'بازی امتحانی' | t }}
              </button>
              <button type="button" class="clear-btn" (click)="store.stopPreview()">
                {{ 'بستن' | t }}
              </button>
            </div>
          }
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
            <img [src]="avatarSrc(activePreviewAvatar())" alt="" width="72" height="72" />
            <span>{{ 'آواتار نمایشی' | t }}</span>
          </div>
        </div>
      </div>

      <!-- Category Tabs: Avatar | Piece | Board -->
      <div class="store-tabs" role="tablist">
        <button
          type="button"
          role="tab"
          [attr.aria-selected]="tab() === 'avatar'"
          [class.active]="tab() === 'avatar'"
          (click)="selectTab('avatar')"
        >
          {{ 'آواتار' | t }} ({{ n(countOwned('avatar')) }}/{{ n(countTotal('avatar')) }})
        </button>
        <button
          type="button"
          role="tab"
          [attr.aria-selected]="tab() === 'piece'"
          [class.active]="tab() === 'piece'"
          (click)="selectTab('piece')"
        >
          {{ 'مهره' | t }} ({{ n(countOwned('piece')) }}/{{ n(countTotal('piece')) }})
        </button>
        <button
          type="button"
          role="tab"
          [attr.aria-selected]="tab() === 'board'"
          [class.active]="tab() === 'board'"
          (click)="selectTab('board')"
        >
          {{ 'صفحه' | t }} ({{ n(countOwned('board')) }}/{{ n(countTotal('board')) }})
        </button>
      </div>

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
                  <!-- 3x3 mini cells -->
                  <rect x="12" y="12" width="16" height="16" rx="3.5" fill="rgba(255,255,255,0.08)" [attr.stroke]="item.palette.boardAccent" stroke-opacity="0.35" stroke-width="0.9" />
                  <rect x="32" y="12" width="16" height="16" rx="3.5" fill="rgba(255,255,255,0.05)" [attr.stroke]="item.palette.boardAccent" stroke-opacity="0.25" stroke-width="0.9" />
                  <rect x="52" y="12" width="16" height="16" rx="3.5" fill="rgba(255,255,255,0.08)" [attr.stroke]="item.palette.boardAccent" stroke-opacity="0.35" stroke-width="0.9" />
                  <rect x="12" y="32" width="16" height="16" rx="3.5" fill="rgba(255,255,255,0.05)" [attr.stroke]="item.palette.boardAccent" stroke-opacity="0.25" stroke-width="0.9" />
                  <rect x="32" y="32" width="16" height="16" rx="3.5" fill="rgba(255,255,255,0.1)" [attr.stroke]="item.palette.winLineHex" stroke-opacity="0.6" stroke-width="1" />
                  <rect x="52" y="32" width="16" height="16" rx="3.5" fill="rgba(255,255,255,0.05)" [attr.stroke]="item.palette.boardAccent" stroke-opacity="0.25" stroke-width="0.9" />
                  <rect x="12" y="52" width="16" height="16" rx="3.5" fill="rgba(255,255,255,0.05)" [attr.stroke]="item.palette.boardAccent" stroke-opacity="0.25" stroke-width="0.9" />
                  <rect x="32" y="52" width="16" height="16" rx="3.5" fill="rgba(255,255,255,0.08)" [attr.stroke]="item.palette.boardAccent" stroke-opacity="0.35" stroke-width="0.9" />
                  <rect x="52" y="52" width="16" height="16" rx="3.5" fill="rgba(255,255,255,0.1)" [attr.stroke]="item.palette.winLineHex" stroke-opacity="0.6" stroke-width="1" />
                  <!-- Mini X diagonal win + mini O -->
                  <g [attr.stroke]="item.palette.xHex" stroke-width="2.4" stroke-linecap="round">
                    <line x1="16" y1="16" x2="24" y2="24" /><line x1="24" y1="16" x2="16" y2="24" />
                    <line x1="36" y1="36" x2="44" y2="44" /><line x1="44" y1="36" x2="36" y2="44" />
                    <line x1="56" y1="56" x2="64" y2="64" /><line x1="64" y1="56" x2="56" y2="64" />
                  </g>
                  <circle cx="60" cy="20" r="4.5" fill="none" [attr.stroke]="item.palette.oHex" stroke-width="2.4" />
                  <circle cx="40" cy="60" r="4.5" fill="none" [attr.stroke]="item.palette.oHex" stroke-width="2.4" />
                  <!-- Mini glowing win line -->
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
    </section>
  `,
  styles: `
    :host { display: block; }
    .store-shell { display: flex; flex-direction: column; gap: 14px; }
    .store-hero { padding: 14px; border-radius: 18px; border: 1px solid var(--line); background: var(--surface); display: flex; flex-direction: column; gap: 10px; }
    .hero-top { display: flex; align-items: center; justify-content: space-between; gap: 8px; flex-wrap: wrap; }
    .wallet-pill { display: inline-flex; align-items: center; gap: 6px; padding: 6px 12px; border-radius: 999px; background: var(--soft); font-size: 12px; font-weight: 700; }
    .wallet-pill app-dooz-icon { color: #f59e0b; width: 16px; height: 16px; }
    .collection-pill { font-size: 11px; color: var(--muted); font-weight: 700; background: transparent; border: 0; padding: 0; }
    progress { width: 100%; height: 6px; border-radius: 999px; accent-color: var(--accent); }
    .daily-bar { display: flex; align-items: center; justify-content: space-between; gap: 10px; padding: 10px 12px; border-radius: 12px; background: var(--soft); border: 1px dashed var(--line); }
    .daily-bar strong { display: block; font-size: 12px; }
    .daily-bar span { font-size: 11px; color: var(--muted); }
    .daily-btn { min-height: 36px; padding: 6px 12px; border-radius: 10px; background: var(--accent); color: #fff; font-size: 11px; font-weight: 800; white-space: nowrap; }
    .daily-btn:disabled { opacity: 0.45; }

    .preview-card { padding: 14px; border-radius: 18px; border: 1px solid var(--line); background: var(--surface); }
    .preview-meta { display: flex; align-items: center; justify-content: space-between; gap: 8px; margin-bottom: 10px; }
    .preview-tag { font-size: 10px; font-weight: 700; color: var(--accent); }
    .preview-meta h3 { font-size: 14px; font-weight: 800; }
    .preview-actions { display: flex; gap: 6px; }
    .trial-btn { display: inline-flex; align-items: center; gap: 4px; padding: 6px 10px; border-radius: 10px; background: var(--accent); color: #fff; font-size: 11px; font-weight: 700; }
    .clear-btn { padding: 6px 10px; border-radius: 10px; background: var(--soft); font-size: 11px; font-weight: 700; }
    .preview-stage { display: flex; align-items: center; gap: 14px; justify-content: space-between; }
    .preview-board-wrap { width: 176px; flex-shrink: 0; }
    .preview-avatar-box { display: flex; flex-direction: column; align-items: center; gap: 6px; flex: 1; font-size: 11px; color: var(--muted); }
    .preview-avatar-box img { width: 68px; height: 68px; border-radius: 50%; border: 2px solid var(--accent); object-fit: cover; }

    .store-tabs { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 6px; padding: 4px; border-radius: 14px; background: var(--soft); border: 1px solid var(--line); }
    .store-tabs button { min-height: 38px; border-radius: 10px; font-size: 11px; font-weight: 700; color: var(--muted); }
    .store-tabs button.active { background: var(--surface); color: var(--ink); box-shadow: 0 2px 6px rgba(0,0,0,0.08); }
    .store-feedback { padding: 8px 12px; border-radius: 10px; background: var(--soft); color: var(--accent); font-size: 12px; font-weight: 700; text-align: center; }

    .items-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; }
    .item-card { display: flex; flex-direction: column; gap: 6px; padding: 11px; border-radius: 16px; border: 1px solid var(--line); background: var(--surface); }
    .item-card.equipped { border-color: var(--accent); box-shadow: inset 0 0 0 1px var(--accent); }
    .item-card.previewing { border-color: #f59e0b; }
    .item-head { display: flex; align-items: center; justify-content: space-between; gap: 4px; }
    .tier-badge { padding: 2px 7px; border-radius: 999px; font-size: 9px; font-weight: 800; }
    .tier-starter { background: rgba(148, 163, 184, 0.2); color: var(--ink); }
    .tier-common { background: rgba(59, 130, 246, 0.16); color: #3b82f6; }
    .tier-rare { background: rgba(168, 85, 247, 0.18); color: #a855f7; }
    .tier-special { background: rgba(245, 158, 11, 0.2); color: #d97706; }
    .tier-milestone { background: rgba(16, 185, 129, 0.18); color: #10b981; }
    .theme-chip { font-size: 9px; color: var(--muted); }

    .item-thumb { display: grid; place-items: center; height: 92px; border-radius: 14px; background: var(--soft); border: 1px solid rgba(255,255,255,0.06); box-shadow: inset 0 1px 8px rgba(0,0,0,0.18); overflow: hidden; }
    .item-thumb.thumb-rich { box-shadow: inset 0 1px 12px rgba(0,0,0,0.28), 0 4px 12px rgba(0,0,0,0.14); }
    .thumb-avatar { width: 72px; height: 72px; border-radius: 50%; object-fit: cover; border: 2.5px solid var(--accent); box-shadow: 0 4px 12px rgba(0,0,0,0.28); }
    .thumb-pair { display: flex; align-items: center; gap: 10px; }
    .thumb-svg { width: 48px; height: 48px; filter: drop-shadow(0 3px 6px rgba(0,0,0,0.35)); }
    .thumb-board-svg { width: 76px; height: 76px; filter: drop-shadow(0 4px 10px rgba(0,0,0,0.28)); }

    .item-card h4 { font-size: 13px; font-weight: 800; }
    .item-sub { font-size: 10px; color: var(--muted); line-height: 1.5; min-height: 30px; }
    .item-actions { margin-top: auto; display: flex; flex-direction: column; gap: 5px; }
    .status-equipped { display: inline-flex; align-items: center; justify-content: center; gap: 4px; min-height: 34px; border-radius: 10px; background: var(--soft); color: var(--accent); font-size: 11px; font-weight: 800; }
    .btn-equip, .btn-buy { display: inline-flex; align-items: center; justify-content: center; gap: 5px; min-height: 34px; border-radius: 10px; background: var(--accent); color: #fff; font-size: 11px; font-weight: 800; padding-inline: 8px; }
    .btn-buy:disabled { opacity: 0.45; }
    .btn-preview { min-height: 30px; border-radius: 9px; background: var(--soft); color: var(--ink); font-size: 10px; font-weight: 700; }
    .lock-reason { display: flex; align-items: center; gap: 4px; font-size: 10px; color: #d97706; font-weight: 700; line-height: 1.4; }
    .lock-reason app-dooz-icon { width: 13px; height: 13px; flex-shrink: 0; }
    .qa-gate, .qa-toolbar { padding: 12px; border-radius: 16px; border: 1px dashed #f59e0b; background: rgba(245, 158, 11, 0.08); display: flex; flex-direction: column; gap: 8px; }
    .qa-gate-head, .qa-toolbar-head { display: flex; align-items: center; justify-content: space-between; gap: 8px; font-size: 12px; }
    .qa-gate-row { display: flex; gap: 8px; }
    .qa-gate-row input { flex: 1; min-height: 36px; border-radius: 10px; border: 1px solid var(--line); background: var(--surface); padding-inline: 10px; font-size: 12px; }
    .qa-error { font-size: 11px; color: #ef4444; font-weight: 700; }
    .qa-actions { display: flex; flex-wrap: wrap; gap: 6px; }
    .qa-btn { min-height: 32px; padding: 5px 10px; border-radius: 9px; border: 1px solid var(--line); background: var(--surface); font-size: 11px; font-weight: 700; }
    .qa-btn.qa-danger { color: #ef4444; border-color: rgba(239, 68, 68, 0.4); }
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
  readonly qaCodeControl = new FormControl<string>('', { nonNullable: true });
  readonly qaError = signal<string | null>(null);
  private secretTapCount = 0;
  private secretLastTapMs = 0;
  readonly previewBoard = signal<CellValue[]>(['X', 'O', null, null, 'X', null, 'O', null, null]);

  readonly visibleItems = computed(() => this.catalog.byCategory(this.tab()));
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
