import { ChangeDetectionStrategy, Component, inject, input, output } from '@angular/core';
import { I18n, TranslatePipe } from '../i18n';
import { DoozIcon } from '../ui/dooz-icon';
import { CoinService } from './coin.service';
import { ColorPalettePicker } from './color-palette-picker';
import {
  BoardRule,
  BoardTheme,
  ENVIRONMENT_THEMES,
  EnvironmentTheme,
  PieceStyle,
  Player,
  QUICK_EMOTES,
  QuickEmoteId,
  RoundRecord,
  ScoreBoard,
} from './dooz.types';
import { StoreItem } from './item-catalog';
import { RoomSnapshotDto } from './online.types';
import { PlayerStats } from './player-stats';
import { SoundFx } from './sound-fx';

@Component({
  selector: 'app-match-extras-sheet',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [TranslatePipe, DoozIcon, ColorPalettePicker],
  template: `
    <div class="ux-sheet-backdrop" (click)="closed.emit()" aria-hidden="true"></div>
    <aside class="ux-sheet match-extras-sheet" role="dialog" aria-modal="true" [attr.aria-label]="'تنظیمات و جزئیات مسابقه' | t">
      <div class="ux-sheet-handle" aria-hidden="true"></div>
      <div class="ux-sheet-head">
        <h2>{{ 'تنظیمات و جزئیات مسابقه' | t }}</h2>
        <button type="button" class="icon-button" (click)="closed.emit()" [attr.aria-label]="'بستن' | t"><app-dooz-icon name="close" /></button>
      </div>
      <div class="ux-sheet-body space-y-4">
        <div class="rounded-2xl border border-slate-900/10 bg-white/90 p-5 shadow-sm backdrop-blur-md dark:border-white/10 dark:bg-[#171717]/88">
          <div class="mb-4 flex items-baseline justify-between gap-4">
            <h2 class="text-base font-bold text-slate-950 dark:text-white">{{ 'نتایج دست‌ها' | t }}</h2>
            <span class="text-xs text-slate-500 tabular-nums dark:text-slate-400">
              {{ 'مجموع {0} دست' | t: [n(totalRounds())] }}
            </span>
          </div>

          <div class="grid grid-cols-3 divide-x divide-x-reverse divide-slate-900/10 text-center dark:divide-white/10">
            <div
              class="flex flex-col items-center gap-1 border-b-2 px-2 pb-3 transition-colors"
              [class.border-rose-500]="playing() && !waitingOpponent() && activeTurn() === 'X'"
              [class.dark:border-rose-400]="playing() && !waitingOpponent() && activeTurn() === 'X'"
              [class.border-transparent]="!(playing() && !waitingOpponent() && activeTurn() === 'X')"
            >
              <span class="max-w-full truncate text-xs font-semibold text-rose-700 dark:text-rose-300">{{ xLabel() }}</span>
              <span class="text-3xl font-extrabold text-slate-950 tabular-nums dark:text-white">{{ n(scores().X) }}</span>
              <span class="h-4 text-[11px] font-medium text-rose-600 dark:text-rose-300/90">
                {{ playing() && !waitingOpponent() && activeTurn() === 'X' ? ('نوبت فعلی' | t) : '' }}
              </span>
            </div>

            <div class="flex flex-col items-center gap-1 border-b-2 border-transparent px-2 pb-3">
              <span class="text-xs font-semibold text-slate-500 dark:text-slate-400">{{ 'مساوی' | t }}</span>
              <span class="text-3xl font-extrabold text-slate-700 tabular-nums dark:text-slate-200">{{ n(scores().draws) }}</span>
              <span class="h-4 text-[11px] text-slate-400 dark:text-slate-500">
                {{ !isMorris() && boardRule() === 'INFINITE' ? ('بدون مساوی' | t) : '' }}
              </span>
            </div>

            <div
              class="flex flex-col items-center gap-1 border-b-2 px-2 pb-3 transition-colors"
              [class.border-teal-600]="playing() && !waitingOpponent() && activeTurn() === 'O'"
              [class.dark:border-teal-400]="playing() && !waitingOpponent() && activeTurn() === 'O'"
              [class.border-transparent]="!(playing() && !waitingOpponent() && activeTurn() === 'O')"
            >
              <span class="max-w-full truncate text-xs font-semibold text-teal-700 dark:text-teal-300">{{ oLabel() }}</span>
              <span class="text-3xl font-extrabold text-slate-950 tabular-nums dark:text-white">{{ n(scores().O) }}</span>
              <span class="h-4 text-[11px] font-medium text-teal-600 dark:text-teal-300/90">
                {{ playing() && !waitingOpponent() && activeTurn() === 'O' ? ('نوبت فعلی' | t) : '' }}
              </span>
            </div>
          </div>
        </div>

        @if (isOnline() && room(); as r) {
          <div class="space-y-4 rounded-2xl border border-slate-900/10 bg-white/90 p-5 shadow-sm backdrop-blur-md dark:border-white/10 dark:bg-[#171717]/88">
            <div class="flex items-center justify-between gap-2">
              <h2 class="text-base font-bold text-slate-950 dark:text-white">{{ isLan() ? ('با وای‌فای' | t) : ('اتاق آنلاین ({0})' | t: [r.code]) }}</h2>
              <span class="text-xs text-slate-500 dark:text-slate-400">
                {{ r.players.O?.connected && r.players.X?.connected ? ('هر دو بازیکن متصل' | t) : ('در انتظار اتصال' | t) }}
              </span>
            </div>
            <div class="space-y-2">
              <div class="text-xs font-medium text-slate-500 dark:text-slate-400">{{ 'واکنش‌های سریع' | t }}</div>
              <div class="flex flex-wrap gap-1.5">
                @for (em of quickEmotes; track em.id) {
                  <button
                    type="button"
                    (click)="sendEmote.emit(em.id)"
                    class="reaction-button inline-flex min-h-11 items-center gap-2 rounded-xl border px-2 py-1 text-xs font-semibold"
                  >
                    <app-dooz-icon [name]="em.icon" aria-hidden="true" class="reaction-mark" [attr.data-reaction]="em.id" />
                    <span>{{ (em.label | t) }}</span>
                  </button>
                }
              </div>
            </div>
            @if (r.status === 'PLAYING') {
              <div class="grid grid-cols-2 gap-2.5 pt-1">
                <button
                  type="button"
                  [disabled]="youOfferedDraw()"
                  (click)="offerDraw.emit()"
                  class="inline-flex min-h-[42px] items-center justify-center gap-1.5 whitespace-nowrap rounded-xl border border-slate-300 bg-slate-100 px-3 text-xs font-semibold text-slate-800 hover:bg-slate-200 disabled:opacity-50 dark:border-white/10 dark:bg-[#202020] dark:text-slate-100 dark:hover:bg-[#2E2E2E]"
                >
                  <app-dooz-icon name="agreement" class="!h-[17px] !w-[17px] !text-[17px]" />
                  <span>{{ youOfferedDraw() ? ('پیشنهاد ارسال شد' | t) : ('پیشنهاد مساوی' | t) }}</span>
                </button>
                <button
                  type="button"
                  (click)="resign.emit()"
                  class="inline-flex min-h-[42px] items-center justify-center gap-1.5 whitespace-nowrap rounded-xl border border-rose-500/35 bg-rose-50 px-3 text-xs font-semibold text-rose-700 hover:bg-rose-100 dark:border-rose-400/25 dark:bg-rose-500/10 dark:text-rose-200 dark:hover:bg-rose-500/20"
                >
                  <app-dooz-icon name="flag" class="!h-[17px] !w-[17px] !text-[17px]" />
                  <span>{{ 'تسلیم شدن' | t }}</span>
                </button>
              </div>
            }
          </div>
        }

        <div class="rounded-2xl border border-slate-900/10 bg-white/90 p-5 shadow-sm backdrop-blur-md dark:border-white/10 dark:bg-[#171717]/88">
          <div class="mb-4 flex items-center justify-between gap-2">
            <h2 class="text-base font-bold text-slate-950 dark:text-white">{{ 'کنترل‌های بازی' | t }}</h2>
            <button
              type="button"
              (click)="playerStats.toggleColorMode()"
              class="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg border border-slate-300 bg-slate-100 px-2.5 text-xs font-semibold text-slate-800 transition-colors hover:border-teal-500 dark:border-white/15 dark:bg-[#202020] dark:text-slate-100 dark:hover:border-teal-400"
            >
              <app-dooz-icon [name]="playerStats.colorMode() === 'dark' ? 'day' : 'night'" class="!h-[16px] !w-[16px] !text-[16px]" />
              <span>{{ playerStats.colorMode() === 'dark' ? ('تم روشن' | t) : ('تم تاریک' | t) }}</span>
            </button>
          </div>

          <div class="grid grid-cols-2 gap-2.5">
            @if (!isOnline()) {
              <button
                type="button"
                [disabled]="!canHint()"
                (click)="hint.emit()"
                class="inline-flex min-h-[44px] items-center justify-center gap-2 whitespace-nowrap rounded-xl border border-sky-500/35 bg-sky-50 px-3 py-2 text-sm font-semibold text-sky-800 transition-colors hover:bg-sky-100 disabled:opacity-40 dark:border-sky-400/30 dark:bg-sky-500/10 dark:text-sky-200 dark:hover:bg-sky-500/20"
              >
                <app-dooz-icon name="hint" class="!h-[18px] !w-[18px] !text-[18px]" />
                <span>{{ 'پیشنهاد حرکت' | t }}</span>
              </button>

              <button
                type="button"
                [disabled]="!canUndo()"
                (click)="undo.emit()"
                class="inline-flex min-h-[44px] items-center justify-center gap-2 whitespace-nowrap rounded-xl border border-slate-300 bg-slate-100 px-3 py-2 text-sm font-semibold text-slate-800 transition-colors hover:bg-slate-200 disabled:opacity-40 dark:border-white/10 dark:bg-[#202020] dark:text-slate-100 dark:hover:bg-[#2E2E2E]"
              >
                <app-dooz-icon name="undo" class="!h-[18px] !w-[18px] !text-[18px]" />
                <span>{{ 'بازگشت حرکت' | t }}</span>
              </button>

              <button
                type="button"
                (click)="restart.emit()"
                class="inline-flex min-h-[44px] items-center justify-center gap-2 whitespace-nowrap rounded-xl border border-slate-300 bg-slate-100 px-3 py-2 text-sm font-semibold text-slate-800 transition-colors hover:bg-slate-200 dark:border-white/10 dark:bg-[#202020] dark:text-slate-100 dark:hover:bg-[#2E2E2E]"
              >
                <app-dooz-icon name="restart" class="!h-[18px] !w-[18px] !text-[18px]" />
                <span>{{ 'شروع مجدد' | t }}</span>
              </button>
            }

            <button
              type="button"
              (click)="soundFx.toggleMute()"
              class="inline-flex min-h-[44px] items-center justify-center gap-2 whitespace-nowrap rounded-xl border border-slate-300 bg-slate-100 px-3 py-2 text-sm font-semibold text-slate-800 transition-colors hover:bg-slate-200 dark:border-white/10 dark:bg-[#202020] dark:text-slate-100 dark:hover:bg-[#2E2E2E]"
            >
              <app-dooz-icon [name]="soundFx.muted() ? 'mute' : 'sound'" class="!h-[18px] !w-[18px] !text-[18px]" />
              <span>{{ soundFx.muted() ? ('صدا خاموش' | t) : ('صدا روشن' | t) }}</span>
            </button>

            <button
              type="button"
              (click)="toggleFullscreen.emit()"
              class="inline-flex min-h-[44px] items-center justify-center gap-2 whitespace-nowrap rounded-xl border border-teal-600/35 bg-teal-50 px-3 py-2 text-sm font-semibold text-teal-800 transition-colors hover:bg-teal-100 dark:border-teal-400/30 dark:bg-teal-500/10 dark:text-teal-200 dark:hover:bg-teal-500/20"
            >
              <app-dooz-icon [name]="isFullscreen() ? 'fullscreenExit' : 'fullscreen'" class="!h-[18px] !w-[18px] !text-[18px]" />
              <span>{{ isFullscreen() ? ('خروج تمام‌صفحه' | t) : ('تمام‌صفحه' | t) }}</span>
            </button>

            @if (isOnline()) {
              <button
                type="button"
                (click)="leaveRoom.emit()"
                class="inline-flex min-h-[44px] items-center justify-center gap-2 whitespace-nowrap rounded-xl border border-slate-300 bg-slate-100 px-3 py-2 text-sm font-semibold text-slate-800 transition-colors hover:bg-slate-200 dark:border-white/10 dark:bg-[#202020] dark:text-slate-100 dark:hover:bg-[#2E2E2E]"
              >
                <app-dooz-icon name="logout" class="!h-[18px] !w-[18px] !text-[18px]" />
                <span>{{ 'خروج از اتاق' | t }}</span>
              </button>
            }
          </div>

          <div class="mt-4 space-y-3 border-t border-slate-900/10 pt-4 dark:border-white/10">
            <div>
              <div class="mb-2 text-xs font-semibold text-slate-600 dark:text-slate-400">{{ 'محیط بازی' | t }}</div>
              <div class="grid grid-cols-5 gap-1.5">
                @for (env of environmentThemes; track env.id) {
                  <button
                    type="button"
                    (click)="setEnvironment.emit(env.id)"
                    [attr.title]="(env.label | t)"
                    [attr.aria-label]="('تغییر محیط به {0}' | t: [(env.label | t)])"
                    class="relative h-10 overflow-hidden rounded-lg border-2 transition-all"
                    [class.border-teal-600]="playerStats.environment() === env.id"
                    [class.dark:border-teal-400]="playerStats.environment() === env.id"
                    [class.border-slate-300]="playerStats.environment() !== env.id"
                    [class.dark:border-white/10]="playerStats.environment() !== env.id"
                    [style.background]="env.fallbackGradient"
                  >
                    @if (env.imagePath) {
                      <img [src]="env.imagePath" [alt]="(env.label | t)" referrerpolicy="no-referrer" class="h-full w-full object-cover" />
                    } @else {
                      <span class="flex h-full w-full items-center justify-center bg-slate-200 text-slate-700 dark:bg-[#242424] dark:text-teal-300">
                        <app-dooz-icon [name]="env.icon" class="!h-[16px] !w-[16px] !text-[16px]" />
                      </span>
                    }
                  </button>
                }
              </div>
            </div>

            <div>
              <div class="mb-1.5 text-xs font-semibold text-slate-600 dark:text-slate-400">{{ 'طرح مهره' | t }}</div>
              <div class="grid grid-cols-2 gap-1 rounded-xl bg-slate-100 p-1 sm:grid-cols-3 dark:bg-[#0E0E0E]">
                @for (piece of ownedPieces(); track piece.id) {
                  <button
                    type="button"
                    (click)="setPieceStyle.emit($any(piece.assetId))"
                    class="min-h-[32px] truncate rounded-lg px-1 text-[10px] font-semibold transition-colors"
                    [class.bg-white]="playerStats.pieceStyle() === piece.assetId"
                    [class.dark:bg-[#2A2A2A]]="playerStats.pieceStyle() === piece.assetId"
                    [class.text-slate-950]="playerStats.pieceStyle() === piece.assetId"
                    [class.dark:text-white]="playerStats.pieceStyle() === piece.assetId"
                    [class.shadow-xs]="playerStats.pieceStyle() === piece.assetId"
                    [class.text-slate-500]="playerStats.pieceStyle() !== piece.assetId"
                    [class.dark:text-slate-400]="playerStats.pieceStyle() !== piece.assetId"
                  >
                    {{ piece.name | t }}
                  </button>
                }
              </div>
            </div>

            <div>
              <div class="mb-1.5 text-xs font-semibold text-slate-600 dark:text-slate-400">{{ 'جنس صفحه' | t }}</div>
              <div class="grid grid-cols-3 gap-1 rounded-xl bg-slate-100 p-1 dark:bg-[#0E0E0E]">
                @for (boardItem of ownedBoards(); track boardItem.id) {
                  <button
                    type="button"
                    (click)="setBoardTheme.emit($any(boardItem.assetId))"
                    class="min-h-[32px] truncate rounded-lg px-1.5 text-[11px] font-semibold transition-colors"
                    [class.bg-white]="playerStats.boardTheme() === boardItem.assetId"
                    [class.dark:bg-[#2A2A2A]]="playerStats.boardTheme() === boardItem.assetId"
                    [class.text-slate-950]="playerStats.boardTheme() === boardItem.assetId"
                    [class.dark:text-white]="playerStats.boardTheme() === boardItem.assetId"
                    [class.shadow-xs]="playerStats.boardTheme() === boardItem.assetId"
                    [class.text-slate-500]="playerStats.boardTheme() !== boardItem.assetId"
                    [class.dark:text-slate-400]="playerStats.boardTheme() !== boardItem.assetId"
                  >
                    {{ boardItem.name | t }}
                  </button>
                }
              </div>
            </div>

            <app-color-palette-picker />
          </div>
        </div>

        <div class="rounded-2xl border border-slate-900/10 bg-white/90 p-5 shadow-sm backdrop-blur-md dark:border-white/10 dark:bg-[#171717]/88">
          <h2 class="mb-3 text-base font-bold text-slate-950 dark:text-white">{{ 'آمار بازیکن' | t }}</h2>
          <div class="grid grid-cols-3 divide-x divide-x-reverse divide-slate-900/10 text-center text-xs dark:divide-white/10">
            <div class="flex flex-col gap-1 px-2">
              <span class="text-slate-500 dark:text-slate-400">{{ 'موجودی سکه' | t }}</span>
              <span class="inline-flex items-center justify-center gap-1 text-lg font-extrabold text-amber-700 tabular-nums dark:text-amber-300">
                <app-dooz-icon name="coin" />{{ n(coinService.balance()) }}
              </span>
            </div>
            <div class="flex flex-col gap-1 px-2">
              <span class="text-slate-500 dark:text-slate-400">{{ 'برد پیاپی' | t }}</span>
              <span class="text-lg font-extrabold text-teal-700 tabular-nums dark:text-teal-300">{{ n(playerStats.stats().currentStreak) }}</span>
            </div>
            <div class="flex flex-col gap-1 px-2">
              <span class="text-slate-500 dark:text-slate-400">{{ 'بهترین رکورد' | t }}</span>
              <span class="text-lg font-extrabold text-amber-700 tabular-nums dark:text-amber-300">{{ n(playerStats.stats().bestStreak) }}</span>
            </div>
          </div>
        </div>

        @if (!isOnline()) {
          <div class="rounded-2xl border border-slate-900/10 bg-white/90 p-5 shadow-sm backdrop-blur-md dark:border-white/10 dark:bg-[#171717]/88">
            <div class="mb-3 flex items-center justify-between gap-3">
              <h2 class="text-base font-bold text-slate-950 dark:text-white">{{ 'دست‌های اخیر' | t }}</h2>
              @if (totalRounds() > 0) {
                <button
                  type="button"
                  (click)="clearHistory.emit()"
                  class="inline-flex items-center gap-1 whitespace-nowrap text-xs font-medium text-slate-500 transition-colors hover:text-rose-600 dark:text-slate-400 dark:hover:text-rose-300"
                >
                  <app-dooz-icon name="trash" class="!h-[16px] !w-[16px] !text-[16px]" />
                  <span>{{ 'پاک کردن' | t }}</span>
                </button>
              }
            </div>

            @if (recentRounds().length === 0) {
              <p class="py-2 text-sm text-slate-600 dark:text-slate-400">
                {{ 'هنوز هیچ دستی به پایان نرسیده است. اولین حرکت را روی صفحه انجام دهید.' | t }}
              </p>
            } @else {
              <ul class="divide-y divide-slate-900/10 text-sm dark:divide-white/10">
                @for (round of recentRounds(); track round.id) {
                  <li class="flex items-center justify-between gap-3 py-2.5">
                    <div class="flex items-center gap-2">
                      <span class="text-xs text-slate-500 tabular-nums">{{ 'دست {0}' | t: [n(round.id)] }}</span>
                      <span aria-hidden="true" class="text-slate-400 dark:text-slate-600">·</span>
                      <span
                        class="font-semibold"
                        [class.text-rose-700]="round.winner === 'X'"
                        [class.dark:text-rose-300]="round.winner === 'X'"
                        [class.text-teal-700]="round.winner === 'O'"
                        [class.dark:text-teal-300]="round.winner === 'O'"
                        [class.text-slate-600]="round.winner === 'DRAW'"
                        [class.dark:text-slate-300]="round.winner === 'DRAW'"
                      >
                        {{ roundResultText(round) }}
                      </span>
                    </div>
                    <span class="text-xs text-slate-500 tabular-nums dark:text-slate-400">{{ roundMetaText(round) }}</span>
                  </li>
                }
              </ul>
            }
          </div>
        }
      </div>
    </aside>
  `,
})
export class MatchExtrasSheet {
  private readonly i18n = inject(I18n);
  readonly n = this.i18n.digits;
  readonly playerStats = inject(PlayerStats);
  readonly soundFx = inject(SoundFx);
  readonly coinService = inject(CoinService);
  readonly environmentThemes = ENVIRONMENT_THEMES;
  readonly quickEmotes = QUICK_EMOTES;

