import { TranslatePipe } from '../i18n';
import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { DoozIcon } from '../ui/dooz-icon';
import {
  CURATED_COLOR_SWATCHES,
  getDefaultPieceHex,
  normalizeHex,
  resolveBoardColorTokens,
} from './color-palette';
import { PlayerStats } from './player-stats';
import { SoundFx } from './sound-fx';

type PaletteTarget = 'X' | 'O' | 'BOARD';

@Component({
  selector: 'app-color-palette-picker',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [TranslatePipe, DoozIcon],
  template: `
    <div class="palette-box">
      <div class="palette-head">
        <div class="palette-title">
          <span class="palette-ico"><app-dooz-icon name="style" /></span>
          <span>{{ 'پالت رنگ آزاد (CSS)' | t }}</span>
        </div>

        @if (playerStats.hasCustomColors()) {
          <button type="button" (click)="resetAll()" class="reset-all">
            {{ 'بازنشانی همه' | t }}
          </button>
        }
      </div>

      <!-- Target selector: Piece X / Piece O / Board -->
      <div class="target-tabs">
        <button type="button" (click)="selectTarget('X')" [class.active]="target() === 'X'">
          <span class="swatch-dot" [style.background-color]="previewX()"></span>
          <span>{{ 'مهره ۱' | t }}</span>
        </button>

        <button type="button" (click)="selectTarget('O')" [class.active]="target() === 'O'">
          <span class="swatch-dot" [style.background-color]="previewO()"></span>
          <span>{{ 'مهره ۲' | t }}</span>
        </button>

        <button type="button" (click)="selectTarget('BOARD')" [class.active]="target() === 'BOARD'">
          <span class="swatch-dot swatch-sq" [style.background-color]="previewBoard()"></span>
          <span>{{ 'صفحه' | t }}</span>
        </button>
      </div>

      <!-- Full CSS Spectrum Color Picker + Hex Code Input + Reset Target -->
      <div class="picker-row">
        <label class="spectrum-btn" [title]="'انتخاب از طیف کامل رنگ‌های CSS' | t">
          <span
            class="spectrum-wheel"
            [style.background]="'conic-gradient(#f43f5e, #f59e0b, #10b981, #06b6d4, #6366f1, #ec4899, #f43f5e)'"
          ></span>
          <span>{{ 'طیف کامل رنگ' | t }}</span>
          <input
            type="color"
            [value]="activeColorHex()"
            (input)="onNativeColorInput($event)"
            [attr.aria-label]="'انتخابگر رنگ CSS' | t"
          />
        </label>

        <input
          type="text"
          dir="ltr"
          maxlength="7"
          [value]="activeColorHex()"
          (change)="onHexTextChange($event)"
          [attr.aria-label]="'کد رنگ CSS هگز' | t"
          placeholder="#0D9488"
          class="hex-input"
        />

        @if (hasActiveCustom()) {
          <button
            type="button"
            (click)="resetCurrentTarget()"
            [title]="'حذف رنگ سفارشی این بخش' | t"
            class="reset-one"
          >
            <app-dooz-icon name="restart" />
          </button>
        }
      </div>

      <!-- 18 Curated Designer Swatches -->
      <div class="swatches">
        @for (swatch of swatches; track swatch.hex) {
          <button
            type="button"
            (click)="applySwatch(swatch.hex)"
            [title]="(swatch.name | t) + ' (' + swatch.hex + ')'"
            [attr.aria-label]="(swatch.name | t)"
            class="swatch-tile"
            [class.chosen]="activeColorHex() === swatch.hex"
            [style.background-color]="swatch.hex"
          ></button>
        }
      </div>
    </div>
  `,
  styles: `
    :host { display: block; }
    .palette-box {
      display: flex; flex-direction: column; gap: 11px;
      padding: 13px; border-radius: 18px;
      background: var(--canvas); border: 1px solid var(--line);
    }
    .palette-head { display: flex; align-items: center; justify-content: space-between; gap: 8px; }
    .palette-title { display: inline-flex; align-items: center; gap: 8px; font-size: 12px; font-weight: 800; color: var(--ink); }
    .palette-ico {
      width: 28px; height: 28px; border-radius: 9px; display: grid; place-items: center;
      background: rgba(225, 48, 108, .15); color: #e1306c;
    }
    .palette-ico app-dooz-icon { width: 15px; height: 15px; }
    .reset-all {
      padding: 4px 9px; border-radius: 999px;
      background: color-mix(in srgb, var(--gold) 16%, transparent); color: var(--gold);
      font-size: 10.5px; font-weight: 800;
    }

    .target-tabs {
      display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 4px;
      padding: 4px; border-radius: 14px; background: var(--track);
    }
    .target-tabs button {
      display: flex; align-items: center; justify-content: center; gap: 6px;
      min-height: 36px; border-radius: 10px; font-size: 11px; font-weight: 750; color: var(--muted);
      transition: background .15s, color .15s, box-shadow .15s;
    }
    .target-tabs button.active {
      background: var(--surface); color: var(--ink); font-weight: 850;
      box-shadow: 0 1px 4px rgba(0, 0, 0, .12);
    }
    .swatch-dot { width: 12px; height: 12px; border-radius: 50%; border: 1.5px solid rgba(255, 255, 255, .6); flex: none; }
    .swatch-sq { border-radius: 4px; }

    .picker-row { display: flex; align-items: center; gap: 8px; }
    .spectrum-btn {
      position: relative; flex: 1; min-height: 38px; padding: 0 12px;
      display: inline-flex; align-items: center; justify-content: center; gap: 7px;
      border-radius: 12px; border: 1px solid var(--line); background: var(--surface);
      color: var(--ink); font-size: 11.5px; font-weight: 750; cursor: pointer; overflow: hidden;
    }
    .spectrum-btn:hover { border-color: var(--accent); }
    .spectrum-btn input { position: absolute; inset: 0; opacity: 0; cursor: pointer; width: 100%; height: 100%; }
    .spectrum-wheel { width: 16px; height: 16px; border-radius: 50%; border: 1.5px solid rgba(0, 0, 0, .18); flex: none; }

    .hex-input {
      height: 38px; width: 88px; border-radius: 12px; border: 1px solid var(--line);
      background: var(--surface); color: var(--ink); text-align: center;
      font-family: monospace; font-size: 11.5px; font-weight: 700; text-transform: uppercase;
    }
    .hex-input:focus { outline: none; border-color: var(--accent); }
    .reset-one {
      width: 38px; height: 38px; border-radius: 12px; border: 1px solid var(--line);
      background: var(--surface); color: var(--muted); display: grid; place-items: center;
    }
    .reset-one:hover { color: var(--gold); border-color: var(--gold); }
    .reset-one app-dooz-icon { width: 16px; height: 16px; }

    .swatches { display: grid; grid-template-columns: repeat(9, minmax(0, 1fr)); gap: 6px; }
    .swatch-tile {
      height: 26px; width: 100%; border-radius: 8px;
      border: 1.5px solid rgba(0, 0, 0, .14); transition: transform .14s;
    }
    .swatch-tile:hover { transform: scale(1.12); }
    .swatch-tile.chosen {
      border-color: #fff; box-shadow: 0 0 0 2.5px var(--accent); transform: scale(1.08);
    }
  `,
})
export class ColorPalettePicker {
  readonly playerStats = inject(PlayerStats);
  private readonly soundFx = inject(SoundFx);

