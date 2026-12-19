import { ChangeDetectionStrategy, Component, inject, output, signal } from '@angular/core';
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { I18n, TranslatePipe } from '../i18n';
import { DoozIcon } from '../ui/dooz-icon';
import { OnlineClient } from './online-client';
import { PlayerAvatarComponent } from './player-avatar';
import { PlayerProfile } from './player-profile';

@Component({
  selector: 'app-online-auth-panel',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [TranslatePipe, ReactiveFormsModule, DoozIcon, PlayerAvatarComponent],
  template: `
    @if (online.account(); as user) {
      <div class="rounded-2xl border border-teal-500/30 bg-white/95 p-3.5 shadow-sm dark:border-teal-400/25 dark:bg-[#17212b]">
        <div class="flex items-center justify-between gap-3">
          <div class="flex min-w-0 items-center gap-2.5">
            <app-player-avatar [avatar]="user.avatar" [label]="user.username" class="!h-11 !w-11" />
            <div class="min-w-0">
              <div class="flex flex-wrap items-center gap-1.5">
                <strong class="truncate text-sm font-extrabold text-slate-900 dark:text-white">{{ user.username }}</strong>
                <span class="rounded-full bg-emerald-500/15 px-2 py-0.5 text-[10px] font-extrabold text-emerald-700 dark:text-emerald-300">
                  {{ user.rankTitle | t }}
                </span>
              </div>
              <div class="mt-1 flex flex-wrap items-center gap-2 text-[11px] font-bold text-slate-600 tabular-nums dark:text-slate-300">
                <span class="text-amber-600 dark:text-amber-300">{{ 'امتیاز: {0}' | t: [n(user.points)] }}</span>
                <span>·</span>
                <span class="text-emerald-600 dark:text-emerald-300">{{ 'برد: {0}' | t: [n(user.wins)] }}</span>
                <span>·</span>
                <span>{{ 'مساوی: {0}' | t: [n(user.draws)] }}</span>
                <span>·</span>
                <span class="text-rose-600 dark:text-rose-300">{{ 'باخت: {0}' | t: [n(user.losses)] }}</span>
              </div>
            </div>
          </div>
          <button
            type="button"
            (click)="online.logout()"
            class="inline-flex min-h-9 shrink-0 items-center gap-1 rounded-xl border border-rose-500/30 bg-rose-500/10 px-2.5 text-[11px] font-bold text-rose-700 transition-colors hover:bg-rose-500/20 dark:text-rose-300"
            [title]="'خروج از حساب آنلاین' | t"
          >
            <app-dooz-icon name="logout" class="!h-3.5 !w-3.5" />
            <span>{{ 'خروج' | t }}</span>
          </button>
        </div>
        <div class="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-slate-200/80 pt-2.5 dark:border-white/10">
          <span class="text-[11px] text-slate-500 dark:text-slate-400">
            {{ 'برد +۳ · مساوی +۱ · باخت ۰ امتیاز (فقط حریف تصادفی)' | t }}
          </span>
          <button
            type="button"
            (click)="leaderboardRequested.emit()"
            class="inline-flex min-h-9 items-center gap-1.5 rounded-xl bg-amber-500/15 px-3 py-1.5 text-xs font-extrabold text-amber-800 transition-colors hover:bg-amber-500/25 dark:text-amber-200"
          >
            <app-dooz-icon name="trophy" class="!h-4 !w-4 text-amber-500" />
            <span>{{ '۲۰ نفر برتر' | t }}</span>
          </button>
        </div>
      </div>
    } @else {
      <div class="rounded-2xl border border-slate-200 bg-white/95 p-4 shadow-sm dark:border-white/10 dark:bg-[#17212b]">
        <div class="mb-3 flex items-center justify-between gap-2">
          <div>
            <h2 class="text-sm font-extrabold text-slate-900 dark:text-white">{{ 'حساب بازی آنلاین' | t }}</h2>
            <p class="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
              {{ 'برای بازی آنلاین یک‌بار وارد شو؛ نام و امتیازت همیشه روی گوشی ذخیره می‌ماند.' | t }}
            </p>
          </div>
          <button
            type="button"
            (click)="leaderboardRequested.emit()"
            class="inline-flex min-h-9 shrink-0 items-center gap-1 rounded-xl bg-amber-500/15 px-2.5 py-1.5 text-[11px] font-extrabold text-amber-800 dark:text-amber-200"
          >
            <app-dooz-icon name="trophy" class="!h-3.5 !w-3.5 text-amber-500" />
            <span>{{ '۲۰ نفر برتر' | t }}</span>
          </button>
        </div>

        <div class="mb-3 grid grid-cols-2 gap-1.5 rounded-xl bg-slate-100 p-1 dark:bg-black/30">
          <button
            type="button"
            (click)="switchMode('login')"
            [class]="mode() === 'login'
              ? 'min-h-9 rounded-lg bg-white text-xs font-extrabold text-slate-900 shadow-xs dark:bg-[#243445] dark:text-white'
              : 'min-h-9 rounded-lg text-xs font-bold text-slate-500 dark:text-slate-400'"
          >
            {{ 'ورود به حساب' | t }}
          </button>
          <button
            type="button"
            (click)="switchMode('register')"
            [class]="mode() === 'register'
              ? 'min-h-9 rounded-lg bg-white text-xs font-extrabold text-slate-900 shadow-xs dark:bg-[#243445] dark:text-white'
              : 'min-h-9 rounded-lg text-xs font-bold text-slate-500 dark:text-slate-400'"
          >
            {{ 'ساخت حساب جدید' | t }}
          </button>
        </div>

        <form class="space-y-2.5" (submit)="$event.preventDefault(); submit()">
          <label class="block space-y-1">
            <span class="text-xs font-bold text-slate-700 dark:text-slate-300">{{ 'نام کاربری (۳ تا ۱۸ حرف)' | t }}</span>
            <input
              id="online-auth-username"
              name="username"
              type="text"
              maxlength="18"
              autocomplete="username"
              [formControl]="usernameControl"
              [placeholder]="'مثلاً: علی_دوز' | t"
              class="min-h-11 w-full rounded-xl border border-slate-300 bg-white px-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-500 focus:outline-none dark:border-white/15 dark:bg-[#0e1621] dark:text-white"
            />
          </label>
          <label class="block space-y-1">
            <span class="text-xs font-bold text-slate-700 dark:text-slate-300">{{ 'رمز عبور (حداقل ۴ کاراکتر)' | t }}</span>
            <input
              id="online-auth-password"
              name="password"
              type="password"
              dir="ltr"
              maxlength="72"
              [autocomplete]="mode() === 'login' ? 'current-password' : 'new-password'"
              [formControl]="passwordControl"
              placeholder="••••"
              class="min-h-11 w-full rounded-xl border border-slate-300 bg-white px-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-500 focus:outline-none dark:border-white/15 dark:bg-[#0e1621] dark:text-white"
            />
          </label>

          @if (localError() || online.authError(); as err) {
            <p role="alert" class="text-xs font-bold text-rose-600 dark:text-rose-300">{{ err | t }}</p>
          }

          <button
            type="submit"
            [disabled]="online.authBusy()"
            class="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-teal-600 px-4 text-sm font-extrabold text-white shadow-sm transition-colors hover:bg-teal-500 disabled:opacity-60"
          >
            <app-dooz-icon [name]="mode() === 'login' ? 'login' : 'profile'" class="!h-4 !w-4" />
            <span>
              {{ online.authBusy()
                ? ('در حال اتصال…' | t)
                : (mode() === 'login' ? 'ورود و ادامه' : 'ثبت‌نام و شروع') | t }}
            </span>
          </button>
        </form>
      </div>
    }
  `,
})
export class OnlineAuthPanel {
  readonly leaderboardRequested = output<void>();
  protected readonly online = inject(OnlineClient);
  private readonly profile = inject(PlayerProfile);
  private readonly i18n = inject(I18n);
  protected readonly n = this.i18n.digits;
  protected readonly mode = signal<'login' | 'register'>(this.online.lastUsername() ? 'login' : 'register');
  protected readonly localError = signal<string | null>(null);
  protected readonly usernameControl = new FormControl(this.online.lastUsername() || this.profile.name(), {
    nonNullable: true,
    validators: [Validators.required, Validators.minLength(3), Validators.maxLength(18)],
  });
  protected readonly passwordControl = new FormControl('', {
    nonNullable: true,
    validators: [Validators.required, Validators.minLength(4), Validators.maxLength(72)],
  });

  protected switchMode(next: 'login' | 'register'): void {
    this.mode.set(next);
    this.localError.set(null);
    this.online.authError.set(null);
  }

  protected submit(): void {
    const username = this.usernameControl.value.trim();
    const password = this.passwordControl.value;
    if (username.length < 3 || username.length > 18) {
      this.localError.set('نام کاربری باید بین ۳ تا ۱۸ حرف باشد.');
      return;
    }
    if (password.length < 4) {
      this.localError.set('رمز عبور باید حداقل ۴ کاراکتر باشد.');
      return;
    }
    this.localError.set(null);
    const avatar = this.profile.avatar();
    if (this.mode() === 'login') {
      this.online.login(username, password, avatar);
    } else {
      this.online.register(username, password, avatar);
    }
  }
}
