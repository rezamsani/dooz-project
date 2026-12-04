import { ChangeDetectionStrategy, Component, ElementRef, effect, inject, input, output, viewChild } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { TranslatePipe } from '../i18n';
import { DoozIcon } from '../ui/dooz-icon';
import { StoreService } from './store.service';
import { TwelveBilling } from './twelve-billing';

export type QaActionId =
  | 'unlockEverything'
  | 'coins500'
  | 'coins2000'
  | 'bots3'
  | 'beat9'
  | 'beat12'
  | 'unlockAll'
  | 'toggle12'
  | 'nextDay'
  | 'reset';

@Component({
  selector: 'app-modals',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [TranslatePipe, ReactiveFormsModule, DoozIcon],
  template: `
    <!-- Secret Developer / QA Test Unlock & Control Sheet -->
    @if (storeService.qaPromptOpen() || (storeService.qaUnlocked() && storeService.qaSheetOpen())) {
      <div class="ux-sheet-backdrop" (click)="storeService.closeQaPrompt(); storeService.closeQaPanel()" aria-hidden="true"></div>
      <section class="ux-sheet" role="dialog" aria-modal="true" [attr.aria-label]="'دسترسی تست توسعه‌دهنده' | t">
        <div class="ux-sheet-handle" aria-hidden="true"></div>
        <div class="ux-sheet-head">
          <h2>{{ 'حالت تست توسعه‌دهنده' | t }}</h2>
          <button type="button" class="icon-button" (click)="storeService.closeQaPrompt(); storeService.closeQaPanel()" [attr.aria-label]="'بستن' | t"><app-dooz-icon name="close" /></button>
        </div>
        <div class="ux-sheet-body space-y-3">
          @if (!storeService.qaUnlocked()) {
            <form class="space-y-3" (submit)="$event.preventDefault(); submitQaCode.emit()">
              <p class="text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                {{ 'برای دسترسی به مراحل پولی، سکه‌های تست و باز کردن حریف‌ها و آیتم‌ها، رمز تست توسعه‌دهنده را وارد کن.' | t }}
              </p>
              <div class="flex gap-2">
                <input
                  type="password"
                  dir="ltr"
                  autocomplete="off"
                  [formControl]="qaCodeControl()"
                  [placeholder]="'کد مخفی تست' | t"
                  [attr.aria-label]="'کد مخفی تست' | t"
                  class="min-h-[44px] flex-1 rounded-xl border border-slate-300 bg-white px-3.5 text-sm text-slate-900 dark:border-white/15 dark:bg-[#0E0E0E] dark:text-white"
                />
                <button
                  type="submit"
                  class="min-h-[44px] rounded-xl bg-amber-500 px-4 text-xs font-extrabold text-slate-950"
                >
                  {{ 'تایید' | t }}
                </button>
              </div>
              @if (qaCodeError()) {
                <p role="alert" class="text-xs font-bold text-rose-500">{{ qaCodeError()! | t }}</p>
              }
            </form>
          } @else {
            <p class="rounded-xl border border-amber-500/40 bg-amber-500/10 px-3 py-2 text-xs font-semibold text-amber-700 dark:text-amber-300">
              {{ 'این حالت فقط در حافظهٔ همین نشست فعال است و با خروج یا ریست، حالت عادی کاربر برمی‌گردد.' | t }}
            </p>
            <button
              type="button"
              (click)="runQaAction.emit('unlockEverything')"
              class="w-full min-h-[46px] rounded-2xl bg-gradient-to-l from-amber-500 to-orange-500 px-4 text-xs font-black text-slate-950 shadow-sm"
            >
              {{ 'باز کردن همه برای تست (۱۲ خانه‌ای + ۵۰۰۰ سکه + کل حریف‌ها و آیتم‌ها)' | t }}
            </button>
            <div class="grid grid-cols-2 gap-2">
              <button type="button" (click)="runQaAction.emit('toggle12')" class="min-h-[40px] rounded-xl border border-slate-300 bg-white px-3 text-xs font-bold dark:border-white/15 dark:bg-[#17212b]">
                {{ twelveBilling.canPlay() ? ('بستن حالت ۱۲ خانه‌ای' | t) : ('باز کردن حالت پولی ۱۲ خانه‌ای' | t) }}
              </button>
              <button type="button" (click)="runQaAction.emit('unlockAll')" class="min-h-[40px] rounded-xl border border-slate-300 bg-white px-3 text-xs font-bold dark:border-white/15 dark:bg-[#17212b]">
                {{ 'باز کردن کل آواتار، مهره و صفحه' | t }}
              </button>
              <button type="button" (click)="runQaAction.emit('coins500')" class="min-h-[40px] rounded-xl border border-slate-300 bg-white px-3 text-xs font-bold dark:border-white/15 dark:bg-[#17212b]">
                {{ '+۵۰۰ سکه تست' | t }}
              </button>
              <button type="button" (click)="runQaAction.emit('coins2000')" class="min-h-[40px] rounded-xl border border-slate-300 bg-white px-3 text-xs font-bold dark:border-white/15 dark:bg-[#17212b]">
                {{ '+۲۰۰۰ سکه تست' | t }}
              </button>
              <button type="button" (click)="runQaAction.emit('bots3')" class="min-h-[40px] rounded-xl border border-slate-300 bg-white px-3 text-xs font-bold dark:border-white/15 dark:bg-[#17212b]">
                {{ 'باز کردن ۱۰ حریف ۳×۳' | t }}
              </button>
              <button type="button" (click)="runQaAction.emit('beat9')" class="min-h-[40px] rounded-xl border border-slate-300 bg-white px-3 text-xs font-bold dark:border-white/15 dark:bg-[#17212b]">
                {{ 'برد کل حریف‌های ۹ تایی' | t }}
              </button>
              <button type="button" (click)="runQaAction.emit('beat12')" class="min-h-[40px] rounded-xl border border-slate-300 bg-white px-3 text-xs font-bold dark:border-white/15 dark:bg-[#17212b]">
                {{ 'برد کل حریف‌های ۱۲ تایی' | t }}
              </button>
              <button type="button" (click)="runQaAction.emit('nextDay')" class="min-h-[40px] rounded-xl border border-slate-300 bg-white px-3 text-xs font-bold dark:border-white/15 dark:bg-[#17212b]">
                {{ 'شبیه‌سازی فردای پاداش روزانه' | t }}
              </button>
            </div>
            @if (qaStatusMessage()) {
              <p role="status" class="rounded-xl bg-teal-500/15 px-3 py-2 text-center text-xs font-bold text-teal-700 dark:text-teal-300">
                {{ qaStatusMessage()! | t }}
              </p>
            }
            <div class="grid grid-cols-2 gap-2 pt-1">
              <button type="button" (click)="runQaAction.emit('reset')" class="min-h-[42px] rounded-xl border border-rose-500/40 bg-rose-500/10 px-3 text-xs font-extrabold text-rose-600 dark:text-rose-300">
                {{ 'ریست کامل تست' | t }}
              </button>
              <button type="button" (click)="storeService.lockQa()" class="min-h-[42px] rounded-xl bg-slate-200 px-3 text-xs font-extrabold text-slate-900 dark:bg-white/10 dark:text-white">
                {{ 'خروج از حالت تست' | t }}
              </button>
            </div>
          }
        </div>
      </section>
    }

    <!-- Match Exit / Temporary Pause Confirmation Modal -->
    @if (matchExitConfirmOpen()) {
      <dialog #matchExitDialog class="game-dialog reset-sheet match-exit-dialog" [attr.aria-label]="'خروج از بازی' | t" (cancel)="$event.preventDefault(); cancelMatchExit.emit()">
        <div class="ux-sheet-head">
          <h2>{{ 'خروج از بازی' | t }}</h2>
          <button type="button" class="icon-button" (click)="cancelMatchExit.emit()" [attr.aria-label]="'بستن' | t"><app-dooz-icon name="close" /></button>
        </div>
        <div class="ux-sheet-body space-y-3">
          @if (canSaveMatchOnExit()) {
            <p class="reset-desc">
              {{ 'می‌خواهی چند لحظه بیرون بروی؟ می‌توانم بازی را دقیقاً در همین حالت برایت نگه دارم تا هر وقت برگشتی ادامه بدهی.' | t }}
            </p>
            <button type="button" class="reset-opt reset-opt-soft exit-opt-save" (click)="saveAndExitMatch.emit()">
              <span class="reset-opt-ico"><app-dooz-icon name="pause" /></span>
              <span>
                <strong>{{ 'در همین حالت نگه دار و خارج شو' | t }}</strong>
                <small>{{ 'مهره‌ها، نوبت و امتیاز این بازی ذخیره می‌شود و در صفحهٔ اول آمادهٔ ادامه خواهد بود.' | t }}</small>
              </span>
            </button>
            <button type="button" class="reset-opt reset-opt-danger exit-opt-discard" (click)="discardAndExitMatch.emit()">
              <span class="reset-opt-ico"><app-dooz-icon name="trash" /></span>
              <span>
                <strong>{{ 'خروج بدون نگه داشتن بازی' | t }}</strong>
                <small>{{ 'این دست بسته می‌شود و وضعیت فعلی ذخیره نمی‌شود.' | t }}</small>
              </span>
            </button>
          } @else if (multiplayerExit()) {
            <p class="reset-desc">{{ 'تا وقتی یک نفر در اتاق بماند، می‌توانی از صفحهٔ بازی برگردی.' | t }}</p>
            <button type="button" class="reset-opt reset-opt-soft exit-opt-discard" (click)="discardAndExitMatch.emit()">
              <span class="reset-opt-ico"><app-dooz-icon name="pause" /></span>
              <span><strong>{{ 'خروج موقت از اتاق' | t }}</strong></span>
            </button>
          } @else {
            <p class="reset-desc">
              {{ 'از مسابقهٔ در حال اجرا خارج می‌شوی؟' | t }}
            </p>
            <button type="button" class="reset-opt reset-opt-danger exit-opt-discard" (click)="discardAndExitMatch.emit()">
              <span class="reset-opt-ico"><app-dooz-icon name="arrow" class="back-direction" /></span>
              <span>
                <strong>{{ 'خروج از مسابقه' | t }}</strong>
                <small>{{ 'به صفحهٔ اصلی برمی‌گردی.' | t }}</small>
              </span>
            </button>
          }
          <button type="button" class="reset-cancel exit-opt-cancel" (click)="cancelMatchExit.emit()">
            {{ 'ادامهٔ بازی' | t }}
          </button>
        </div>
      </dialog>
    }

    <!-- Reset Progress Two-Option Confirmation Modal -->
    @if (resetConfirmOpen()) {
      <dialog #resetDialog class="game-dialog reset-sheet" [attr.aria-label]="'بازنشانی امتیازها و پیشرفت' | t" (cancel)="$event.preventDefault(); closeResetConfirm.emit()">
        <div class="ux-sheet-head">
          <h2>{{ 'شروع دوباره از اول' | t }}</h2>
          <button type="button" class="icon-button" autofocus (click)="closeResetConfirm.emit()" [attr.aria-label]="'بستن' | t"><app-dooz-icon name="close" /></button>
        </div>
        <div class="ux-sheet-body space-y-3">
          <p class="reset-desc">
            {{ 'انتخاب کن چه بخش‌هایی به حالت اول برگردند. این کار قابل برگشت نیست؛ خرید نسخهٔ ۱۲ تایی همیشه محفوظ می‌ماند.' | t }}
          </p>
          <button type="button" class="reset-opt reset-opt-soft" (click)="resetStatsOnly.emit()">
            <span class="reset-opt-ico"><app-dooz-icon name="restart" /></span>
            <span>
              <strong>{{ 'فقط صفر کردن آمار برد و باخت' | t }}</strong>
              <small>{{ 'تعداد برد، باخت، مساوی و فرم اخیر صفر می‌شود؛ سکه‌ها و آیتم‌ها حفظ می‌شوند.' | t }}</small>
            </span>
          </button>
          <button type="button" class="reset-opt reset-opt-danger" (click)="resetFullProgress.emit()">
            <span class="reset-opt-ico"><app-dooz-icon name="trash" /></span>
            <span>
              <strong>{{ 'شروع کامل از صفر (همه چیز)' | t }}</strong>
              <small>{{ 'آمار، تمام سکه‌ها، رکورد حریف‌ها، نشان‌ها و آیتم‌های خریده‌شده ریست می‌شوند.' | t }}</small>
            </span>
          </button>
          <button type="button" class="reset-cancel" (click)="closeResetConfirm.emit()">
            {{ 'انصراف' | t }}
          </button>
        </div>
      </dialog>
    }

    <!-- Help & Rules Dialog -->
    @if (showHelp()) {
      <div
        class="fixed inset-0 z-50 flex items-center justify-center p-4"
        role="dialog"
        aria-modal="true"
        aria-labelledby="help-dialog-title"
      >
        <button
          type="button"
          [attr.aria-label]="'بستن پنجره راهنما' | t"
          (click)="closeHelp.emit()"
          class="absolute inset-0 bg-black/65 backdrop-blur-xs"
        ></button>
        <div
          class="help-dialog-card animate-panel-in relative z-10 max-h-[88dvh] w-full max-w-lg overflow-y-auto rounded-3xl p-6"
        >
          <div class="mb-4 flex items-center justify-between gap-4">
            <h2 id="help-dialog-title" class="text-xl font-extrabold text-slate-950 dark:text-white">
              {{ 'راهنمای بازی دوز' | t }}
            </h2>
            <button
              type="button"
              [attr.aria-label]="'بستن راهنما' | t"
              (click)="closeHelp.emit()"
              class="inline-flex h-10 w-10 items-center justify-center rounded-xl text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-white/10 dark:hover:text-white"
            >
              <app-dooz-icon name="close" />
            </button>
          </div>

          <div class="divide-y divide-slate-200 text-sm leading-relaxed text-slate-700 dark:divide-white/10 dark:text-slate-300">
            <div class="py-3.5">
              <h3 class="mb-1 font-bold text-slate-950 dark:text-white">{{ 'دوز ۳ تایی' | t }}</h3>
              <p>{{ 'در حالت کلاسیک، سه مهرهٔ هم‌رنگ در یک ردیف، ستون یا قطر برنده می‌شود. در حالت بی‌نهایت، وقتی هر سه مهره‌ات روی صفحه‌اند، مهره‌ای را که می‌خواهی جابه‌جا کنی انتخاب کن و بعد یک خانهٔ خالی را بزن.' | t }}</p>
            </div>
            <div class="py-3.5">
              <h3 class="mb-1 font-bold text-slate-950 dark:text-white">{{ 'قوانین دوز ۹ و ۱۲ تایی' | t }}</h3>
              <p>{{ 'اول مهره‌ها را یکی‌یکی بچین. با هر دوز می‌توانی یک مهرهٔ مجاز حریف را برداری. بعد از چیدن، مهره‌ها فقط به نقطه‌های خالی مجاور حرکت می‌کنند. با «پرواز مجاز» می‌توانی با ۳ مهره به هر نقطهٔ خالی بروی. اگر «با ۳ مهره بباز» روشن باشد، وقتی مجموع مهره‌های روی صفحه و در دست یک بازیکن به ۳ برسد، بازی تمام می‌شود.' | t }}</p>
            </div>
            <div class="py-3.5">
              <h3 class="mb-1 font-bold text-slate-950 dark:text-white">{{ 'بازی آنلاین و وای‌فای' | t }}</h3>
              <p>{{ 'برای بازی از راه دور، از «با دوست» وارد بازی با اینترنت شو، اتاق بساز و کد بازی یا لینک دعوت را بفرست. برای بازی بدون اینترنت، هر دو گوشی اندرویدی را به یک وای‌فای یا هات‌اسپات وصل کن و فقط کد بازی را از گوشی میزبان به گوشی دوم بده. در طول بازی می‌توانی پیام آماده یا پیام خودت را بفرستی.' | t }}</p>
            </div>
            <div class="py-3.5">
              <h3 class="mb-1 font-bold text-slate-950 dark:text-white">{{ 'تغییر تنظیمات در همان اتاق' | t }}</h3>
              <p>{{ 'در بازی آنلاین یا وای‌فای، میزبان از «تنظیمات اتاق» می‌تواند نوع دوز، قانون بازی و زمان نوبت را تغییر دهد. با اعمال تغییرات، دست تازه‌ای در همان اتاق شروع می‌شود.' | t }}</p>
            </div>
            <div class="py-3.5">
              <h3 class="mb-1 font-bold text-slate-950 dark:text-white">{{ 'نمای بازی و شخصی‌سازی' | t }}</h3>
              <p>{{ 'برای بازیکن تازه، تم روشن و نمای سه‌بعدی پیش‌فرض است. در بخش «نمای بازی» می‌توانی دوبعدی را انتخاب کنی. از «شخصی‌سازی» هم می‌توانی ظاهر صفحه، مهره‌ها و محیط را حتی در میانهٔ بازی تغییر بدهی.' | t }}</p>
            </div>
            <div class="py-3.5">
              <h3 class="mb-1 font-bold text-slate-950 dark:text-white">{{ 'سکه‌ها و بستهٔ دوز ۱۲ تایی' | t }}</h3>
              <p>{{ 'روی شمارندهٔ سکه یا «تاریخچهٔ سکه‌ها» در پروفایل بزن تا منبع دریافت سکه‌ها را ببینی. در نسخهٔ اندروید بازار، خرید بستهٔ دوز ۱۲ تایی، این حالت و تم‌های پولی را با هم باز می‌کند.' | t }}</p>
            </div>
            <div class="py-3.5">
              <h3 class="mb-1 font-bold text-slate-950 dark:text-white">{{ 'مسیر حریف‌ها و بازی دونفره' | t }}</h3>
              <p>{{ 'در «با حریف هوشمند» مرحله و سختی حریف را ببین و با پیشرفت، حریف‌های تازه را باز کن. در بازی با ربات می‌توانی مهره و شروع‌کننده را انتخاب کنی. برای بازی نوبتی روی یک دستگاه، گزینهٔ بازی روی همین گوشی را از «با دوست» بزن.' | t }}</p>
            </div>
            <div class="py-3.5">
              <h3 class="mb-1 font-bold text-slate-950 dark:text-white">{{ 'ابزارهای مسابقه و ادامهٔ بازی' | t }}</h3>
              <p>{{ 'کادر پررنگ بازیکن نشان می‌دهد نوبت چه کسی است. از «گزینه‌های بازی» به کنترل‌هایی مثل راهنمای حرکت، برگشت، شروع دوباره، صدا و تمام‌صفحه دسترسی داری. وقتی گزینهٔ ذخیره هنگام خروج نمایش داده می‌شود، می‌توانی همان دست را بعداً از صفحهٔ اول ادامه بدهی.' | t }}</p>
            </div>
            <div class="py-3.5">
              <h3 class="mb-1 font-bold text-slate-950 dark:text-white">{{ 'مسابقهٔ شبکه‌ای و مرور دست' | t }}</h3>
              <p>{{ 'در اتاق شبکه‌ای می‌توانی ساعت نوبت و نوع مسابقه، مثل سری سه برد، را انتخاب کنی. اگر اتصال قطع شد، «دوباره وصل شو» را امتحان کن. پیشنهاد مساوی در گزینه‌های مسابقه است. پس از دست، اگر بازپخش یا مرور مربی در دسترس باشد، حرکت‌ها را دوباره ببین و موقعیت‌های مهم را بررسی کن.' | t }}</p>
            </div>
            <div class="py-3.5">
              <h3 class="mb-1 font-bold text-slate-950 dark:text-white">{{ 'معمای امروز، نشان‌ها و کارنامه' | t }}</h3>
              <p>{{ 'از صفحهٔ اول «معمای امروز» را حل کن و نتیجه را با دوستانت به اشتراک بگذار. در پروفایل، کارنامهٔ برد و باخت، رکوردها، دست‌های اخیر و نشان‌ها را ببین. در تب ویرایش هم نام و آواتار یا عکس پروفایلت را عوض کن.' | t }}</p>
            </div>
            <div class="py-3.5">
              <h3 class="mb-1 font-bold text-slate-950 dark:text-white">{{ 'فروشگاه، پاداش و تنظیمات برنامه' | t }}</h3>
              <p>{{ 'در فروشگاه می‌توانی برای آواتار، مهره و صفحه سکه خرج کنی و پاداش ورود روزانه را بگیری. هرجا گزینهٔ تبلیغ جایزه‌دار فعال باشد، تماشای کامل آن پاداش می‌دهد. از تنظیمات برنامه هم زبان، صدای مهره‌ها، موسیقی و محدودیت مدت بازی را عوض کن.' | t }}</p>
            </div>
            <div class="py-3.5">
              <h3 class="mb-1 font-bold text-slate-950 dark:text-white">{{ 'میان‌برهای صفحه‌کلید' | t }}</h3>
              <p>
                {{ 'در دوز ۳ تایی کلیدهای' | t }} <strong class="text-slate-950 dark:text-white">{{ '۱ تا ۹' | t }}</strong> {{ 'برای انتخاب خانه‌ها، کلید' | t }} <strong class="text-slate-950 dark:text-white">F</strong> {{ 'برای حالت تمام‌صفحه، کلید' | t }} <strong class="text-slate-950 dark:text-white">Esc</strong> {{ 'برای خروج، کلید' | t }} <strong class="text-slate-950 dark:text-white">H</strong> {{ 'برای پیشنهاد حرکت، کلید' | t }} <strong class="text-slate-950 dark:text-white">Z</strong> {{ 'برای بازگشت و کلید' | t }} <strong class="text-slate-950 dark:text-white">R</strong> {{ 'برای شروع مجدد کار می‌کنند.' | t }}
              </p>
            </div>
            <div class="py-3.5">
              <h3 class="mb-1 font-bold text-slate-950 dark:text-white">{{ 'فواید بازی دوز' | t }}</h3>
              <p>
                {{ 'بازی دوز علاوه بر سرگرمی سالم خانوادگی، تمرکز، حافظهٔ کاری، پیش‌بینی چندحرکته، تشخیص الگوی فضایی و تصمیم‌گیری راهبردی را در تمام رده‌های سنی تقویت می‌کند؛ خصوصاً در حالت بی‌نهایت ۳×۳ و دوزهای ۹ و ۱۲ خانه‌ای.' | t }}
              </p>
            </div>
          </div>

          <div class="mt-5 flex flex-wrap items-center justify-between gap-2.5">
            <button
              type="button"
              (click)="openHistory.emit()"
              class="inline-flex min-h-[42px] items-center gap-2 rounded-xl border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-800 transition-colors hover:border-teal-500 hover:text-teal-700 dark:border-white/15 dark:text-slate-200 dark:hover:border-teal-400 dark:hover:text-teal-300"
            >
              <app-dooz-icon name="arch" class="!h-[18px] !w-[18px] !text-[18px]" />
              <span>{{ 'تاریخچهٔ دوز' | t }}</span>
            </button>
            <button
              type="button"
              (click)="closeHelp.emit()"
              class="inline-flex min-h-[42px] items-center gap-2 rounded-xl bg-teal-600 px-5 py-2 text-sm font-bold text-white transition-colors hover:bg-teal-500 dark:bg-teal-400 dark:text-slate-950 dark:hover:bg-teal-300"
            >
              <app-dooz-icon name="check" class="!h-[18px] !w-[18px] !text-[18px]" />
              <span>{{ 'متوجه شدم' | t }}</span>
            </button>
          </div>
        </div>
      </div>
    }
  `,
})
export class AppModals {
  private readonly resetDialog = viewChild<ElementRef<HTMLDialogElement>>('resetDialog');
  private readonly matchExitDialog = viewChild<ElementRef<HTMLDialogElement>>('matchExitDialog');

