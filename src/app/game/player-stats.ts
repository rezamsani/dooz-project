import { isPlatformBrowser } from '@angular/common';
import { Injectable, PLATFORM_ID, computed, inject, signal } from '@angular/core';
import { CoinService } from './coin.service';
import { normalizeHex } from './color-palette';
import { DeviceStorage } from './device-storage';
import { PlayerRecord, MatchOutcome, emptyRecord, restoreRecord } from './player-score';
import {
  AiStarterMode,
  BoardTheme,
  ColorMode,
  ENVIRONMENT_THEMES,
  EnvironmentOption,
  EnvironmentTheme,
  PieceStyle,
  ViewMode,
} from './dooz.types';

export type PersistentStats = PlayerRecord;

const STATS_KEY = 'dooz_player_stats_v1';
const THEME_KEY = 'dooz_board_theme_v1';
const COLOR_MODE_KEY = 'dooz_color_mode_v1';
const ENV_KEY = 'dooz_environment_theme_v1';
const PIECE_STYLE_KEY = 'dooz_piece_style_v1';
const VIEW_MODE_KEY = 'dooz_view_mode_v1';
const CUSTOM_X_COLOR_KEY = 'dooz_custom_x_color_v1';
const CUSTOM_O_COLOR_KEY = 'dooz_custom_o_color_v1';
const CUSTOM_BOARD_COLOR_KEY = 'dooz_custom_board_color_v1';
const AI_STARTER_KEY = 'dooz_ai_starter_v1';

@Injectable({ providedIn: 'root' })
export class PlayerStats {
  private readonly platformId = inject(PLATFORM_ID);
  readonly storage = inject(DeviceStorage);
  private readonly coins = inject(CoinService);

  private preSandbox: {
    stats: PersistentStats;
    boardTheme: BoardTheme;
    pieceStyle: PieceStyle;
    environment: EnvironmentTheme;
    colorMode: ColorMode;
    viewMode: ViewMode;
    aiStarterMode: AiStarterMode;
    customXColor: string | null;
    customOColor: string | null;
    customBoardColor: string | null;
  } | null = null;

  readonly stats = signal<PersistentStats>(emptyRecord());
  readonly boardTheme = signal<BoardTheme>('navy');
  readonly colorMode = signal<ColorMode>('light');
  readonly environment = signal<EnvironmentTheme>('simple');
  readonly pieceStyle = signal<PieceStyle>('classic');
  readonly viewMode = signal<ViewMode>('3d');
  readonly aiStarterMode = signal<AiStarterMode>('HUMAN');
  readonly customXColor = signal<string | null>(null);
  readonly customOColor = signal<string | null>(null);
  readonly customBoardColor = signal<string | null>(null);

  readonly hasCustomColors = computed<boolean>(
    () =>
      this.customXColor() !== null ||
      this.customOColor() !== null ||
      this.customBoardColor() !== null,
  );

  readonly activeEnvironmentOption = computed<EnvironmentOption>(() => {
    const id = this.environment();
    return ENVIRONMENT_THEMES.find((item) => item.id === id) ?? ENVIRONMENT_THEMES[0];
  });

  readonly totalGames = computed<number>(() => {
    const s = this.stats();
    return s.wins + s.losses + s.draws;
  });

  readonly winRate = computed<number>(() => {
    const total = this.totalGames();
    if (total === 0) return 0;
    return Math.round((this.stats().wins / total) * 100);
  });

  constructor() {
    if (isPlatformBrowser(this.platformId)) {
      this.loadFromStorage();
      this.applyColorModeClass(this.colorMode());
    }
    this.coins.registerSandboxParticipant(
      () => {
        this.preSandbox = {
          stats: this.stats(),
          boardTheme: this.boardTheme(),
          pieceStyle: this.pieceStyle(),
          environment: this.environment(),
          colorMode: this.colorMode(),
          viewMode: this.viewMode(),
          aiStarterMode: this.aiStarterMode(),
          customXColor: this.customXColor(),
          customOColor: this.customOColor(),
          customBoardColor: this.customBoardColor(),
        };
      },
      () => {
        if (!this.preSandbox) return;
        this.stats.set(this.preSandbox.stats);
        this.boardTheme.set(this.preSandbox.boardTheme);
        this.pieceStyle.set(this.preSandbox.pieceStyle);
        this.environment.set(this.preSandbox.environment);
        this.colorMode.set(this.preSandbox.colorMode);
        this.viewMode.set(this.preSandbox.viewMode);
        this.aiStarterMode.set(this.preSandbox.aiStarterMode);
        this.customXColor.set(this.preSandbox.customXColor);
        this.customOColor.set(this.preSandbox.customOColor);
        this.customBoardColor.set(this.preSandbox.customBoardColor);
        if (isPlatformBrowser(this.platformId)) this.applyColorModeClass(this.colorMode());
        this.preSandbox = null;
      },
    );
  }

