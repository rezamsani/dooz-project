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
  styles: `:host{display:block}`,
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
