import { I18n, TranslatePipe } from '../i18n';
import { inject, ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { BoardColorTokens, resolveBoardColorTokens } from './color-palette';
import { BoardTheme, CellValue, ColorMode, PieceStyle, Player, WinResult } from './dooz.types';
import { DoozPieceSvg } from './dooz-piece-svg';

let nextDoozBoardUid = 1;

@Component({
  selector: 'app-dooz-board',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [TranslatePipe, DoozPieceSvg],
  template: `
    <div
      class="relative mx-auto w-full overflow-hidden rounded-2xl border p-4 shadow-[0_14px_34px_rgba(0,0,0,0.34),inset_0_1px_0_rgba(255,255,255,0.16)] transition-colors duration-200 sm:p-5"
      [class.max-w-[430px]]="!expanded()"
      [class.max-w-[min(68dvh,600px)]]="expanded()"
      [class.backdrop-blur-md]="theme() === 'glass' || theme() === 'aurora_glass'"
      [class.shadow-[inset_0_1px_1px_rgba(255,255,255,0.45),0_14px_36px_rgba(0,0,0,0.34)]]="theme() === 'glass' || theme() === 'aurora_glass'"
      [style.background-color]="boardTokens().frameBg"
      [style.background-image]="tabletop() ? 'var(--surface-finish)' : null"
      [style.border-color]="boardTokens().borderColor"
    >
      <!-- Theme-specific artisanal surface texture & corner ornaments -->
      <svg
        viewBox="0 0 300 300"
        preserveAspectRatio="none"
        class="pointer-events-none absolute inset-0 h-full w-full"
        aria-hidden="true"
      >
        <defs>
          <radialGradient [attr.id]="uid('boardGlow')" cx="36%" cy="28%" r="78%">
            <stop offset="0%" stop-color="rgba(255,255,255,0.12)" />
            <stop offset="55%" stop-color="rgba(255,255,255,0)" />
            <stop offset="100%" stop-color="rgba(0,0,0,0.26)" />
          </radialGradient>
          <pattern [attr.id]="uid('boardTex')" width="60" height="60" patternUnits="userSpaceOnUse">
            @switch (theme()) {
              @case ('walnut') {
                <path d="M0 12 Q15 8 30 12 T60 12 M0 34 Q18 38 36 34 T60 34 M0 52 Q14 48 30 52 T60 52" fill="none" stroke="rgba(255,220,170,0.08)" stroke-width="1.2" />
              }
              @case ('wood_stone') {
                <path d="M0 12 Q15 8 30 12 T60 12 M0 38 Q18 42 36 38 T60 38" fill="none" stroke="rgba(217,119,6,0.14)" stroke-width="1.2" />
                <circle cx="18" cy="24" r="1.1" fill="rgba(255,255,255,0.08)" /><circle cx="46" cy="50" r="1" fill="rgba(0,0,0,0.18)" />
              }
              @case ('tile') {
                <rect x="2" y="2" width="56" height="56" rx="4" fill="none" stroke="rgba(126,210,223,0.12)" stroke-width="1" />
                <path d="M30 6 L54 30 L30 54 L6 30 Z" fill="none" stroke="rgba(253,230,138,0.1)" stroke-width="1" />
              }
              @case ('turquoise_tile') {
                <rect x="2" y="2" width="56" height="56" rx="4" fill="none" stroke="rgba(126,210,223,0.16)" stroke-width="1" />
                <path d="M30 6 L54 30 L30 54 L6 30 Z" fill="none" stroke="rgba(253,230,138,0.14)" stroke-width="1.1" />
                <circle cx="30" cy="30" r="2.2" fill="rgba(253,230,138,0.16)" />
              }
              @case ('paper_grid') {
                <path d="M0 20 H60 M0 40 H60 M0 60 H60 M20 0 V60 M40 0 V60 M60 0 V60" stroke="rgba(59,130,246,0.14)" stroke-width="0.9" />
              }
              @case ('pixel_arcade') {
                <rect x="4" y="4" width="4" height="4" fill="rgba(34,211,238,0.12)" />
                <rect x="34" y="34" width="4" height="4" fill="rgba(244,63,94,0.12)" />
              }
              @case ('bamboo_garden') {
                <path d="M15 0 V60 M45 0 V60" stroke="rgba(190,242,100,0.12)" stroke-width="2" />
                <path d="M8 20 H22 M38 42 H52" stroke="rgba(255,255,255,0.14)" stroke-width="1.4" />
              }
              @case ('neon_grid') {
                <path d="M0 30 H60 M30 0 V60" stroke="rgba(34,211,238,0.16)" stroke-width="0.9" />
                <circle cx="30" cy="30" r="1.5" fill="rgba(236,72,153,0.35)" />
              }
              @case ('japanese_shoji') {
                <path d="M0 30 H60 M30 0 V60" stroke="rgba(120,53,15,0.12)" stroke-width="1.3" />
                <rect x="5" y="5" width="50" height="50" fill="none" stroke="rgba(120,53,15,0.07)" stroke-width="0.9" />
              }
              @case ('ice_flame_arena') {
                <path d="M0 60 L30 30 L60 0" stroke="rgba(56,189,248,0.12)" stroke-width="1" />
                <path d="M0 0 L30 30 L60 60" stroke="rgba(249,115,22,0.1)" stroke-width="1" />
              }
              @case ('cosmos_nebula') {
                <circle cx="14" cy="18" r="1.1" fill="rgba(254,240,138,0.45)" />
                <circle cx="48" cy="12" r="0.9" fill="rgba(165,243,252,0.45)" />
                <circle cx="36" cy="46" r="1.2" fill="rgba(249,168,212,0.35)" />
              }
              @case ('imperial_palace') {
                <path d="M30 4 L56 30 L30 56 L4 30 Z" fill="none" stroke="rgba(251,191,36,0.13)" stroke-width="1" />
                <circle cx="30" cy="30" r="8" fill="none" stroke="rgba(253,230,138,0.1)" stroke-width="0.9" />
              }
              @case ('obsidian_sanctum') {
                <polygon points="30,6 50,18 50,42 30,54 10,42 10,18" fill="none" stroke="rgba(251,113,133,0.11)" stroke-width="0.9" />
              }
              @case ('simorgh_throne') {
                <polygon points="30,8 35,23 50,18 45,33 56,30 45,39 50,52 35,45 30,56 25,45 10,52 15,39 4,30 15,33 10,18 25,23" fill="none" stroke="rgba(251,191,36,0.13)" stroke-width="0.9" />
              }
              @case ('ocean_reef') {
                <path d="M0 24 Q15 16 30 24 T60 24 M0 48 Q15 40 30 48 T60 48" fill="none" stroke="rgba(125,211,252,0.14)" stroke-width="1.2" />
              }
              @case ('aurora_glass') {
                <path d="M-10 45 Q25 15 65 25" fill="none" stroke="rgba(94,234,212,0.18)" stroke-width="6" />
                <circle cx="22" cy="18" r="1" fill="rgba(255,255,255,0.4)" />
              }
              @case ('felt') {
                <circle cx="14" cy="18" r="0.8" fill="rgba(255,255,255,0.08)" />
                <circle cx="44" cy="40" r="0.8" fill="rgba(0,0,0,0.18)" />
              }
            }
          </pattern>
        </defs>
        <rect x="0" y="0" width="300" height="300" [attr.fill]="'url(#' + uid('boardTex') + ')'" />
        <rect x="0" y="0" width="300" height="300" [attr.fill]="'url(#' + uid('boardGlow') + ')'" />
        <!-- Corner ornamental pins / brackets -->
        @for (corner of cornerRivets; track $index) {
          <circle [attr.cx]="corner.x" [attr.cy]="corner.y" r="3" [attr.fill]="boardTokens().socketStroke" opacity="0.52" />
          <circle [attr.cx]="corner.x - 0.7" [attr.cy]="corner.y - 0.7" r="1" fill="rgba(255,255,255,0.55)" />
        }
      </svg>

      <!-- Subtle luxury inlaid inner border line -->
      <div
        class="pointer-events-none absolute inset-2 rounded-xl border border-white/15"
        aria-hidden="true"
      ></div>

      <div
        dir="ltr"
        role="grid"
        [attr.aria-label]="'صفحه بازی دوز سه در سه' | t"
        class="relative grid aspect-square w-full grid-cols-3 grid-rows-3 gap-3 sm:gap-3.5"
      >
        @for (cell of board(); track $index) {
          <button
            type="button"
            role="gridcell"
            [disabled]="!canSelect($index)"
            [attr.aria-selected]="relocationPlayer() && cell === relocationPlayer() ? isSelectedCell($index) : null"
            [attr.aria-label]="getCellAriaLabel($index, cell)"
            (click)="onSelect($index)"
            class="group relative flex aspect-square min-h-0 w-full items-center justify-center rounded-xl border transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-400"
            [style.background-color]="getCellBackground($index)"
            [style.border-color]="getCellBorderColor($index)"
            [class.backdrop-blur-sm]="theme() === 'glass'"
            [class.shadow-[inset_0_2px_6px_rgba(0,0,0,0.34)]]="!isLightNeutral() && !customBoardColor() && theme() !== 'glass'"
            [class.shadow-[inset_0_1px_1px_rgba(255,255,255,0.38)]]="theme() === 'glass'"
            [class.shadow-xs]="isLightNeutral() && !customBoardColor()"
            [class.hover:brightness-110]="canSelect($index)"
            [class.border-dashed]="isHintCell($index)"
            [class.ring-2]="isSelectedCell($index)"
            [class.ring-amber-400]="isSelectedCell($index)"
            [class.opacity-45]="winResult() !== null && !isWinningCell($index)"
          >
            @if (showCellNumbers() && cell === null && !disabled()) {
              <span
                class="pointer-events-none absolute top-2 right-2.5 text-[11px] font-medium tabular-nums"
                [class.text-slate-400]="isLightNeutral() && !customBoardColor()"
                [class.text-white/40]="!isLightNeutral() || customBoardColor() !== null"
                aria-hidden="true"
              >
                {{ formatDigit($index + 1) }}
              </span>
            }

            @if (cell !== null) {
              <svg
                appPieceSvg
                [threeD]="tabletop()"
                [player]="cell"
                [style]="pieceStyle()"
                [customColor]="cell === 'X' ? customXColor() : customOColor()"
                class="absolute inset-[10%] h-[80%] w-[80%] transition-opacity duration-150"
              ></svg>
            }

            @if (isSelectedCell($index)) {
              <span
                dir="auto"
                class="pointer-events-none absolute bottom-1.5 text-[10px] font-semibold text-amber-600 dark:text-amber-300"
              >
                {{ 'انتخاب شده' | t }}
              </span>
            } @else if (isHintCell($index)) {
              <span
                dir="auto"
                class="pointer-events-none absolute bottom-1.5 text-[10px] font-semibold text-sky-600 dark:text-sky-300"
              >
                {{ 'پیشنهاد' | t }}
              </span>
            } @else if (isRelocationTarget($index)) {
              <span class="pointer-events-none size-2.5 rounded-full bg-teal-400" aria-hidden="true"></span>
            }
          </button>
        }

        @if (winResult(); as win) {
          <svg
            viewBox="0 0 300 300"
            class="pointer-events-none absolute inset-0 h-full w-full drop-shadow-[0_0_10px_rgba(245,158,11,0.75)]"
            aria-hidden="true"
          >
            <line
              [attr.x1]="win.geometry.x1"
              [attr.y1]="win.geometry.y1"
              [attr.x2]="win.geometry.x2"
              [attr.y2]="win.geometry.y2"
              [attr.stroke]="winLineColor()"
              stroke-width="16"
              stroke-linecap="round"
              opacity="0.28"
            />
            <line
              [attr.x1]="win.geometry.x1"
              [attr.y1]="win.geometry.y1"
              [attr.x2]="win.geometry.x2"
              [attr.y2]="win.geometry.y2"
              [attr.stroke]="winLineColor()"
              stroke-width="8"
              stroke-linecap="round"
              class="animate-win-line"
            />
            <line
              [attr.x1]="win.geometry.x1"
              [attr.y1]="win.geometry.y1"
              [attr.x2]="win.geometry.x2"
              [attr.y2]="win.geometry.y2"
              stroke="rgba(255,255,255,0.75)"
              stroke-width="2.5"
              stroke-linecap="round"
              class="animate-win-line"
            />
          </svg>
        }
      </div>
    </div>
  `,
})
export class DoozBoard {
  private readonly instanceUid = nextDoozBoardUid++;
  readonly cornerRivets = [
    { x: 10, y: 10 },
    { x: 290, y: 10 },
    { x: 10, y: 290 },
    { x: 290, y: 290 },
  ] as const;

  readonly i18n = inject(I18n);
  readonly board = input.required<readonly CellValue[]>();
  readonly currentTurn = input.required<Player>();
  readonly winResult = input<WinResult | null>(null);
  readonly disabled = input<boolean>(false);
  readonly relocationPlayer = input<Player | null>(null);
  readonly selectedIndex = input<number | null>(null);
  readonly lastMoveIndex = input<number | null>(null);
  readonly hintIndex = input<number | null>(null);
  readonly theme = input<BoardTheme>('navy');
  readonly tabletop = input(false);
  readonly pieceStyle = input<PieceStyle>('gemstone');
  readonly colorMode = input<ColorMode>('dark');
  readonly customXColor = input<string | null>(null);
  readonly customOColor = input<string | null>(null);
  readonly customBoardColor = input<string | null>(null);
  readonly showCellNumbers = input<boolean>(true);
  readonly expanded = input<boolean>(false);

  readonly cellSelected = output<number>();

  readonly isLightNeutral = computed<boolean>(
    () => (this.theme() === 'navy' && this.colorMode() === 'light')
      || this.theme() === 'paper_grid'
      || this.theme() === 'japanese_shoji',
  );

  readonly winLineColor = computed<string>(() => {
    switch (this.theme()) {
      case 'neon_grid':
        return '#F0ABFC';
      case 'paper_grid':
      case 'japanese_shoji':
        return '#DC2626';
      case 'bamboo_garden':
        return '#BEF264';
      case 'aurora_glass':
        return '#A7F3D0';
      case 'cosmos_nebula':
        return '#38BDF8';
      default:
        return '#FBBF24';
    }
  });

  readonly boardTokens = computed<BoardColorTokens>(() =>
    resolveBoardColorTokens(this.theme(), this.colorMode(), this.customBoardColor()),
  );

  getCellBackground(index: number): string {
    if (this.isWinningCell(index)) return 'rgba(251, 191, 36, 0.22)';
    if (this.isHintCell(index)) return 'rgba(56, 189, 248, 0.2)';
    if (this.isSelectedCell(index)) return 'rgba(245, 158, 11, 0.22)';
    return this.boardTokens().cellBg;
  }

  getCellBorderColor(index: number): string {
    if (this.isWinningCell(index)) return '#FBBF24';
    if (this.isHintCell(index)) return '#38BDF8';
    if (this.isSelectedCell(index)) return '#FBBF24';
    if (this.isRelocationTarget(index)) return '#2DD4BF';
    if (this.lastMoveIndex() === index) return '#14B8A6';
    return this.boardTokens().borderColor;
  }

  onSelect(index: number): void {
    if (this.canSelect(index)) this.cellSelected.emit(index);
  }

  canSelect(index: number): boolean {
    if (this.disabled()) return false;
    const cell = this.board()[index];
    const player = this.relocationPlayer();
    return cell === null ? player === null || this.selectedIndex() !== null : cell === player;
  }

  isWinningCell(index: number): boolean {
    const win = this.winResult();
    return win !== null && win.cells.includes(index);
  }

  isSelectedCell(index: number): boolean {
    return !this.disabled() && this.relocationPlayer() !== null && this.selectedIndex() === index;
  }

  isRelocationTarget(index: number): boolean {
    return !this.disabled() && this.relocationPlayer() !== null && this.selectedIndex() !== null && this.board()[index] === null;
  }

  isHintCell(index: number): boolean {
    return (
      !this.disabled() &&
      this.winResult() === null &&
      this.hintIndex() === index &&
      this.board()[index] === null
    );
  }

  uid(suffix: string): string {
    return `db-${this.instanceUid}-${suffix}`;
  }

  formatDigit(n: number): string {
    return this.i18n.digits(n);
  }

  getCellAriaLabel(index: number, value: CellValue): string {
    const row = Math.floor(index / 3) + 1;
    const col = (index % 3) + 1;
    const stateText = value === null ? this.i18n.text("خالی") : this.i18n.text("مهره {0}", [value]);
    const selectionNote = this.isSelectedCell(index) ? this.i18n.text("، مهرهٔ انتخاب‌شده") : '';
    const hintNote = this.isHintCell(index) ? this.i18n.text("، حرکت پیشنهادی") : '';
    return this.i18n.text("خانه {0}، ردیف {1} ستون {2}، {3}{4}{5}", [this.i18n.digits(index + 1), this.i18n.digits(row), this.i18n.digits(col), stateText, selectionNote, hintNote]);
  }
}