  setBoardTheme(theme: BoardTheme): void {
    this.boardTheme.set(theme);
    this.writeStorage(THEME_KEY, theme);
  }

  setColorMode(mode: ColorMode): void {
    this.colorMode.set(mode);
    this.writeStorage(COLOR_MODE_KEY, mode);
    if (isPlatformBrowser(this.platformId)) {
      this.applyColorModeClass(mode);
    }
  }

  toggleColorMode(): void {
    this.setColorMode(this.colorMode() === 'dark' ? 'light' : 'dark');
  }

  setEnvironment(env: EnvironmentTheme): void {
    this.environment.set(env);
    this.writeStorage(ENV_KEY, env);
  }

  setPieceStyle(style: PieceStyle): void {
    this.pieceStyle.set(style);
    this.writeStorage(PIECE_STYLE_KEY, style);
  }

  setViewMode(mode: ViewMode): void {
    this.viewMode.set(mode);
    this.writeStorage(VIEW_MODE_KEY, mode);
  }

  setAiStarterMode(mode: AiStarterMode): void {
    this.aiStarterMode.set(mode);
    this.writeStorage(AI_STARTER_KEY, mode);
  }

  toggleViewMode(): void {
    this.setViewMode(this.viewMode() === '3d' ? '2d' : '3d');
  }

  setCustomColor(target: 'X' | 'O' | 'BOARD', hex: string | null): void {
    const clean = normalizeHex(hex);
    const key =
      target === 'X'
        ? CUSTOM_X_COLOR_KEY
        : target === 'O'
          ? CUSTOM_O_COLOR_KEY
          : CUSTOM_BOARD_COLOR_KEY;

    if (target === 'X') {
      this.customXColor.set(clean);
    } else if (target === 'O') {
      this.customOColor.set(clean);
    } else {
      this.customBoardColor.set(clean);
    }

    if (!isPlatformBrowser(this.platformId) || this.coins.sandboxActive()) return;
    try {
      if (clean) {
        this.storage.setItem(key, clean);
      } else {
        this.storage.removeItem(key);
      }
    } catch {
      // Ignore storage errors
    }
  }

  resetCustomColors(): void {
    this.setCustomColor('X', null);
    this.setCustomColor('O', null);
    this.setCustomColor('BOARD', null);
  }

  beginOnlineMatch(id: string): void {
    const current=this.stats();
    if (!this.storage.canReadStats() || current.processedMatchIds.includes(id) || current.pendingOnlineMatches.includes(id)) return;
    const updated={...current,pendingOnlineMatches:[...current.pendingOnlineMatches,id].slice(-10)};
    this.stats.set(updated); this.persistStats(updated);
  }

  recordMatchOutcome(outcome: MatchOutcome, matchId: string, mode: 'AI' | 'ONLINE' = 'AI'): boolean {
    const current=this.stats();
    if (!this.canCompleteRound(matchId, mode === 'ONLINE')) return false;
    const nextStreak=outcome === 'WIN' ? current.currentStreak+1 : 0;
    this.completeRound(matchId, {
      wins:current.wins+(outcome==='WIN'?1:0),
      losses:current.losses+(outcome==='LOSS'?1:0),
      draws:current.draws+(outcome==='DRAW'?1:0),
      currentStreak:nextStreak,bestStreak:Math.max(current.bestStreak,nextStreak),
      recentResults:[...current.recentResults,{id:matchId,outcome,mode,at:Date.now()}].slice(-12),
    });
    return true;
  }

  recordRoundCompletion(matchId: string, mode: 'LOCAL_2P' | 'LAN'): boolean {
    if (!this.canCompleteRound(matchId, mode === 'LAN')) return false;
    this.completeRound(matchId);
    return true;
  }

  private canCompleteRound(matchId: string, requireParticipation: boolean): boolean {
    const current = this.stats();
    return this.storage.canReadStats() && !!matchId && !current.processedMatchIds.includes(matchId)
      && (!requireParticipation || current.pendingOnlineMatches.includes(matchId));
  }

