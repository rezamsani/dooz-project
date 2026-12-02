import { TranslatePipe } from '../i18n';
import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { cartoonAvatarUrl } from './avatar';
import { ItemCatalog } from './item-catalog';
import { PlayerProfile } from './player-profile';
import { PlayerAvatarComponent } from './player-avatar';
import { StoreService } from './store.service';
import { DoozIcon } from '../ui/dooz-icon';

@Component({
  selector: 'app-profile-panel',
  imports: [TranslatePipe, ReactiveFormsModule, PlayerAvatarComponent, DoozIcon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="profile-card" [attr.aria-label]="'پروفایل من' | t">
      <div class="profile-heading">
        <div class="avatar-ring">
          <app-player-avatar [avatar]="profile.avatar()" [customPhoto]="profile.customPhoto()" [label]="'عکس پروفایل شما' | t"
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
        <legend>{{ 'انتخاب آواتار کارتونی' | t }}</legend>
        <div class="avatar-options">
          @for (item of ownedAvatars(); track item.id) {
            @let isSelected = profile.avatar().cartoon === item.assetId && !profile.avatar().gravatarHash && !profile.customPhoto();
            <button type="button" [class.selected]="isSelected"
              [attr.aria-pressed]="isSelected"
              (click)="selectOwnedAvatar(item.id)">
              <span class="avatar-preview">
                <img [src]="cartoonUrl(item.assetId)" alt="" width="240" height="240" loading="lazy" />
                @if (isSelected) {
                  <span class="check-dot" aria-hidden="true"><app-dooz-icon name="check" /></span>
                }
              </span>
              <span class="avatar-name">{{ item.name | t }}</span>
            </button>
          }
        </div>
      </fieldset>

      <!-- Custom Personal Photo Upload -->
      <div class="rounded-2xl border border-slate-200/80 bg-slate-50/80 p-3.5 dark:border-white/10 dark:bg-white/[0.03]">
        <div class="flex flex-wrap items-center justify-between gap-2.5">
          <div>
            <strong class="block text-xs font-extrabold">{{ 'عکس شخصی از گالری' | t }}</strong>
            <span class="text-[11px] text-slate-500 dark:text-slate-400">{{ 'یک تصویر انتخاب کن تا به‌عنوان آواتار ذخیره شود' | t }}</span>
          </div>
          <div class="flex items-center gap-2">
            <input
              #photoInput
              type="file"
              accept="image/*"
              class="sr-only"
              [attr.aria-label]="'انتخاب عکس شخصی' | t"
              (change)="onCustomPhotoSelected($event, photoInput)"
            />
            <button
              type="button"
              [disabled]="uploadingPhoto()"
              (click)="photoInput.click()"
              class="inline-flex min-h-10 items-center gap-1.5 rounded-xl bg-teal-600 px-3.5 py-2 text-xs font-extrabold text-white transition-colors hover:bg-teal-500 disabled:opacity-50"
            >
              <app-dooz-icon name="profile" class="!h-4 !w-4 !text-[16px]" />
              <span>{{ uploadingPhoto() ? ('در حال آماده‌سازی…' | t) : profile.customPhoto() ? ('تغییر عکس' | t) : ('آپلود عکس' | t) }}</span>
            </button>
            @if (profile.customPhoto()) {
              <button
                type="button"
                (click)="removeCustomPhoto()"
                class="inline-flex min-h-10 items-center rounded-xl border border-rose-500/35 bg-rose-500/10 px-3 py-2 text-xs font-bold text-rose-600 dark:text-rose-300"
              >
                {{ 'حذف عکس' | t }}
              </button>
            }
          </div>
        </div>
      </div>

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
    :host { display: block; }
    .avatar-options {
      display: grid;
      grid-template-columns: repeat(3, minmax(0, 1fr));
      max-width: 360px;
      margin-inline: auto;
      gap: 6px;
    }
    .avatar-options button {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 5px;
      padding: 7px 3px 6px;
      border-radius: 14px;
    }
    .avatar-options button:hover, .avatar-options .selected {
      background: var(--soft);
    }
    .avatar-preview {
      position: relative;
      display: block;
      width: min(100%, 72px);
      aspect-ratio: 1;
      border-radius: 50%;
      background: var(--canvas);
      box-shadow: 0 0 0 1px var(--line);
    }
    .avatar-preview img {
      display: block;
      width: 100%;
      height: 100%;
      border-radius: inherit;
      object-fit: cover;
    }
    .selected .avatar-preview {
      outline: 2px solid var(--accent);
      outline-offset: 2px;
    }
    .avatar-name {
      font-size: 11px;
      font-weight: 750;
      color: var(--ink);
    }
    .check-dot {
      position: absolute;
      inset-block-end: 0;
      inset-inline-end: 0;
      display: grid;
      place-items: center;
      width: 21px;
      height: 21px;
      border: 2px solid var(--surface);
      border-radius: 50%;
      background: var(--accent);
      color: #fff;
    }
    .check-dot app-dooz-icon { width: 12px; height: 12px; }
  `,
})
export class ProfilePanel {
  readonly profile = inject(PlayerProfile);
  private readonly store = inject(StoreService);
  private readonly catalog = inject(ItemCatalog);
  readonly ownedAvatars = computed(() =>
    this.catalog.byCategory('avatar').filter((item) => this.store.isOwned(item.id)),
  );
  protected readonly cartoonUrl = cartoonAvatarUrl;
  readonly nameControl = new FormControl(this.profile.name(), { nonNullable: true });
  readonly emailControl = new FormControl('', { nonNullable: true, validators: [Validators.required, Validators.email, Validators.maxLength(254)] });
  readonly feedback = signal<string | null>(null);
  readonly uploadingPhoto = signal<boolean>(false);
  selectOwnedAvatar(itemId: string): void {
    if (this.store.equipItem(itemId)) {
      this.feedback.set('آواتار کارتونی انتخاب شد.');
    }
  }
  saveName(): void { this.profile.setName(this.nameControl.value); this.nameControl.setValue(this.profile.name()); this.feedback.set('نام بازیکن ذخیره شد.'); }
  async onCustomPhotoSelected(event: Event, input: HTMLInputElement): Promise<void> {
    const file = (event.target as HTMLInputElement | null)?.files?.[0];
    input.value = '';
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      this.feedback.set('لطفاً یک فایل تصویر معتبر انتخاب کن.');
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      this.feedback.set('حجم تصویر نباید بیشتر از ۱۰ مگابایت باشد.');
      return;
    }
    this.uploadingPhoto.set(true);
    try {
      const dataUrl = await this.encodeAvatarSquare(file);
      if (dataUrl && this.profile.useCustomPhoto(dataUrl)) {
        this.feedback.set('عکس شخصی به‌عنوان آواتار ذخیره شد.');
      } else {
        this.feedback.set('پردازش تصویر ممکن نشد؛ تصویر دیگری امتحان کن.');
      }
    } catch {
      this.feedback.set('خواندن تصویر با خطا روبه‌رو شد.');
    } finally {
      this.uploadingPhoto.set(false);
    }
  }
  removeCustomPhoto(): void {
    this.profile.clearCustomPhoto();
    this.feedback.set('عکس شخصی حذف و آواتار کارتونی جایگزین شد.');
  }
  private async encodeAvatarSquare(file: File, size = 320): Promise<string | null> {
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';

    if (typeof createImageBitmap === 'function') {
      const bitmap = await createImageBitmap(file);
      try {
        const minSide = Math.min(bitmap.width, bitmap.height);
        const sx = (bitmap.width - minSide) / 2;
        const sy = (bitmap.height - minSide) / 2;
        ctx.drawImage(bitmap, sx, sy, minSide, minSide, 0, 0, size, size);
      } finally {
        bitmap.close();
      }
    } else {
      const img = await new Promise<HTMLImageElement>((resolve, reject) => {
        const rawUrl = URL.createObjectURL(file);
        const el = new Image();
        el.onload = () => { URL.revokeObjectURL(rawUrl); resolve(el); };
        el.onerror = () => { URL.revokeObjectURL(rawUrl); reject(new Error('image_load_error')); };
        el.src = rawUrl;
      });
      const minSide = Math.min(img.naturalWidth, img.naturalHeight);
      const sx = (img.naturalWidth - minSide) / 2;
      const sy = (img.naturalHeight - minSide) / 2;
      ctx.drawImage(img, sx, sy, minSide, minSide, 0, 0, size, size);
    }

    const webp = canvas.toDataURL('image/webp', 0.85);
    if (webp.startsWith('data:image/webp;base64,')) return webp;
    return canvas.toDataURL('image/jpeg', 0.85);
  }
  connectGravatar(): void {
    this.emailControl.setValue(this.emailControl.value.trim());
    this.emailControl.markAsTouched();
    if (this.emailControl.invalid) return;
    this.feedback.set('در حال دریافت عکس؛ آواتار کارتونی همیشه در دسترس است.');
    this.profile.useGravatar(this.emailControl.value);
    this.emailControl.reset();
  }
}