  readonly swatches = CURATED_COLOR_SWATCHES;
  readonly target = signal<PaletteTarget>('X');

  readonly previewX = computed<string>(
    () =>
      this.playerStats.customXColor() ??
      getDefaultPieceHex('X', this.playerStats.pieceStyle()),
  );

  readonly previewO = computed<string>(
    () =>
      this.playerStats.customOColor() ??
      getDefaultPieceHex('O', this.playerStats.pieceStyle()),
  );

  readonly previewBoard = computed<string>(
    () =>
      resolveBoardColorTokens(
        this.playerStats.boardTheme(),
        this.playerStats.colorMode(),
        this.playerStats.customBoardColor(),
      ).frameBg,
  );

  readonly activeColorHex = computed<string>(() => {
    switch (this.target()) {
      case 'X':
        return this.previewX();
      case 'O':
        return this.previewO();
      case 'BOARD':
        return this.previewBoard();
    }
  });

  readonly hasActiveCustom = computed<boolean>(() => {
    switch (this.target()) {
      case 'X':
        return this.playerStats.customXColor() !== null;
      case 'O':
        return this.playerStats.customOColor() !== null;
      case 'BOARD':
        return this.playerStats.customBoardColor() !== null;
    }
  });

  selectTarget(next: PaletteTarget): void {
    this.soundFx.playClick();
    this.target.set(next);
  }

  applySwatch(hex: string): void {
    this.soundFx.playClick();
    this.playerStats.setCustomColor(this.target(), hex);
  }

  onNativeColorInput(event: Event): void {
    const inputEl = event.target as HTMLInputElement | null;
    const valid = normalizeHex(inputEl?.value);
    if (valid) {
      this.playerStats.setCustomColor(this.target(), valid);
    }
  }

  onHexTextChange(event: Event): void {
    const inputEl = event.target as HTMLInputElement | null;
    const valid = normalizeHex(inputEl?.value);
    if (valid) {
      this.soundFx.playClick();
      this.playerStats.setCustomColor(this.target(), valid);
    } else if (inputEl) {
      inputEl.value = this.activeColorHex();
    }
  }

  resetCurrentTarget(): void {
    this.soundFx.playClick();
    this.playerStats.setCustomColor(this.target(), null);
  }

  resetAll(): void {
    this.soundFx.playClick();
    this.playerStats.resetCustomColors();
  }
}