  readonly playing = input.required<boolean>();
  readonly waitingOpponent = input.required<boolean>();
  readonly activeTurn = input.required<Player>();
  readonly totalRounds = input.required<number>();
  readonly scores = input.required<ScoreBoard>();
  readonly isMorris = input.required<boolean>();
  readonly boardRule = input.required<BoardRule>();
  readonly xLabel = input.required<string>();
  readonly oLabel = input.required<string>();
  readonly isOnline = input.required<boolean>();
  readonly isLan = input.required<boolean>();
  readonly room = input<RoomSnapshotDto | null>(null);
  readonly youOfferedDraw = input<boolean>(false);
  readonly canHint = input<boolean>(false);
  readonly canUndo = input<boolean>(false);
  readonly isFullscreen = input<boolean>(false);
  readonly recentRounds = input.required<readonly RoundRecord[]>();
  readonly ownedPieces = input.required<readonly StoreItem[]>();
  readonly ownedBoards = input.required<readonly StoreItem[]>();

  readonly closed = output<void>();
  readonly sendEmote = output<QuickEmoteId>();
  readonly offerDraw = output<void>();
  readonly resign = output<void>();
  readonly hint = output<void>();
  readonly undo = output<void>();
  readonly restart = output<void>();
  readonly toggleFullscreen = output<void>();
  readonly leaveRoom = output<void>();
  readonly setEnvironment = output<EnvironmentTheme>();
  readonly setPieceStyle = output<PieceStyle>();
  readonly setBoardTheme = output<BoardTheme>();
  readonly clearHistory = output<void>();

  roundResultText(record: RoundRecord): string {
    if (record.winner === 'DRAW') return this.i18n.text('مساوی');
    return this.i18n.text('برد {0}', [record.winner]);
  }

  roundMetaText(record: RoundRecord): string {
    const variantLabel =
      record.variant === 'NINE'
        ? this.i18n.text('۹ تایی')
        : record.variant === 'TWELVE'
          ? this.i18n.text('۱۲ تایی')
          : record.rule === 'CLASSIC'
            ? this.i18n.text('۳ تایی کلاسیک')
            : this.i18n.text('۳ تایی بی‌نهایت');
    return this.i18n.text('{0} · {1} حرکت', [variantLabel, this.n(record.moves)]);
  }
}