  private syncModalDialog(dialog: HTMLDialogElement | undefined, onCleanup: (fn: () => void) => void): void {
    if (!dialog) return;
    if (typeof dialog.showModal === 'function') {
      if (!dialog.open) dialog.showModal();
    } else {
      dialog.setAttribute('open', '');
    }
    onCleanup(() => {
      if (dialog.open) {
        if (typeof dialog.close === 'function') dialog.close();
        else dialog.removeAttribute('open');
      }
    });
  }

  constructor() {
    effect(onCleanup => this.syncModalDialog(this.resetDialog()?.nativeElement, onCleanup));
    effect(onCleanup => this.syncModalDialog(this.matchExitDialog()?.nativeElement, onCleanup));
  }
  readonly storeService = inject(StoreService);
  readonly twelveBilling = inject(TwelveBilling);

  readonly showHelp = input.required<boolean>();
  readonly resetConfirmOpen = input.required<boolean>();
  readonly matchExitConfirmOpen = input<boolean>(false);
  readonly canSaveMatchOnExit = input<boolean>(false);
  readonly multiplayerExit = input(false);
  readonly qaCodeControl = input.required<FormControl<string>>();
  readonly qaCodeError = input<string | null>(null);
  readonly qaStatusMessage = input<string | null>(null);

  readonly submitQaCode = output<void>();
  readonly runQaAction = output<QaActionId>();
  readonly closeResetConfirm = output<void>();
  readonly resetStatsOnly = output<void>();
  readonly resetFullProgress = output<void>();
  readonly saveAndExitMatch = output<void>();
  readonly discardAndExitMatch = output<void>();
  readonly cancelMatchExit = output<void>();
  readonly closeHelp = output<void>();
  readonly openHistory = output<void>();
}