  private completeRound(matchId: string, result: Partial<PersistentStats> = {}): void {
    const current = this.stats();
    const updated = {
      ...current,
      ...result,
      processedMatchIds: [...current.processedMatchIds, matchId].slice(-100),
      pendingOnlineMatches: current.pendingOnlineMatches.filter(id => id !== matchId),
    };
    this.stats.set(updated);
    this.persistStats(updated);
  }

  resetStats(): void {
    const reset={...emptyRecord(),processedMatchIds:this.stats().processedMatchIds,pendingOnlineMatches:this.stats().pendingOnlineMatches};
    this.stats.set(reset);
    this.persistStats(reset);
  }

  private applyColorModeClass(mode: ColorMode): void {
    const root = document.documentElement;
    if (mode === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }

  private writeStorage(key: string, value: string): void {
    if (!isPlatformBrowser(this.platformId) || this.coins.sandboxActive()) return;
    try {
      this.storage.setItem(key, value);
    } catch {
      // Ignore storage errors
    }
  }

  private loadFromStorage(): void {
    try {
      const rawStats = this.storage.getItem(STATS_KEY);
      if (rawStats) {
        try { this.stats.set(restoreRecord(JSON.parse(rawStats))); } catch { /* Keep defaults for invalid JSON. */ }
      }

      const rawTheme = this.storage.getItem(THEME_KEY);
      const validThemes = new Set([
        'navy', 'walnut', 'felt', 'tile', 'glass',
        'paper_grid', 'pixel_arcade', 'wood_stone', 'bamboo_garden', 'neon_grid',
        'japanese_shoji', 'ice_flame_arena', 'cosmos_nebula', 'imperial_palace',
        'obsidian_sanctum', 'simorgh_throne', 'ocean_reef', 'turquoise_tile', 'aurora_glass',
      ]);
      if (rawTheme && validThemes.has(rawTheme)) {
        this.boardTheme.set(rawTheme as BoardTheme);
      }

      const rawColorMode = this.storage.getItem(COLOR_MODE_KEY);
      if (rawColorMode === 'dark' || rawColorMode === 'light') {
        this.colorMode.set(rawColorMode);
      }

      const rawEnv = this.storage.getItem(ENV_KEY);
      const environment = ENVIRONMENT_THEMES.find(option => option.id === rawEnv);
      if (environment) this.environment.set(environment.id);

      const rawPiece = this.storage.getItem(PIECE_STYLE_KEY);
      const validPieces = new Set([
        'classic', 'gemstone', 'crown', 'wood', 'marble', 'brass', 'nature', 'neon',
        'paper_sketch', 'pixel_retro', 'wood_carved', 'bamboo_zen', 'neon_pulse',
        'japanese_kamon', 'ice_flame', 'cosmos_orbit', 'imperial_gold', 'obsidian_ruby',
        'phoenix_crest', 'ocean_coral', 'desert_turq', 'aurora_crystal',
      ]);
      if (rawPiece && validPieces.has(rawPiece)) {
        this.pieceStyle.set(rawPiece as PieceStyle);
      }

      const rawView = this.storage.getItem(VIEW_MODE_KEY);
      if (rawView === '3d' || rawView === '2d') {
        this.viewMode.set(rawView);
      }

      const rawAiStarter = this.storage.getItem(AI_STARTER_KEY);
      if (rawAiStarter === 'HUMAN' || rawAiStarter === 'AI' || rawAiStarter === 'ALTERNATE') {
        this.aiStarterMode.set(rawAiStarter);
      }

      this.customXColor.set(normalizeHex(this.storage.getItem(CUSTOM_X_COLOR_KEY)));
      this.customOColor.set(normalizeHex(this.storage.getItem(CUSTOM_O_COLOR_KEY)));
      this.customBoardColor.set(normalizeHex(this.storage.getItem(CUSTOM_BOARD_COLOR_KEY)));
    } catch {
      // Ignore corrupted local storage
    }
  }

  private persistStats(stats: PersistentStats): void {
    if (!isPlatformBrowser(this.platformId) || this.coins.sandboxActive()) return;
    try {
      this.storage.setItem(STATS_KEY, JSON.stringify(stats));
    } catch {
      // Ignore storage quota errors
    }
  }
}
