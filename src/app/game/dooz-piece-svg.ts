import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { PieceShades, resolvePieceShades } from './color-palette';
import { PieceStyle, Player } from './dooz.types';

let nextPieceSvgUid = 1;

@Component({
  // eslint-disable-next-line @angular-eslint/component-selector
  selector: 'svg[appPieceSvg]',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    viewBox: '0 0 100 100',
    'aria-hidden': 'true',
    '[attr.data-tabletop]': 'threeD() ? "" : null',
    class: 'piece-pop-in',
  },
  styles: `
    :host {
      animation: doozPiecePop 220ms cubic-bezier(0.22, 1.3, 0.36, 1) both;
      transform-origin: center;
      will-change: transform, opacity;
    }
    :host([data-tabletop]) { will-change: auto; }
    @keyframes doozPiecePop {
      0% { opacity: 0; transform: scale(0.55); }
      70% { opacity: 1; transform: scale(1.06); }
      100% { opacity: 1; transform: scale(1); }
    }
    @media (prefers-reduced-motion: reduce) {
      :host { animation: none; }
    }
  `,
  template: `
    <svg:defs>
      <svg:radialGradient [attr.id]="uid('body')" cx="34%" cy="28%" r="74%">
        <svg:stop offset="0%" [attr.stop-color]="shades().highlight" />
        <svg:stop offset="44%" [attr.stop-color]="shades().mid" />
        <svg:stop offset="100%" [attr.stop-color]="shades().shadow" />
      </svg:radialGradient>

      <!-- Horizontal cylindrical shading for physical 3D pedestal walls -->
      <svg:linearGradient [attr.id]="uid('cyl')" x1="0%" y1="0%" x2="100%" y2="0%">
        <svg:stop offset="0%" [attr.stop-color]="shades().shadow" />
        <svg:stop offset="28%" [attr.stop-color]="shades().highlight" />
        <svg:stop offset="65%" [attr.stop-color]="shades().mid" />
        <svg:stop offset="100%" [attr.stop-color]="shades().shadow" />
      </svg:linearGradient>

      <svg:linearGradient [attr.id]="uid('gold')" x1="15%" y1="10%" x2="85%" y2="90%">
        <svg:stop offset="0%" stop-color="#FEF3C7" />
        <svg:stop offset="35%" stop-color="#F59E0B" />
        <svg:stop offset="70%" stop-color="#B45309" />
        <svg:stop offset="100%" stop-color="#FDE68A" />
      </svg:linearGradient>

      <svg:linearGradient [attr.id]="uid('goldCyl')" x1="0%" y1="0%" x2="100%" y2="0%">
        <svg:stop offset="0%" stop-color="#78350F" />
        <svg:stop offset="28%" stop-color="#FEF3C7" />
        <svg:stop offset="62%" stop-color="#D97706" />
        <svg:stop offset="100%" stop-color="#78350F" />
      </svg:linearGradient>

      <svg:linearGradient [attr.id]="uid('sheen')" x1="20%" y1="5%" x2="80%" y2="85%">
        <svg:stop offset="0%" stop-color="rgba(255,255,255,0.56)" />
        <svg:stop offset="45%" stop-color="rgba(255,255,255,0.08)" />
        <svg:stop offset="100%" stop-color="rgba(0,0,0,0.24)" />
      </svg:linearGradient>

      <svg:radialGradient [attr.id]="uid('castShadow')" cx="48%" cy="48%" r="52%">
        <svg:stop offset="0%" stop-color="rgba(0,0,0,0.62)" />
        <svg:stop offset="62%" stop-color="rgba(0,0,0,0.34)" />
        <svg:stop offset="100%" stop-color="rgba(0,0,0,0)" />
      </svg:radialGradient>

      <svg:linearGradient [attr.id]="uid('silver')" x1="12%" y1="8%" x2="88%" y2="92%">
        <svg:stop offset="0%" stop-color="#FFFFFF" />
        <svg:stop offset="38%" stop-color="#E2E8F0" />
        <svg:stop offset="72%" stop-color="#64748B" />
        <svg:stop offset="100%" stop-color="#F8FAFC" />
      </svg:linearGradient>

      <svg:linearGradient [attr.id]="uid('copper')" x1="12%" y1="8%" x2="88%" y2="92%">
        <svg:stop offset="0%" stop-color="#FED7AA" />
        <svg:stop offset="40%" stop-color="#D97706" />
        <svg:stop offset="78%" stop-color="#7C2D12" />
        <svg:stop offset="100%" stop-color="#FDBA74" />
      </svg:linearGradient>

      <svg:linearGradient [attr.id]="uid('aurora')" x1="10%" y1="10%" x2="90%" y2="90%">
        <svg:stop offset="0%" stop-color="#A855F7" />
        <svg:stop offset="45%" stop-color="#06B6D4" />
        <svg:stop offset="100%" stop-color="#34D399" />
      </svg:linearGradient>

      <svg:linearGradient [attr.id]="uid('fire')" x1="20%" y1="5%" x2="80%" y2="95%">
        <svg:stop offset="0%" stop-color="#FEF08A" />
        <svg:stop offset="45%" stop-color="#FB923C" />
        <svg:stop offset="100%" stop-color="#B91C1C" />
      </svg:linearGradient>

      <svg:linearGradient [attr.id]="uid('ice')" x1="15%" y1="10%" x2="85%" y2="90%">
        <svg:stop offset="0%" stop-color="#F0F9FF" />
        <svg:stop offset="45%" stop-color="#38BDF8" />
        <svg:stop offset="100%" stop-color="#0369A1" />
      </svg:linearGradient>

      <svg:radialGradient [attr.id]="uid('turq')" cx="34%" cy="28%" r="74%">
        <svg:stop offset="0%" stop-color="#A5F3FC" />
        <svg:stop offset="48%" stop-color="#06B6D4" />
        <svg:stop offset="100%" stop-color="#0E7490" />
      </svg:radialGradient>
    </svg:defs>

    <!-- Grounded Directional Cast Shadow (long oblique shadow in 3D mode) -->
    @if (threeD()) {
      <svg:ellipse
        [style.translate]="'var(--piece-shadow-x, 0px) 0'"
        cx="58"
        cy="61"
        rx="41"
        ry="33"
        transform="rotate(14 58 61)"
        [attr.fill]="'url(#' + uid('castShadow') + ')'"
      />
      <!-- Subtle specular highlight on shadow for depth -->
      @if (style() === 'gemstone' || style() === 'obsidian_ruby' || style() === 'imperial_gold') {
        <svg:circle cx="50" cy="55" r="8" fill="rgba(255,255,255,0.08)" />
      }
    } @else {
      <svg:ellipse cx="50" cy="55.5" rx="40" ry="37" fill="rgba(0,0,0,0.32)" />
    }

    @switch (style()) {
      @case ('crown') {
        <!-- Upright Turned Chess-Inspired Staunton Finial -->
        <svg:g [attr.transform]="threeD() ? 'translate(0, -4)' : null">
          <!-- Broad turned pedestal base -->
          <svg:path
            d="M21 76 L21 82 A29 8 0 0 0 79 82 L79 76 Z"
            [attr.fill]="'url(#' + uid('cyl') + ')'"
          />
          <svg:ellipse cx="50" cy="76" rx="29" ry="8.5" [attr.fill]="'url(#' + uid('body') + ')'" [attr.stroke]="shades().stroke" stroke-width="1.4" />
          <svg:ellipse cx="50" cy="70" rx="22" ry="6.5" [attr.fill]="'url(#' + uid('goldCyl') + ')'" />

          <!-- Tapered column body -->
          <svg:path
            d="M32 70 Q38 52 38 38 L62 38 Q62 52 68 70 Z"
            [attr.fill]="'url(#' + uid('cyl') + ')'"
          />
          <!-- Collar ring -->
          <svg:ellipse cx="50" cy="39" rx="16.5" ry="4.8" [attr.fill]="'url(#' + uid('goldCyl') + ')'" />
          <svg:ellipse cx="50" cy="37.5" rx="16.5" ry="4.5" [attr.fill]="'url(#' + uid('gold') + ')'" />

          <!-- Top sculpted crown (King finial for X, Smooth Pawn sphere for O) -->
          @if (player() === 'X') {
            <svg:path
              d="M35 36 L31 20 L42 26 L50 14 L58 26 L69 20 L65 36 Z"
              [attr.fill]="'url(#' + uid('cyl') + ')'"
              [attr.stroke]="shades().stroke"
              stroke-width="1.5"
              stroke-linejoin="round"
            />
            <svg:circle cx="50" cy="12.5" r="4" [attr.fill]="'url(#' + uid('gold') + ')'" />
          } @else {
            <svg:circle
              cx="50"
              cy="24.5"
              r="14.5"
              [attr.fill]="'url(#' + uid('body') + ')'"
              [attr.stroke]="shades().stroke"
              stroke-width="1.4"
            />
            <svg:ellipse
              cx="44.5"
              cy="19"
              rx="4.8"
              ry="2.6"
              transform="rotate(-30 44.5 19)"
              fill="rgba(255,255,255,0.52)"
            />
          }
          <!-- Vertical glossy specular streak along column -->
          <svg:path
            d="M39 67 Q42 52 42 42"
            fill="none"
            stroke="rgba(255,255,255,0.34)"
            stroke-width="3"
            stroke-linecap="round"
          />
        </svg:g>
      }

      @case ('gemstone') {
        <!-- Extruded 3D brass pedestal wall when in 3D tabletop -->
        @if (threeD()) {
          <svg:path
            d="M8.5 46 L8.5 57.5 A41.5 39 0 0 0 91.5 57.5 L91.5 46 Z"
            [attr.fill]="'url(#' + uid('goldCyl') + ')'"
          />
          <!-- Faceted crown highlights -->
          <svg:polygon points="50,10 72,22 82,50 72,78 50,88 28,78 18,50 28,22" fill="none" stroke="rgba(255,255,255,0.25)" stroke-width="1.2" />
          <svg:polygon points="50,14 66,30 78,54 66,78 50,82 34,78 32,50 34,22" fill="none" stroke="rgba(255,255,255,0.2)" stroke-width="1" />
        }
        <svg:g [attr.transform]="threeD() ? 'translate(0, -4)' : null">
          <svg:circle cx="50" cy="50" r="41.5" [attr.fill]="'url(#' + uid('gold') + ')'" />
          <svg:circle cx="50" cy="50" r="37" fill="rgba(15,10,6,0.38)" />
          <!-- Enhanced inner glow for translucent effect -->
          <svg:circle cx="50" cy="50" r="35.2" fill="rgba(255,255,255,0.06)" />
          <svg:circle
            cx="50"
            cy="50"
            r="35.2"
            [attr.fill]="'url(#' + uid('body') + ')'"
            [attr.stroke]="shades().stroke"
            stroke-width="1.4"
          />
          <svg:polygon
            points="50,18 72,28 82,50 72,72 50,82 28,72 18,50 28,28"
            fill="none"
            [attr.stroke]="shades().innerRing"
            stroke-width="1.4"
          />
          <svg:polygon
            points="50,24 68,32 76,50 68,68 50,76 32,68 24,50 32,32"
            fill="rgba(255,255,255,0.08)"
            stroke="rgba(255,255,255,0.22)"
            stroke-width="1"
          />
          <!-- Subsurface scattering rim light -->
          <svg:ellipse cx="37" cy="32" rx="12" ry="6" transform="rotate(-32 37 32)" fill="rgba(255,255,255,0.12)" />
          <svg:circle cx="66" cy="67" r="3" fill="rgba(255,255,255,0.35)" />
          @if (player() === 'X') {
            <svg:g stroke="rgba(0,0,0,0.35)" stroke-width="8.5" stroke-linecap="round">
              <svg:line x1="36" y1="37.5" x2="64" y2="65.5" />
              <svg:line x1="64" y1="37.5" x2="36" y2="65.5" />
            </svg:g>
            <svg:g [attr.stroke]="shades().emblem" stroke-width="7.2" stroke-linecap="round">
              <svg:line x1="36" y1="36" x2="64" y2="64" />
              <svg:line x1="64" y1="36" x2="36" y2="64" />
            </svg:g>
          } @else {
            <svg:circle cx="50" cy="51.5" r="15" fill="none" stroke="rgba(0,0,0,0.34)" stroke-width="8" />
            <svg:circle cx="50" cy="50" r="15" fill="none" [attr.stroke]="shades().emblem" stroke-width="6.8" />
            <svg:circle cx="50" cy="50" r="4.5" [attr.fill]="shades().emblem" opacity="0.9" />
          }
          <!-- Facet sparkle overlay -->
          @if (threeD()) {
            <svg:polygon points="50,18 68,28 74,44 66,54 50,60 34,54 26,44 32,28" fill="rgba(255,255,255,0.04)" />
          }
        </svg:g>
      }

      @case ('marble') {
        <!-- Thick polished Carrara marble vs obsidian stone counter -->
        @if (threeD()) {
          <svg:path
            d="M10 47 L10 58 A40 37 0 0 0 90 58 L90 47 Z"
            [attr.fill]="'url(#' + uid('cyl') + ')'"
          />
          <!-- Marble vein network -->
          <svg:path d="M22 36 Q42 44 58 26 T 79 44 M20 62 Q44 56 64 72 M34 40 Q58 34 74 48 T 82 36" stroke="rgba(255,255,255,0.08)" stroke-width="1.5" stroke-linecap="round" />
          <svg:path d="M20 44 Q44 52 68 44 T 82 52 M36 32 Q60 24 76 32 T 86 44 M32 56 Q56 64 72 56 T 80 64" stroke="rgba(255,255,255,0.06)" stroke-width="1" stroke-linecap="round" />
        }
        <svg:g [attr.transform]="threeD() ? 'translate(0, -4)' : null">
          <svg:circle
            cx="50"
            cy="50"
            r="40"
            [attr.fill]="'url(#' + uid('body') + ')'"
            [attr.stroke]="shades().stroke"
            stroke-width="2"
          />
          <!-- Enhanced mineral veins with multiple layers -->
          <svg:path
            d="M22 36 Q42 44 58 26 T 79 44 M20 62 Q44 56 64 72"
            fill="none"
            [attr.stroke]="shades().innerRing"
            stroke-width="2.5"
            stroke-linecap="round"
          />
          <svg:path
            d="M22 36 Q42 44 58 26 T 79 44 M20 62 Q44 56 64 72"
            fill="none"
            [attr.stroke]="shades().innerRing"
            stroke-width="1.2"
            stroke-linecap="round"
          />
          <!-- Glossy porcelain specular arc -->
          <svg:ellipse
            cx="37"
            cy="30"
            rx="14"
            ry="7"
            transform="rotate(-28 37 30)"
            fill="rgba(255,255,255,0.52)"
          />
          <!-- Subsurface scattering glow -->
          <svg:circle cx="50" cy="50" r="34" fill="rgba(255,255,255,0.05)" />
          @if (player() === 'X') {
            <svg:g [attr.stroke]="shades().emblem" stroke-width="7.2" stroke-linecap="round">
              <svg:line x1="36" y1="36" x2="64" y2="64" />
              <svg:line x1="64" y1="36" x2="36" y2="64" />
            </svg:g>
          } @else {
            <svg:circle cx="50" cy="50" r="14.5" fill="none" [attr.stroke]="shades().emblem" stroke-width="6.8" />
          }
          <!-- Polished edge highlight -->
          @if (threeD()) {
            <svg:ellipse cx="37" cy="30" rx="12" ry="5" transform="rotate(-28 37 30)" fill="rgba(255,255,255,0.1)" />
          }
        </svg:g>
      }

      @case ('brass') {
        <!-- Hammered antique bronze vs sterling silver coin -->
        @if (threeD()) {
          <svg:path
            d="M9 46 L9 57 A41 38 0 0 0 91 57 L91 46 Z"
            [attr.fill]="'url(#' + uid('cyl') + ')'"
          />
        }
        <svg:g [attr.transform]="threeD() ? 'translate(0, -4)' : null">
          <svg:circle
            cx="50"
            cy="50"
            r="40.5"
            [attr.fill]="'url(#' + uid('body') + ')'"
            [attr.stroke]="shades().stroke"
            stroke-width="2.4"
          />
          <svg:circle
            cx="50"
            cy="50"
            r="34"
            fill="none"
            [attr.stroke]="shades().stroke"
            stroke-width="1.6"
            stroke-dasharray="4 3"
          />
          <svg:circle cx="50" cy="50" r="28" fill="none" [attr.stroke]="shades().innerRing" stroke-width="1.4" />
          <svg:circle cx="50" cy="50" r="40" [attr.fill]="'url(#' + uid('sheen') + ')'" opacity="0.55" />
          @if (player() === 'X') {
            <svg:g stroke="rgba(0,0,0,0.34)" stroke-width="8" stroke-linecap="round">
              <svg:line x1="36" y1="37.5" x2="64" y2="65.5" />
              <svg:line x1="64" y1="37.5" x2="36" y2="65.5" />
            </svg:g>
            <svg:g [attr.stroke]="shades().emblem" stroke-width="6.8" stroke-linecap="round">
              <svg:line x1="36" y1="36" x2="64" y2="64" />
              <svg:line x1="64" y1="36" x2="36" y2="64" />
            </svg:g>
          } @else {
            <svg:circle cx="50" cy="51.2" r="15" fill="none" stroke="rgba(0,0,0,0.32)" stroke-width="7.8" />
            <svg:circle cx="50" cy="50" r="15" fill="none" [attr.stroke]="shades().emblem" stroke-width="6.6" />
          }
        </svg:g>
      }

      @case ('wood') {
        @if (threeD()) {
          <svg:path
            d="M9 46 L9 57 A41 38 0 0 0 91 57 L91 46 Z"
            [attr.fill]="'url(#' + uid('goldCyl') + ')'"
          />
          <!-- Wood grain radial pattern -->
          <svg:path d="M20 50 A30 30 0 0 1 50 80 A30 30 0 0 1 80 50 A30 30 0 0 1 50 20 A30 30 0 0 1 20 50 Z" fill="none" stroke="rgba(139,92,37,0.3)" stroke-width="1.8" />
          <svg:path d="M40 20 L40 80 M20 50 L80 50" stroke="rgba(139,92,37,0.25)" stroke-width="1.2" stroke-linecap="round" />
        }
        <svg:g [attr.transform]="threeD() ? 'translate(0, -4)' : null">
          <svg:circle cx="50" cy="50" r="41.5" [attr.fill]="'url(#' + uid('gold') + ')'" />
          <svg:circle
            cx="50"
            cy="50"
            r="38"
            [attr.fill]="'url(#' + uid('body') + ')'"
            [attr.stroke]="shades().stroke"
            stroke-width="1.5"
          />
          <!-- Enhanced wood grain rings -->
          <svg:circle cx="50" cy="50" r="33" fill="none" [attr.stroke]="shades().innerRing" stroke-width="1.4" />
          <svg:circle cx="50" cy="50" r="28" fill="none" [attr.stroke]="shades().innerRing" stroke-width="1.2" stroke-dasharray="6 3" />
          <svg:circle cx="50" cy="50" r="22" fill="none" [attr.stroke]="shades().innerRing" stroke-width="1" stroke-dasharray="8 4" />
          <svg:circle cx="50" cy="50" r="16" fill="none" [attr.stroke]="shades().innerRing" stroke-width="0.8" />
          <svg:polygon
            points="50,15 58,28 73,25 70,40 85,50 70,60 73,75 58,72 50,85 42,72 27,75 30,60 15,50 30,40 27,25 42,28"
            fill="none"
            [attr.stroke]="shades().stroke"
            stroke-width="1.6"
            opacity="0.72"
          />
          <svg:circle cx="50" cy="50" r="38" [attr.fill]="'url(#' + uid('sheen') + ')'" opacity="0.45" />
          <!-- Growth ring accent -->
          <svg:circle cx="50" cy="50" r="36" fill="none" stroke="rgba(139,92,37,0.2)" stroke-width="1" stroke-dasharray="6 3" />
          @if (player() === 'X') {
            <svg:g [attr.stroke]="shades().emblem" stroke-width="7.2" stroke-linecap="round">
              <svg:line x1="37" y1="37" x2="63" y2="63" />
              <svg:line x1="63" y1="37" x2="37" y2="63" />
            </svg:g>
          } @else {
            <svg:circle cx="50" cy="50" r="15.5" fill="none" [attr.stroke]="shades().emblem" stroke-width="6.8" />
          }
          <!-- Wood fiber texture overlay -->
          @if (threeD()) {
            <svg:rect x="0" y="0" width="100" height="100" fill="url(#' + uid('body') + '')" opacity="0.08" />
          }
        </svg:g>
      }

      @case ('nature') {
        @if (threeD()) {
          <svg:path
            d="M11 47 L11 56 A39 36 0 0 0 89 56 L89 47 Z"
            [attr.fill]="'url(#' + uid('cyl') + ')'"
          />
        }
        <svg:g [attr.transform]="threeD() ? 'translate(0, -4)' : null">
          @if (player() === 'X') {
            <svg:g [attr.fill]="'url(#' + uid('body') + ')'" [attr.stroke]="shades().stroke" stroke-width="1.6">
              <svg:ellipse cx="50" cy="24" rx="12" ry="19" transform="rotate(45 50 50)" opacity="0.88" />
              <svg:ellipse cx="50" cy="24" rx="12" ry="19" transform="rotate(135 50 50)" opacity="0.88" />
              <svg:ellipse cx="50" cy="24" rx="12" ry="19" transform="rotate(225 50 50)" opacity="0.88" />
              <svg:ellipse cx="50" cy="24" rx="12" ry="19" transform="rotate(315 50 50)" opacity="0.88" />
            </svg:g>
            <svg:g [attr.fill]="'url(#' + uid('body') + ')'" [attr.stroke]="shades().stroke" stroke-width="1.8">
              <svg:ellipse cx="50" cy="23" rx="13.5" ry="20" />
              <svg:ellipse cx="50" cy="23" rx="13.5" ry="20" transform="rotate(90 50 50)" />
              <svg:ellipse cx="50" cy="23" rx="13.5" ry="20" transform="rotate(180 50 50)" />
              <svg:ellipse cx="50" cy="23" rx="13.5" ry="20" transform="rotate(270 50 50)" />
            </svg:g>
            <svg:circle cx="50" cy="50" r="16.5" [attr.fill]="'url(#' + uid('gold') + ')'" stroke="#FFFBEB" stroke-width="2" />
            <svg:g stroke="#451A03" stroke-width="4.6" stroke-linecap="round" opacity="0.85">
              <svg:line x1="43" y1="43" x2="57" y2="57" />
              <svg:line x1="57" y1="43" x2="43" y2="57" />
            </svg:g>
          } @else {
            <svg:circle
              cx="50"
              cy="50"
              r="39"
              [attr.fill]="'url(#' + uid('body') + ')'"
              [attr.stroke]="shades().stroke"
              stroke-width="2.5"
            />
            <svg:circle cx="50" cy="50" r="30" fill="none" [attr.stroke]="shades().innerRing" stroke-width="1.4" stroke-dasharray="14 6" />
            <svg:ellipse
              cx="37"
              cy="31"
              rx="12.5"
              ry="6.5"
              transform="rotate(-28 37 31)"
              fill="rgba(255,255,255,0.44)"
            />
            <svg:circle cx="50" cy="50" r="15" fill="none" [attr.stroke]="shades().emblem" stroke-width="6.5" />
          }
        </svg:g>
      }

      @case ('neon') {
        <!-- Luminous crystal prism -->
        @if (threeD()) {
          <svg:path
            d="M11 46 L11 57 A39 36 0 0 0 89 57 L89 46 Z"
            [attr.fill]="'url(#' + uid('cyl') + ')'"
            opacity="0.85"
          />
        }
        <svg:g [attr.transform]="threeD() ? 'translate(0, -4)' : null">
          <svg:polygon
            points="50,9 79,21 91,50 79,79 50,91 21,79 9,50 21,21"
            [attr.fill]="'url(#' + uid('body') + ')'"
            [attr.stroke]="shades().stroke"
            stroke-width="2.2"
          />
          <svg:polygon
            points="50,19 71,29 81,50 71,71 50,81 29,71 19,50 29,29"
            fill="rgba(255,255,255,0.14)"
            stroke="rgba(255,255,255,0.55)"
            stroke-width="1.4"
          />
          @if (player() === 'X') {
            <svg:g [attr.stroke]="shades().emblem" stroke-width="7.2" stroke-linecap="round">
              <svg:line x1="36" y1="36" x2="64" y2="64" />
              <svg:line x1="64" y1="36" x2="36" y2="64" />
            </svg:g>
          } @else {
            <svg:circle cx="50" cy="50" r="14.5" fill="none" [attr.stroke]="shades().emblem" stroke-width="6.8" />
          }
        </svg:g>
      }

      @case ('paper_sketch') {
        <svg:g>
          <svg:circle cx="50" cy="50" r="38" fill="#FFFDF7" stroke="#334155" stroke-width="2.5" stroke-dasharray="10 4" />
          @if (player() === 'X') {
            <svg:g [attr.stroke]="shades().mid" stroke-width="7.5" stroke-linecap="round">
              <svg:line x1="31" y1="31" x2="69" y2="69" />
              <svg:line x1="69" y1="31" x2="31" y2="69" />
            </svg:g>
            <svg:g stroke="#1E293B" stroke-width="1.8" stroke-linecap="round" opacity="0.5">
              <svg:line x1="33" y1="29" x2="71" y2="67" />
              <svg:line x1="67" y1="29" x2="29" y2="67" />
            </svg:g>
          } @else {
            <svg:circle cx="50" cy="50" r="19" fill="none" [attr.stroke]="shades().mid" stroke-width="7.5" />
            <svg:circle cx="51" cy="49" r="20" fill="none" stroke="#1E293B" stroke-width="1.6" stroke-dasharray="14 6" opacity="0.5" />
          }
        </svg:g>
      }

      @case ('pixel_retro') {
        <!-- Arcade 8-bit beveled cartridge token -->
        @if (threeD()) {
          <svg:rect x="12" y="18" width="76" height="74" rx="4" fill="#090D16" />
        }
        <svg:g shape-rendering="crispEdges" [attr.transform]="threeD() ? 'translate(0, -3)' : null">
          <svg:rect x="11" y="11" width="78" height="78" fill="#090D16" />
          <svg:rect x="15" y="15" width="70" height="70" [attr.fill]="shades().shadow" />
          <svg:rect x="19" y="19" width="62" height="62" [attr.fill]="shades().mid" />
          <!-- Top pixel specular & side bevel -->
          <svg:rect x="19" y="19" width="62" height="6" [attr.fill]="shades().highlight" />
          <svg:rect x="19" y="25" width="6" height="50" [attr.fill]="shades().highlight" opacity="0.55" />
          <svg:rect x="19" y="75" width="62" height="6" fill="rgba(0,0,0,0.38)" />
          <!-- Corner arcade rivets -->
          <svg:rect x="22" y="22" width="4" height="4" fill="#FDE047" />
          <svg:rect x="74" y="22" width="4" height="4" fill="#FDE047" />
          <svg:rect x="22" y="74" width="4" height="4" fill="#FDE047" />
          <svg:rect x="74" y="74" width="4" height="4" fill="#FDE047" />
          @if (player() === 'X') {
            <svg:rect x="33" y="33" width="10" height="10" fill="rgba(0,0,0,0.35)" />
            <svg:rect x="61" y="33" width="10" height="10" fill="rgba(0,0,0,0.35)" />
            <svg:rect x="41" y="41" width="22" height="22" fill="rgba(0,0,0,0.35)" />
            <svg:rect x="33" y="61" width="10" height="10" fill="rgba(0,0,0,0.35)" />
            <svg:rect x="61" y="61" width="10" height="10" fill="rgba(0,0,0,0.35)" />
            <svg:rect x="30" y="30" width="10" height="10" fill="#FFFDF7" />
            <svg:rect x="60" y="30" width="10" height="10" fill="#FFFDF7" />
            <svg:rect x="38" y="38" width="24" height="24" fill="#FFFDF7" />
            <svg:rect x="30" y="60" width="10" height="10" fill="#FFFDF7" />
            <svg:rect x="60" y="60" width="10" height="10" fill="#FFFDF7" />
          } @else {
            <svg:rect x="36" y="32" width="32" height="8" fill="rgba(0,0,0,0.35)" />
            <svg:rect x="36" y="64" width="32" height="8" fill="rgba(0,0,0,0.35)" />
            <svg:rect x="32" y="36" width="8" height="32" fill="rgba(0,0,0,0.35)" />
            <svg:rect x="64" y="36" width="8" height="32" fill="rgba(0,0,0,0.35)" />
            <svg:rect x="34" y="30" width="32" height="8" fill="#FFFDF7" />
            <svg:rect x="34" y="62" width="32" height="8" fill="#FFFDF7" />
            <svg:rect x="30" y="34" width="8" height="32" fill="#FFFDF7" />
            <svg:rect x="62" y="34" width="8" height="32" fill="#FFFDF7" />
          }
        </svg:g>
      }

      @case ('wood_carved') {
        <!-- Hand-turned marquetry walnut & ivory disc -->
        @if (threeD()) {
          <svg:path d="M10 46 L10 57 A40 37 0 0 0 90 57 L90 46 Z" [attr.fill]="'url(#' + uid('cyl') + ')'" />
        }
        <svg:g [attr.transform]="threeD() ? 'translate(0, -4)' : null">
          <svg:circle cx="50" cy="50" r="40.5" [attr.fill]="'url(#' + uid('body') + ')'" [attr.stroke]="shades().stroke" stroke-width="2.4" />
          <!-- Organic lathe-turned grain arcs -->
          <svg:path d="M22 42 Q50 32 78 42 M20 56 Q50 66 80 56" fill="none" stroke="rgba(0,0,0,0.16)" stroke-width="1.6" stroke-linecap="round" />
          <svg:circle cx="50" cy="50" r="34" fill="none" [attr.stroke]="'url(#' + uid('gold') + ')'" stroke-width="1.4" opacity="0.65" />
          <svg:circle cx="50" cy="50" r="28" fill="none" [attr.stroke]="shades().innerRing" stroke-width="1.6" />
          <svg:circle cx="50" cy="50" r="40" [attr.fill]="'url(#' + uid('sheen') + ')'" opacity="0.34" />
          @if (player() === 'X') {
            <svg:g stroke="rgba(0,0,0,0.35)" stroke-width="9" stroke-linecap="round">
              <svg:line x1="35" y1="36.5" x2="65" y2="66.5" /><svg:line x1="65" y1="36.5" x2="35" y2="66.5" />
            </svg:g>
            <svg:g [attr.stroke]="shades().emblem" stroke-width="7.2" stroke-linecap="round">
              <svg:line x1="35" y1="35" x2="65" y2="65" /><svg:line x1="65" y1="35" x2="35" y2="65" />
            </svg:g>
            <svg:circle cx="50" cy="50" r="4.5" [attr.fill]="'url(#' + uid('gold') + ')'" />
          } @else {
            <svg:circle cx="50" cy="51.5" r="15.5" fill="none" stroke="rgba(0,0,0,0.35)" stroke-width="8.5" />
            <svg:circle cx="50" cy="50" r="15.5" fill="none" [attr.stroke]="shades().emblem" stroke-width="6.8" />
            <svg:circle cx="50" cy="50" r="11" fill="none" stroke="rgba(217,119,6,0.55)" stroke-width="1.2" />
          }
        </svg:g>
      }

      @case ('bamboo_zen') {
        <!-- Jade & natural bamboo stone with sumi brush emblem -->
        @if (threeD()) {
          <svg:path d="M10.5 46 L10.5 57 A39.5 36.5 0 0 0 89.5 57 L89.5 46 Z" [attr.fill]="'url(#' + uid('cyl') + ')'" />
        }
        <svg:g [attr.transform]="threeD() ? 'translate(0, -4)' : null">
          <svg:circle cx="50" cy="50" r="39.5" [attr.fill]="'url(#' + uid('body') + ')'" [attr.stroke]="shades().stroke" stroke-width="2.2" />
          <!-- Knotted bamboo joint ring -->
          <svg:circle cx="50" cy="50" r="33.5" fill="none" [attr.stroke]="shades().innerRing" stroke-width="2" stroke-dasharray="16 5" />
          <svg:circle cx="50" cy="50" r="39" [attr.fill]="'url(#' + uid('sheen') + ')'" opacity="0.34" />
          <!-- Tiny bamboo leaf flourish -->
          <svg:path d="M24 27 Q31 23 34 29 Q27 32 24 27 Z" fill="#86EFAC" opacity="0.7" />
          @if (player() === 'X') {
            <svg:g stroke="rgba(0,0,0,0.28)" stroke-width="8.5" stroke-linecap="round">
              <svg:line x1="34" y1="35.5" x2="66" y2="67.5" /><svg:line x1="66" y1="35.5" x2="34" y2="67.5" />
            </svg:g>
            <svg:g [attr.stroke]="shades().emblem" stroke-width="6.8" stroke-linecap="round">
              <svg:line x1="34" y1="34" x2="66" y2="66" /><svg:line x1="66" y1="34" x2="34" y2="66" />
            </svg:g>
            <svg:circle cx="50" cy="50" r="4.5" [attr.fill]="shades().highlight" />
          } @else {
            <svg:path d="M50 32 A18 18 0 1 1 34.5 41" fill="none" stroke="rgba(0,0,0,0.25)" stroke-width="8.5" stroke-linecap="round" />
            <svg:path d="M50 31 A18 18 0 1 1 34.5 40" fill="none" [attr.stroke]="shades().emblem" stroke-width="6.8" stroke-linecap="round" />
            <svg:circle cx="34.5" cy="40" r="3.4" [attr.fill]="shades().highlight" />
          }
        </svg:g>
      }

      @case ('neon_pulse') {
        <!-- Dark obsidian core + dual-bloom neon plasma core -->
        @if (threeD()) {
          <svg:path d="M10 46 L10 57 A40 37 0 0 0 90 57 L90 46 Z" [attr.fill]="'url(#' + uid('cyl') + ')'" />
        }
        <svg:g [attr.transform]="threeD() ? 'translate(0, -4)' : null">
          <svg:circle cx="50" cy="50" r="40" fill="#070B14" [attr.stroke]="shades().mid" stroke-width="3.6" />
          <svg:circle cx="50" cy="50" r="34.5" fill="none" [attr.stroke]="shades().highlight" stroke-width="1.6" opacity="0.85" />
          <svg:circle cx="50" cy="50" r="28" fill="none" [attr.stroke]="shades().mid" stroke-width="1" stroke-dasharray="5 7" opacity="0.55" />
          <!-- Top cyber glass arc -->
          <svg:path d="M26 30 A30 30 0 0 1 74 30" fill="none" stroke="rgba(255,255,255,0.28)" stroke-width="2.5" stroke-linecap="round" />
          @if (player() === 'X') {
            <svg:g [attr.stroke]="shades().mid" stroke-width="12" stroke-linecap="round" opacity="0.38">
              <svg:line x1="34" y1="34" x2="66" y2="66" /><svg:line x1="66" y1="34" x2="34" y2="66" />
            </svg:g>
            <svg:g [attr.stroke]="shades().highlight" stroke-width="7.2" stroke-linecap="round" opacity="0.85">
              <svg:line x1="34" y1="34" x2="66" y2="66" /><svg:line x1="66" y1="34" x2="34" y2="66" />
            </svg:g>
            <svg:g stroke="#FFFFFF" stroke-width="3.6" stroke-linecap="round">
              <svg:line x1="34" y1="34" x2="66" y2="66" /><svg:line x1="66" y1="34" x2="34" y2="66" />
            </svg:g>
          } @else {
            <svg:circle cx="50" cy="50" r="16" fill="none" [attr.stroke]="shades().mid" stroke-width="12" opacity="0.38" />
            <svg:circle cx="50" cy="50" r="16" fill="none" [attr.stroke]="shades().highlight" stroke-width="7" opacity="0.85" />
            <svg:circle cx="50" cy="50" r="16" fill="none" stroke="#FFFFFF" stroke-width="3.5" />
          }
        </svg:g>
      }

      @case ('japanese_kamon') {
        <!-- Lacquered Urushi medallion with gold leaf & Kamon family crest -->
        @if (threeD()) {
          <svg:path d="M9.5 46 L9.5 57 A40.5 37.5 0 0 0 90.5 57 L90.5 46 Z" [attr.fill]="'url(#' + uid('goldCyl') + ')'" />
        }
        <svg:g [attr.transform]="threeD() ? 'translate(0, -4)' : null">
          <svg:circle cx="50" cy="50" r="40.5" [attr.fill]="'url(#' + uid('gold') + ')'" />
          <svg:circle cx="50" cy="50" r="35.5" [attr.fill]="'url(#' + uid('body') + ')'" stroke="#78350F" stroke-width="1.5" />
          <!-- 8-petal floral Kamon filigree halo -->
          <svg:circle cx="50" cy="50" r="29" fill="none" stroke="#FDE68A" stroke-width="1.3" stroke-dasharray="7 4.4" opacity="0.85" />
          <svg:circle cx="50" cy="50" r="35.5" [attr.fill]="'url(#' + uid('sheen') + ')'" opacity="0.35" />
          @if (player() === 'X') {
            <!-- Crossed Katana Crest -->
            <svg:g stroke="rgba(0,0,0,0.35)" stroke-width="8" stroke-linecap="round">
              <svg:line x1="33" y1="34.5" x2="67" y2="68.5" /><svg:line x1="67" y1="34.5" x2="33" y2="68.5" />
            </svg:g>
            <svg:g stroke="#FFFBEB" stroke-width="6" stroke-linecap="round">
              <svg:line x1="33" y1="33" x2="67" y2="67" /><svg:line x1="67" y1="33" x2="33" y2="67" />
            </svg:g>
            <svg:polygon points="50,39 61,50 50,61 39,50" [attr.fill]="'url(#' + uid('gold') + ')'" stroke="#78350F" stroke-width="1.4" />
          } @else {
            <svg:circle cx="50" cy="51.2" r="16" fill="none" stroke="rgba(0,0,0,0.32)" stroke-width="7.5" />
            <svg:circle cx="50" cy="50" r="16" fill="none" stroke="#FFFBEB" stroke-width="6.2" />
            <svg:circle cx="50" cy="27" r="3.4" fill="#FDE047" stroke="#78350F" stroke-width="1" />
            <svg:circle cx="50" cy="73" r="3.4" fill="#FDE047" stroke="#78350F" stroke-width="1" />
            <svg:circle cx="27" cy="50" r="3.4" fill="#FDE047" stroke="#78350F" stroke-width="1" />
            <svg:circle cx="73" cy="50" r="3.4" fill="#FDE047" stroke="#78350F" stroke-width="1" />
          }
        </svg:g>
      }

      @case ('ice_flame') {
        <!-- Elemental Sculpted Flame Shield (X) vs Faceted Frost Crystal (O) -->
        @if (threeD()) {
          <svg:path d="M9.5 46 L9.5 57.5 A40.5 38 0 0 0 90.5 57.5 L90.5 46 Z" [attr.fill]="'url(#' + uid('cyl') + ')'" />
        }
        <svg:g [attr.transform]="threeD() ? 'translate(0, -4)' : null">
          @if (player() === 'X') {
            <svg:circle cx="50" cy="50" r="41" [attr.fill]="'url(#' + uid('gold') + ')'" />
            <svg:circle cx="50" cy="50" r="36" [attr.fill]="'url(#' + uid('fire') + ')'" stroke="#7C2D12" stroke-width="1.8" />
            <!-- Rising flame crown -->
            <svg:path d="M50 18 C61 33, 73 43, 68 62 C64 73, 56 79, 50 81 C44 79, 36 73, 32 62 C27 43, 39 33, 50 18 Z" fill="#FEF08A" opacity="0.28" />
            <svg:g stroke="rgba(124,45,18,0.45)" stroke-width="9" stroke-linecap="round">
              <svg:line x1="35" y1="36.5" x2="65" y2="66.5" /><svg:line x1="65" y1="36.5" x2="35" y2="66.5" />
            </svg:g>
            <svg:g stroke="#FFFDF7" stroke-width="6.8" stroke-linecap="round">
              <svg:line x1="35" y1="35" x2="65" y2="65" /><svg:line x1="65" y1="35" x2="35" y2="65" />
            </svg:g>
          } @else {
            <svg:polygon points="50,8 86,29 86,71 50,92 14,71 14,29" [attr.fill]="'url(#' + uid('ice') + ')'" stroke="#E0F2FE" stroke-width="2.4" stroke-linejoin="round" />
            <svg:polygon points="50,17 77,33 77,67 50,83 23,67 23,33" fill="rgba(255,255,255,0.16)" stroke="rgba(255,255,255,0.6)" stroke-width="1.4" />
            <!-- Faceted prism diagonal highlights -->
            <svg:line x1="50" y1="8" x2="50" y2="17" stroke="#FFFFFF" stroke-width="1.6" />
            <svg:line x1="86" y1="29" x2="77" y2="33" stroke="#FFFFFF" stroke-width="1.6" />
            <svg:line x1="14" y1="29" x2="23" y2="33" stroke="#FFFFFF" stroke-width="1.6" />
            <svg:circle cx="50" cy="51.2" r="15.5" fill="none" stroke="rgba(3,105,161,0.45)" stroke-width="8.5" />
            <svg:circle cx="50" cy="50" r="15.5" fill="none" stroke="#FFFFFF" stroke-width="6.6" />
          }
        </svg:g>
      }

      @case ('cosmos_orbit') {
        <!-- Celestial Astrolabe Medallion with Twin Orbit Rings -->
        @if (threeD()) {
          <svg:path d="M9.5 46 L9.5 57 A40.5 37.5 0 0 0 90.5 57 L90.5 46 Z" [attr.fill]="'url(#' + uid('goldCyl') + ')'" />
        }
        <svg:g [attr.transform]="threeD() ? 'translate(0, -4)' : null">
          <svg:circle cx="50" cy="50" r="41" [attr.fill]="'url(#' + uid('gold') + ')'" />
          <svg:circle cx="50" cy="50" r="36.5" fill="#06091B" stroke="#818CF8" stroke-width="1.6" />
          <!-- Star speckles -->
          <svg:circle cx="29" cy="31" r="1.4" fill="#FEF08A" />
          <svg:circle cx="71" cy="34" r="1.6" fill="#A5F3FC" />
          <svg:circle cx="32" cy="71" r="1.2" fill="#F9A8D4" />
          <svg:ellipse cx="50" cy="50" rx="33" ry="11.5" transform="rotate(-24 50 50)" fill="none" stroke="#38BDF8" stroke-width="2" opacity="0.8" />
          <svg:ellipse cx="50" cy="50" rx="33" ry="11.5" transform="rotate(24 50 50)" fill="none" stroke="#FBBF24" stroke-width="1.3" opacity="0.55" />
          @if (player() === 'X') {
            <svg:polygon points="50,21 58,42 79,50 58,58 50,79 42,58 21,50 42,42" [attr.fill]="'url(#' + uid('gold') + ')'" stroke="#FFFBEB" stroke-width="1.8" stroke-linejoin="round" />
            <svg:g stroke="#1E1B4B" stroke-width="4" stroke-linecap="round">
              <svg:line x1="42" y1="42" x2="58" y2="58" /><svg:line x1="58" y1="42" x2="42" y2="58" />
            </svg:g>
          } @else {
            <svg:circle cx="50" cy="50" r="16.5" [attr.fill]="'url(#' + uid('body') + ')'" stroke="#E0E7FF" stroke-width="2.6" />
            <svg:circle cx="50" cy="50" r="6.8" fill="#06091B" stroke="#FDE047" stroke-width="1.4" />
            <svg:circle cx="77" cy="38" r="3.6" fill="#FDE047" stroke="#06091B" stroke-width="1.2" />
          }
        </svg:g>
      }

      @case ('imperial_gold') {
        <!-- Hand-chased Royal Persian Gold Sovereign with Filigree Crest -->
        @if (threeD()) {
          <svg:path d="M8.5 46 L8.5 58 A41.5 39 0 0 0 91.5 58 L91.5 46 Z" [attr.fill]="'url(#' + uid('goldCyl') + ')'" />
        }
        <svg:g [attr.transform]="threeD() ? 'translate(0, -4)' : null">
          <svg:circle cx="50" cy="50" r="41.5" [attr.fill]="'url(#' + uid('gold') + ')'" stroke="#78350F" stroke-width="1.4" />
          <!-- Beaded sovereign coin border -->
          <svg:circle cx="50" cy="50" r="38" fill="none" stroke="#FFFBEB" stroke-width="1.8" stroke-dasharray="2.5 4.2" opacity="0.9" />
          <svg:circle cx="50" cy="50" r="34" [attr.fill]="'url(#' + uid('body') + ')'" stroke="#FEF3C7" stroke-width="1.6" />
          <svg:circle cx="50" cy="50" r="28" fill="none" [attr.stroke]="shades().innerRing" stroke-width="1.4" stroke-dasharray="6 4" />
          <svg:circle cx="50" cy="50" r="34" [attr.fill]="'url(#' + uid('sheen') + ')'" opacity="0.42" />
          @if (player() === 'X') {
            <svg:path d="M31 64 L29 37 L42 46 L50 30 L58 46 L71 37 L69 64 Z" fill="#FFFBEB" opacity="0.22" />
            <svg:g stroke="rgba(120,53,15,0.45)" stroke-width="9" stroke-linecap="round">
              <svg:line x1="36" y1="37.5" x2="64" y2="65.5" /><svg:line x1="64" y1="37.5" x2="36" y2="65.5" />
            </svg:g>
            <svg:g [attr.stroke]="shades().emblem" stroke-width="6.8" stroke-linecap="round">
              <svg:line x1="36" y1="36" x2="64" y2="64" /><svg:line x1="64" y1="36" x2="36" y2="64" />
            </svg:g>
            <svg:circle cx="50" cy="50" r="4.2" [attr.fill]="'url(#' + uid('gold') + ')'" />
          } @else {
            <svg:circle cx="50" cy="51.4" r="15.5" fill="none" stroke="rgba(120,53,15,0.45)" stroke-width="8.5" />
            <svg:circle cx="50" cy="50" r="15.5" fill="none" [attr.stroke]="shades().emblem" stroke-width="6.6" />
            <svg:circle cx="50" cy="50" r="6" fill="none" stroke="#FEF3C7" stroke-width="1.8" />
          }
        </svg:g>
      }

      @case ('obsidian_ruby') {
        <!-- Faceted Octagon Ruby / Emerald Cabochon in Forged Gold Prongs -->
        @if (threeD()) {
          <svg:path d="M10 46 L10 57.5 A40 37.5 0 0 0 90 57.5 L90 46 Z" [attr.fill]="'url(#' + uid('goldCyl') + ')'" />
        }
        <svg:g [attr.transform]="threeD() ? 'translate(0, -4)' : null">
          <svg:polygon points="50,8 80,20 92,50 80,80 50,92 20,80 8,50 20,20" fill="#18181B" [attr.stroke]="'url(#' + uid('gold') + ')'" stroke-width="3" stroke-linejoin="round" />
          <svg:polygon points="50,15 74,25 85,50 74,75 50,85 26,75 15,50 26,25" [attr.fill]="'url(#' + uid('body') + ')'" />
          <!-- Gem pavilion facet lines & table sheen -->
          <svg:polygon points="50,24 68,32 76,50 68,68 50,76 32,68 24,50 32,32" fill="rgba(255,255,255,0.08)" stroke="rgba(255,255,255,0.34)" stroke-width="1.2" />
          <svg:line x1="50" y1="15" x2="50" y2="24" stroke="rgba(255,255,255,0.4)" stroke-width="1.2" />
          <svg:line x1="80" y1="20" x2="68" y2="32" stroke="rgba(255,255,255,0.35)" stroke-width="1.2" />
          <svg:line x1="20" y1="20" x2="32" y2="32" stroke="rgba(255,255,255,0.45)" stroke-width="1.2" />
          <svg:ellipse cx="38" cy="31" rx="10" ry="4.5" transform="rotate(-32 38 31)" fill="rgba(255,255,255,0.45)" />
          @if (player() === 'X') {
            <svg:g stroke="rgba(0,0,0,0.4)" stroke-width="8.5" stroke-linecap="round">
              <svg:line x1="36" y1="37.5" x2="64" y2="65.5" /><svg:line x1="64" y1="37.5" x2="36" y2="65.5" />
            </svg:g>
            <svg:g stroke="#FFF1F2" stroke-width="6.8" stroke-linecap="round">
              <svg:line x1="36" y1="36" x2="64" y2="64" /><svg:line x1="64" y1="36" x2="36" y2="64" />
            </svg:g>
          } @else {
            <svg:circle cx="50" cy="51.4" r="14.5" fill="none" stroke="rgba(0,0,0,0.38)" stroke-width="8" />
            <svg:circle cx="50" cy="50" r="14.5" fill="none" stroke="#ECFDF5" stroke-width="6.6" />
          }
        </svg:g>
      }

      @case ('phoenix_crest') {
        <!-- Mythic Simorgh Sun-Crest Enamel & Gold Medallion -->
        @if (threeD()) {
          <svg:path d="M8.5 46 L8.5 58 A41.5 39 0 0 0 91.5 58 L91.5 46 Z" [attr.fill]="'url(#' + uid('goldCyl') + ')'" />
        }
        <svg:g [attr.transform]="threeD() ? 'translate(0, -4)' : null">
          <svg:circle cx="50" cy="50" r="41.5" [attr.fill]="'url(#' + uid('gold') + ')'" stroke="#78350F" stroke-width="1.4" />
          <svg:circle cx="50" cy="50" r="36" [attr.fill]="'url(#' + uid('body') + ')'" stroke="#FEF08A" stroke-width="1.6" />
          <!-- 8-point Simorgh feather sunburst -->
          <svg:polygon points="50,17 57,33 73,27 67,43 83,50 67,57 73,73 57,67 50,83 43,67 27,73 33,57 17,50 33,43 27,27 43,33" fill="rgba(254,240,138,0.12)" stroke="#FEF08A" stroke-width="1.3" opacity="0.72" />
          <svg:circle cx="50" cy="50" r="36" [attr.fill]="'url(#' + uid('sheen') + ')'" opacity="0.35" />
          @if (player() === 'X') {
            <svg:g stroke="rgba(120,53,15,0.45)" stroke-width="8.8" stroke-linecap="round">
              <svg:line x1="36" y1="37.5" x2="64" y2="65.5" /><svg:line x1="64" y1="37.5" x2="36" y2="65.5" />
            </svg:g>
            <svg:g stroke="#FFFBEB" stroke-width="6.8" stroke-linecap="round">
              <svg:line x1="36" y1="36" x2="64" y2="64" /><svg:line x1="64" y1="36" x2="36" y2="64" />
            </svg:g>
            <svg:polygon points="50,43 57,50 50,57 43,50" fill="#06B6D4" stroke="#FEF08A" stroke-width="1.4" />
          } @else {
            <svg:circle cx="50" cy="51.4" r="15" fill="none" stroke="rgba(0,0,0,0.34)" stroke-width="8.2" />
            <svg:circle cx="50" cy="50" r="15" fill="none" stroke="#FFFBEB" stroke-width="6.6" />
            <svg:circle cx="50" cy="50" r="5" fill="#FDE047" />
          }
        </svg:g>
      }

      @case ('ocean_coral') {
        <!-- Iridescent Mother-of-Pearl & Coral Wave Token -->
        @if (threeD()) {
          <svg:path d="M10 46 L10 57 A40 37 0 0 0 90 57 L90 46 Z" [attr.fill]="'url(#' + uid('cyl') + ')'" />
        }
        <svg:g [attr.transform]="threeD() ? 'translate(0, -4)' : null">
          <svg:circle cx="50" cy="50" r="39.5" [attr.fill]="'url(#' + uid('body') + ')'" [attr.stroke]="shades().stroke" stroke-width="2.4" />
          <svg:path d="M20 56 Q35 48 50 56 T80 56" fill="none" stroke="rgba(255,255,255,0.28)" stroke-width="1.6" />
          <svg:circle cx="50" cy="50" r="32" fill="none" stroke="rgba(255,255,255,0.42)" stroke-width="1.5" stroke-dasharray="6 5" />
          <svg:ellipse cx="37" cy="31" rx="11" ry="5" transform="rotate(-28 37 31)" fill="rgba(255,255,255,0.4)" />
          @if (player() === 'X') {
            <svg:g stroke="rgba(0,0,0,0.28)" stroke-width="8.5" stroke-linecap="round">
              <svg:line x1="35" y1="36.5" x2="65" y2="66.5" /><svg:line x1="65" y1="36.5" x2="35" y2="66.5" />
            </svg:g>
            <svg:g stroke="#FFFDF7" stroke-width="6.8" stroke-linecap="round">
              <svg:line x1="35" y1="35" x2="65" y2="65" /><svg:line x1="65" y1="35" x2="35" y2="65" />
            </svg:g>
          } @else {
            <svg:circle cx="50" cy="51.2" r="15.5" fill="none" stroke="rgba(0,0,0,0.28)" stroke-width="8" />
            <svg:circle cx="50" cy="50" r="15.5" fill="none" stroke="#FFFDF7" stroke-width="6.4" />
            <svg:circle cx="50" cy="50" r="5.5" fill="#FDE68A" stroke="#FFFFFF" stroke-width="1.2" />
          }
        </svg:g>
      }

      @case ('desert_turq') {
        <!-- Nishapur Turquoise Cabochon in Hammered Copper-Gold -->
        @if (threeD()) {
          <svg:path d="M9.5 46 L9.5 57.5 A40.5 38 0 0 0 90.5 57.5 L90.5 46 Z" [attr.fill]="'url(#' + uid('goldCyl') + ')'" />
        }
        <svg:g [attr.transform]="threeD() ? 'translate(0, -4)' : null">
          <svg:circle cx="50" cy="50" r="40.5" [attr.fill]="'url(#' + uid('gold') + ')'" />
          <svg:circle cx="50" cy="50" r="35" [attr.fill]="'url(#' + uid('body') + ')'" stroke="#FEF3C7" stroke-width="1.6" />
          <svg:polygon points="50,20 57,37 74,30 67,47 80,50 67,53 74,70 57,63 50,80 43,63 26,70 33,53 20,50 33,47 26,30 43,37" fill="none" stroke="rgba(254,243,199,0.28)" stroke-width="1.3" />
          <svg:ellipse cx="37" cy="31" rx="10" ry="4.5" transform="rotate(-28 37 31)" fill="rgba(255,255,255,0.42)" />
          @if (player() === 'X') {
            <svg:g stroke="rgba(120,53,15,0.38)" stroke-width="8.5" stroke-linecap="round">
              <svg:line x1="36" y1="37.5" x2="64" y2="65.5" /><svg:line x1="64" y1="37.5" x2="36" y2="65.5" />
            </svg:g>
            <svg:g stroke="#FFFBEB" stroke-width="6.8" stroke-linecap="round">
              <svg:line x1="36" y1="36" x2="64" y2="64" /><svg:line x1="64" y1="36" x2="36" y2="64" />
            </svg:g>
          } @else {
            <svg:circle cx="50" cy="51.2" r="15" fill="none" stroke="rgba(0,0,0,0.3)" stroke-width="8" />
            <svg:circle cx="50" cy="50" r="15" fill="none" stroke="#FFFBEB" stroke-width="6.4" />
          }
        </svg:g>
      }

      @case ('aurora_crystal') {
        <!-- Faceted Northern Lights Prism Crystal -->
        @if (threeD()) {
          <svg:polygon points="14,68 50,90 86,68 86,75 50,96 14,75" [attr.fill]="'url(#' + uid('cyl') + ')'" />
        }
        <svg:g [attr.transform]="threeD() ? 'translate(0, -4)' : null">
          <svg:polygon points="50,9 87,31 87,69 50,91 13,69 13,31" [attr.fill]="'url(#' + uid('aurora') + ')'" stroke="#E0F2FE" stroke-width="2.2" stroke-linejoin="round" />
          <svg:polygon points="50,18 77,34 77,66 50,82 23,66 23,34" [attr.fill]="'url(#' + uid('body') + ')'" opacity="0.82" stroke="rgba(255,255,255,0.65)" stroke-width="1.3" />
          <svg:line x1="50" y1="9" x2="50" y2="18" stroke="#FFFFFF" stroke-width="1.4" />
          <svg:line x1="87" y1="31" x2="77" y2="34" stroke="#FFFFFF" stroke-width="1.4" />
          <svg:line x1="13" y1="31" x2="23" y2="34" stroke="#FFFFFF" stroke-width="1.4" />
          <svg:polygon points="36,24 38,29 43,31 38,33 36,38 34,33 29,31 34,29" fill="#FFFFFF" opacity="0.85" />
          @if (player() === 'X') {
            <svg:g stroke="rgba(15,23,42,0.4)" stroke-width="8.5" stroke-linecap="round">
              <svg:line x1="36" y1="37.5" x2="64" y2="65.5" /><svg:line x1="64" y1="37.5" x2="36" y2="65.5" />
            </svg:g>
            <svg:g stroke="#FFFFFF" stroke-width="6.8" stroke-linecap="round">
              <svg:line x1="36" y1="36" x2="64" y2="64" /><svg:line x1="64" y1="36" x2="36" y2="64" />
            </svg:g>
          } @else {
            <svg:circle cx="50" cy="51.2" r="14.5" fill="none" stroke="rgba(15,23,42,0.38)" stroke-width="8" />
            <svg:circle cx="50" cy="50" r="14.5" fill="none" stroke="#FFFFFF" stroke-width="6.4" />
          }
        </svg:g>
      }

      @default {
        <!-- Tournament weighted ceramic chip -->
        @if (threeD()) {
          <svg:path
            d="M10 46 L10 57 A40 37 0 0 0 90 57 L90 46 Z"
            [attr.fill]="'url(#' + uid('cyl') + ')'"
          />
        }
        <svg:g [attr.transform]="threeD() ? 'translate(0, -4)' : null">
          <svg:circle
            cx="50"
            cy="50"
            r="40"
            [attr.fill]="'url(#' + uid('body') + ')'"
            [attr.stroke]="shades().stroke"
            stroke-width="2.5"
          />
          <svg:circle
            cx="50"
            cy="50"
            r="35.5"
            fill="none"
            [attr.stroke]="shades().emblem"
            stroke-width="3.6"
            stroke-dasharray="7 8.5"
            opacity="0.72"
          />
          <svg:circle
            cx="50"
            cy="50"
            r="28.5"
            [attr.fill]="'url(#' + uid('body') + ')'"
            [attr.stroke]="shades().innerRing"
            stroke-width="1.8"
          />
          <svg:circle cx="50" cy="50" r="28.5" [attr.fill]="'url(#' + uid('sheen') + ')'" opacity="0.35" />
          @if (player() === 'X') {
            <svg:g stroke="rgba(0,0,0,0.32)" stroke-width="8.5" stroke-linecap="round">
              <svg:line x1="36" y1="37.5" x2="64" y2="65.5" />
              <svg:line x1="64" y1="37.5" x2="36" y2="65.5" />
            </svg:g>
            <svg:g [attr.stroke]="shades().emblem" stroke-width="7.5" stroke-linecap="round">
              <svg:line x1="36" y1="36" x2="64" y2="64" />
              <svg:line x1="64" y1="36" x2="36" y2="64" />
            </svg:g>
          } @else {
            <svg:circle cx="50" cy="51.5" r="14.5" fill="none" stroke="rgba(0,0,0,0.3)" stroke-width="8" />
            <svg:circle cx="50" cy="50" r="14.5" fill="none" [attr.stroke]="shades().emblem" stroke-width="7" />
          }
        </svg:g>
      }
    }
  `,
})
export class DoozPieceSvg {
  private readonly instanceUid = nextPieceSvgUid++;

  readonly player = input.required<Player>();
  readonly style = input<PieceStyle>('gemstone');
  readonly customColor = input<string | null>(null);
  readonly threeD = input<boolean>(false);

  readonly shades = computed<PieceShades>(() =>
    resolvePieceShades(this.player(), this.style(), this.customColor()),
  );

  uid(suffix: string): string {
    return `dps-${this.instanceUid}-${suffix}`;
  }
}
