import { I18n, TranslatePipe } from '../i18n';
import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { cartoonAvatarUrl } from './avatar';
import { ItemCatalog } from './item-catalog';
import { PlayerProfile } from './player-profile';
import { PlayerAvatarComponent } from './player-avatar';
import { StoreService } from './store.service';
import { DoozIcon } from '../ui/dooz-icon';

type AvatarFilter = 'all' | 'فوتبالیست‌ها' | 'بازیگران و چهره‌ها' | 'شخصیت‌های کارتونی' | 'حیوانات کارتونی';

@Component({
  selector: 'app-profile-panel',
  imports: [TranslatePipe, ReactiveFormsModule, PlayerAvatarComponent, DoozIcon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="profile-card" [attr.aria-label]="'پروفایل من' | t">
      <div class="profile-heading">
        <div class="avatar-ring">
          <app-player-avatar [avatar]="profile.avatar()" [label]="'عکس پروفایل شما' | t"
            (imageLoaded)="feedback.set('عکس Gravatar دریافت شد.')"
            (imageUnavailable)="feedback.set('عکس در دسترس نیست؛ فعلاً آواتار کارتونی نمایش داده می‌شود.')" />
        </div>
        <div>
          <h2>{{ profile.name() || ('بازیکن دوز' | t) }}</h2>
          <p>{{ 'یک چهره برای میز بازی‌ات انتخاب کن.' | t }}</p>
        </div>
      </div>

      <form class="name-form" (submit)="$event.preventDefault(); saveName()">
        <label for="profile-name">{{ 'نام بازیکن' | t }}</label>
        <div class="input-row">
          <input id="profile-name" autocomplete="nickname" maxlength="18" [placeholder]="'دوست داری چی صدات کنیم؟' | t" [formControl]="nameControl" />
          <button type="submit" class="primary-btn">{{ 'ذخیره' | t }}</button>
        </div>
      </form>

      <fieldset>
        <div class="avatar-legend-row">
          <legend>{{ 'آواتارهای بازشده' | t }}</legend>
          <span class="avatar-count tabular-nums">{{ n(filteredAvatars().length) }} {{ 'از' | t }} {{ n(ownedAvatars().length) }}</span>
        </div>

        <div class="avatar-filters" role="tablist" [attr.aria-label]="'دسته‌بندی آواتارها' | t">
          @for (f of filters; track f.id) {
            <button
              type="button"
              role="tab"
              class="filter-chip"
              [class.active]="activeFilter() === f.id"
              [attr.aria-selected]="activeFilter() === f.id"
              (click)="activeFilter.set(f.id)"
            >
              {{ f.label | t }}
            </button>
          }
        </div>

        <div class="avatar-options">
          @for (item of filteredAvatars(); track item.id) {
            @let isSelected = profile.avatar().cartoon === item.assetId && !profile.avatar().gravatarHash;
            <button type="button" [class.selected]="isSelected"
              [attr.aria-pressed]="isSelected"
              [attr.aria-label]="item.name | t"
              (click)="selectOwnedAvatar(item.id)">
              <img [src]="cartoonUrl($any(item.assetId))" [alt]="item.name | t" width="120" height="120" loading="lazy" />
              <span class="avatar-name">{{ item.name | t }}</span>
              @if (isSelected) {
                <span class="check-dot" aria-hidden="true"><app-dooz-icon name="check" /></span>
              }
            </button>
          }
        </div>
      </fieldset>

      <details class="gravatar-box" [open]="!!profile.avatar().gravatarHash">
        <summary>
          <span class="sum-left"><app-dooz-icon name="online" />{{ 'عکس خودت از Gravatar' | t }}</span>
          <app-dooz-icon name="chevron" class="chev" />
        </summary>
        <div class="gravatar-body">
          <p>{{ 'اگر در' | t }} <a href="https://gravatar.com" target="_blank" rel="noopener noreferrer">Gravatar</a> {{ 'عکس داری، ایمیل همون حساب رو وارد کن.' | t }}</p>
          <form (submit)="$event.preventDefault(); connectGravatar()">
            <label for="gravatar-email">{{ 'ایمیل Gravatar' | t }}</label>
            <input id="gravatar-email" type="email" dir="ltr" autocomplete="email" maxlength="254" placeholder="you@example.com" [formControl]="emailControl" [attr.aria-invalid]="emailControl.touched && emailControl.invalid" />
            @if (emailControl.touched && emailControl.invalid) {
              <p class="error" role="alert">{{ 'یک آدرس ایمیل معتبر وارد کن.' | t }}</p>
            }
            <button class="connect-button" type="submit">{{ 'دریافت عکس پروفایل' | t }}</button>
          </form>
          <p class="hint-note">{{ 'ایمیل ذخیره نمی‌شود. اگر عکسی پیدا نشه، آواتار کارتونی‌ات نمایش داده می‌شه.' | t }}</p>
          @if (profile.avatar().gravatarHash) {
            <button class="remove-button" type="button" (click)="profile.useCartoon(profile.avatar().cartoon); emailControl.reset(); feedback.set('عکس Gravatar حذف شد.')">{{ 'استفاده از آواتار کارتونی' | t }}</button>
          }
        </div>
      </details>

      @if (feedback()) {
        <p class="feedback" role="status">{{ (feedback() | t) }}</p>
      }
    </section>
  `,
  styles: `
    :host { display: block; padding-bottom: 16px; }
    .profile-card { padding: 6px 0 4px; width: 100%; min-width: 0; display: flex; flex-direction: column; gap: 16px; }
    .profile-heading { display: flex; align-items: center; gap: 14px; }
    .avatar-ring {
      padding: 3px; border-radius: 50%; flex: none;
      background: conic-gradient(from 210deg, #f9ce34, #ee2a7b, #6228d7, #2aabee, #f9ce34);
    }
    .profile-heading app-player-avatar {
      display: block; width: 64px; height: 64px; border-radius: 50%; overflow: hidden; border: 3px solid var(--surface);
    }
    h2 { font-size: 17px; font-weight: 850; margin: 0; overflow-wrap: anywhere; color: var(--ink); }
    p { font-size: 12px; line-height: 1.85; color: var(--muted); margin: 4px 0 0; }
    label, legend { display: block; font-size: 12px; font-weight: 800; color: var(--ink); margin-bottom: 8px; }
    input {
      min-width: 0; width: 100%; min-height: 46px;
      border: 1.5px solid var(--line); border-radius: 14px; padding: 10px 14px;
      background: var(--canvas); color: var(--ink); font: inherit; font-size: 13px;
      transition: border-color .15s, box-shadow .15s;
    }
    input:focus { outline: none; border-color: var(--accent); box-shadow: 0 0 0 3px color-mix(in srgb, var(--accent) 18%, transparent); }
    .input-row { display: flex; gap: 8px; }
    .primary-btn {
      min-height: 46px; padding: 0 18px; border-radius: 14px; font-size: 12.5px; font-weight: 800;
      background: var(--grad); color: #fff; white-space: nowrap;
      box-shadow: 0 4px 12px rgba(42, 171, 238, .28); transition: transform .14s;
    }
    .primary-btn:active { transform: scale(.96); }
    fieldset { margin: 0; padding: 0; border: 0; min-inline-size: 0; width: 100%; max-width: 100%; }
    .avatar-legend-row { display: flex; align-items: center; justify-content: space-between; margin-bottom: 8px; }
    .avatar-legend-row legend { margin: 0; }
    .avatar-count {
      padding: 2px 9px; border-radius: 999px;
      background: var(--soft); color: var(--accent); font-size: 10.5px; font-weight: 800;
    }
    .avatar-filters {
      display: flex; flex-wrap: wrap; gap: 6px; width: 100%; margin-bottom: 10px;
    }
    .filter-chip {
      flex: 0 0 auto; min-height: 30px; padding: 4px 10px; border-radius: 999px;
      background: var(--canvas); border: 1px solid var(--line);
      color: var(--muted); font-size: 11px; font-weight: 750; white-space: nowrap;
      transition: all .15s;
    }
    .filter-chip.active {
      background: var(--grad); color: #fff; border-color: transparent;
      box-shadow: 0 3px 10px rgba(42, 171, 238, .25);
    }
    .avatar-options {
      display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 8px;
      max-height: 360px; overflow-y: auto; padding: 2px;
      scrollbar-width: thin;
    }
    @media (max-width: 390px) {
      .avatar-options { grid-template-columns: repeat(3, minmax(0, 1fr)); }
    }
    .avatar-options button {
      position: relative; padding: 8px 4px 6px; border-radius: 16px;
      border: 2px solid transparent; background: var(--canvas);
      display: flex; flex-direction: column; align-items: center; gap: 5px;
      transition: transform .15s, border-color .15s, background .15s;
    }
    .avatar-options button:active { transform: scale(.95); }
    .avatar-options .selected {
      border-color: var(--accent); background: var(--soft);
      box-shadow: 0 4px 12px color-mix(in srgb, var(--accent) 18%, transparent);
    }
    .avatar-options img { display: block; width: 56px; height: 56px; max-width: 100%; border-radius: 50%; object-fit: cover; }
    .avatar-name {
      display: block; max-width: 100%; font-size: 9.5px; font-weight: 750; color: var(--ink);
      white-space: nowrap; overflow: hidden; text-overflow: ellipsis; padding-inline: 2px;
    }
    .check-dot {
      position: absolute; inset-block-start: 4px; inset-inline-end: 4px;
      width: 20px; height: 20px; border-radius: 50%; display: grid; place-items: center;
      background: var(--accent); color: #fff; box-shadow: 0 2px 6px rgba(0, 0, 0, .2);
    }
    .check-dot app-dooz-icon { width: 12px; height: 12px; }

    .gravatar-box { border-top: 1px solid var(--line); padding-top: 8px; }
    summary {
      min-height: 46px; display: flex; align-items: center; justify-content: space-between;
      cursor: pointer; font-size: 13px; font-weight: 750; color: var(--ink); list-style: none;
    }
    summary::-webkit-details-marker { display: none; }
    .sum-left { display: inline-flex; align-items: center; gap: 8px; }
    .sum-left app-dooz-icon { color: var(--accent); width: 18px; height: 18px; }
    .chev { color: var(--muted); transition: transform .2s; }
    details[open] > summary .chev { transform: rotate(180deg); }
    .gravatar-body { padding-top: 6px; display: flex; flex-direction: column; gap: 10px; }
    a { color: var(--accent); font-weight: 750; text-decoration: underline; }
    .connect-button {
      width: 100%; min-height: 44px; margin-top: 10px; border-radius: 14px;
      background: var(--soft); color: var(--accent); font-size: 12.5px; font-weight: 800;
    }
    .remove-button {
      align-self: flex-start; min-height: 36px; padding: 0 10px; border-radius: 10px;
      color: var(--danger); font-size: 11.5px; font-weight: 750;
      background: color-mix(in srgb, var(--danger) 10%, transparent);
    }
    .hint-note { font-size: 11px; }
    .feedback {
      padding: 10px 12px; border-radius: 12px;
      background: color-mix(in srgb, var(--accent) 12%, transparent);
      color: var(--accent); font-size: 12px; font-weight: 750; text-align: center;
    }
    .error { color: var(--danger); font-weight: 700; margin-top: 6px; }
    button:focus-visible, input:focus-visible, summary:focus-visible { outline: 2px solid var(--accent); outline-offset: 3px; }
  `,
})
export class ProfilePanel {
  readonly n = inject(I18n).digits;
  readonly profile = inject(PlayerProfile);
  private readonly store = inject(StoreService);
  private readonly catalog = inject(ItemCatalog);
  readonly filters: readonly { id: AvatarFilter; label: string }[] = [
    { id: 'all', label: 'همه' },
    { id: 'فوتبالیست‌ها', label: 'فوتبالیست‌ها' },
    { id: 'بازیگران و چهره‌ها', label: 'بازیگران' },
    { id: 'شخصیت‌های کارتونی', label: 'کارتونی' },
    { id: 'حیوانات کارتونی', label: 'حیوانات' },
  ];
  readonly activeFilter = signal<AvatarFilter>('all');
  readonly ownedAvatars = computed(() =>
    this.catalog.byCategory('avatar').filter((item) => this.store.isOwned(item.id)),
  );
  readonly filteredAvatars = computed(() => {
    const f = this.activeFilter();
    const list = this.ownedAvatars();
    return f === 'all' ? list : list.filter((item) => item.themeName === f);
  });
  protected readonly cartoonUrl = cartoonAvatarUrl;
  readonly nameControl = new FormControl(this.profile.name(), { nonNullable: true });
  readonly emailControl = new FormControl('', { nonNullable: true, validators: [Validators.required, Validators.email, Validators.maxLength(254)] });
  readonly feedback = signal<string | null>(null);
  selectOwnedAvatar(itemId: string): void {
    if (this.store.equipItem(itemId)) {
      this.feedback.set('آواتار انتخاب شد.');
    }
  }
  saveName(): void { this.profile.setName(this.nameControl.value); this.nameControl.setValue(this.profile.name()); this.feedback.set('نام بازیکن ذخیره شد.'); }
  connectGravatar(): void {
    this.emailControl.setValue(this.emailControl.value.trim());
    this.emailControl.markAsTouched();
    if (this.emailControl.invalid) return;
    this.feedback.set('در حال دریافت عکس؛ آواتار کارتونی همیشه در دسترس است.');
    this.profile.useGravatar(this.emailControl.value);
    this.emailControl.reset();
  }
}
