import { isPlatformBrowser } from '@angular/common';
import { DestroyRef, Injectable, InjectionToken, PLATFORM_ID, computed, inject, signal } from '@angular/core';
import { BotId } from './bot-personalities';
import { DeviceStorage } from './device-storage';
import { BoardRule, CellValue, GameMode, GameVariant, Player } from './dooz.types';
import { tehranDay } from './learning-engine';
import { MorrisState } from './morris.types';
import { PLAY_TIMER_CONFIG, TimerBackgroundBehavior, TimerEndBehavior } from './play-timer.config';
import { PlayTimerNotifier } from './play-timer-notifier';
import { SoundFx } from './sound-fx';

const PLAY_TIMER_KEY = 'dooz_play_timer_v1';
const SAVED_MATCH_KEY = 'dooz_saved_match_v1';
const PIN_SALT = 'dooz-parent-pin-salt-3b8e';

export type PlayTimerStatus =
  | 'IDLE'
  | 'ARMED'
  | 'RUNNING'
  | 'PAUSED'
  | 'WAITING_ROUND_END'
  | 'FINISHED';

export type TimerRingPhase = 'green' | 'yellow' | 'orange';

export interface PlayTimerSettings {
  readonly enabled: boolean;
  readonly durationMinutes: number;
  readonly endBehavior: TimerEndBehavior;
  readonly backgroundBehavior: TimerBackgroundBehavior;
  readonly hapticAndSound: boolean;
  readonly eyeCareReminder: boolean;
  readonly dailyCapEnabled: boolean;
  readonly dailyCapMinutes: number;
  readonly parentPinHash: string | null;
}

export interface SessionSummaryStats {
  readonly playedSeconds: number;
  readonly wins: number;
  readonly losses: number;
  readonly draws: number;
  readonly coinsEarned: number;
  readonly threeStarsCount: number;
  readonly unlockedItemIds: readonly string[];
}

export interface SavedMatchSnapshot {
  readonly savedAt: number;
  readonly variant: GameVariant;
  readonly gameMode: Exclude<GameMode, 'ONLINE' | 'LAN'>;
  readonly boardRule: BoardRule;
  readonly allowFlying: boolean;
  readonly botId: BotId;
  readonly humanSymbol: Player;
  readonly startingPlayer: Player;
  readonly threeBoard: readonly CellValue[];
  readonly xQueue: readonly number[];
  readonly oQueue: readonly number[];
  readonly currentTurn: Player;
  readonly moveCount: number;
  readonly lastMoveIndex: number | null;
  readonly morrisState: MorrisState | null;
  readonly assistedRound: boolean;
  readonly assistsCount: number;
}

export interface TimerClockAdapter {
  monoNow(): number;
  wallNow(): number;
}

export const TIMER_CLOCK = new InjectionToken<TimerClockAdapter>('play timer clock', {
  providedIn: 'root',
  factory: () => ({
    monoNow: () => (typeof performance !== 'undefined' && typeof performance.now === 'function' ? performance.now() : Date.now()),
    wallNow: () => Date.now(),
  }),
});

interface PersistedPlayTimer {
  readonly settings: PlayTimerSettings;
  readonly disciplinedCount: number;
  readonly weeklyUsage: Readonly<Record<string, number>>;
  readonly session?: {
    readonly status: PlayTimerStatus;
    readonly targetMs: number;
    readonly elapsedMs: number;
    readonly continuousPlayMs: number;
    readonly savedAtWallMs: number;
    readonly stats: SessionSummaryStats;
  } | null;
}

function hashPin(raw: string): string {
  const normalized = raw
    .trim()
    .replace(/[\u06F0-\u06F9]/g, (d) => String(d.charCodeAt(0) - 0x06f0))
    .replace(/[\u0660-\u0669]/g, (d) => String(d.charCodeAt(0) - 0x0660));
  const payload = `${PIN_SALT}:${normalized}`;
  let h = 0x811c9dc5;
  for (let i = 0; i < payload.length; i++) {
    h ^= payload.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return (h >>> 0).toString(16).padStart(8, '0');
}

function clampMinutes(value: number): number {
  if (!Number.isFinite(value)) return PLAY_TIMER_CONFIG.defaultMinutes;
  return Math.max(PLAY_TIMER_CONFIG.minMinutes, Math.min(PLAY_TIMER_CONFIG.maxMinutes, Math.round(value)));
}

function defaultSettings(): PlayTimerSettings {
  return {
    enabled: false,
    durationMinutes: PLAY_TIMER_CONFIG.defaultMinutes,
    endBehavior: 'FINISH_CURRENT_ROUND',
    backgroundBehavior: 'PAUSE',
    hapticAndSound: true,
    eyeCareReminder: true,
    dailyCapEnabled: false,
    dailyCapMinutes: 60,
    parentPinHash: null,
  };
}

function emptySessionStats(): SessionSummaryStats {
  return {
    playedSeconds: 0,
    wins: 0,
    losses: 0,
    draws: 0,
    coinsEarned: 0,
    threeStarsCount: 0,
    unlockedItemIds: [],
  };
}

@Injectable({ providedIn: 'root' })
export class PlayTimerService {
  private readonly platformId = inject(PLATFORM_ID);
  private readonly storage = inject(DeviceStorage);
  private readonly clock = inject(TIMER_CLOCK);
  private readonly notifier = inject(PlayTimerNotifier);
  private readonly soundFx = inject(SoundFx);
  private readonly destroyRef = inject(DestroyRef);

  readonly settings = signal<PlayTimerSettings>(defaultSettings());
  readonly status = signal<PlayTimerStatus>('IDLE');
  readonly targetMs = signal<number>(PLAY_TIMER_CONFIG.defaultMinutes * 60_000);
  readonly remainingMs = signal<number>(PLAY_TIMER_CONFIG.defaultMinutes * 60_000);
  readonly elapsedMs = signal<number>(0);
  readonly disciplinedCount = signal<number>(0);
  readonly weeklyUsage = signal<Readonly<Record<string, number>>>({});
  readonly sessionStats = signal<SessionSummaryStats>(emptySessionStats());
  readonly savedMatch = signal<SavedMatchSnapshot | null>(null);

  readonly bannerMessage = signal<string | null>(null);
  readonly bannerTone = signal<'info' | 'warning' | 'eye'>('info');
  readonly ringHidden = signal<boolean>(false);
  readonly ringShowExact = signal<boolean>(false);
  readonly summaryOpen = signal<boolean>(false);
  readonly saveAndExitSignal = signal<number>(0);
  readonly disciplinedAchievedSignal = signal<number>(0);

  private readonly pauseReasons = new Set<string>();
  private segmentStartMonoMs: number | null = null;
  private accumulatedElapsedMs = 0;
  private continuousPlayMs = 0;
  private backgroundAnchorMonoMs: number | null = null;
  private tickHandle: ReturnType<typeof setInterval> | null = null;
  private bannerTimeout: ReturnType<typeof setTimeout> | null = null;
  private warned60 = false;
  private warned30 = false;
  private lastCountdownSec = 0;
  private lastEyeCareCycle = 0;
  private lastMessageIdx = -1;
  private lastRecordedUsageSec = 0;
  private finishListeners = new Set<() => void>();
  private warningListeners = new Set<(remainingSeconds: number, message: string) => void>();

  readonly remainingSeconds = computed(() => Math.max(0, Math.ceil(this.remainingMs() / 1000)));
  readonly ringFraction = computed(() => {
    const total = this.targetMs();
    if (total <= 0) return 0;
    return Math.max(0, Math.min(1, this.remainingMs() / total));
  });
  readonly ringPhase = computed<TimerRingPhase>(() => {
    const f = this.ringFraction();
    if (f > 0.5) return 'green';
    if (f > 0.2) return 'yellow';
    return 'orange';
  });
  readonly isActiveSession = computed(() => {
    const s = this.status();
    return s === 'ARMED' || s === 'RUNNING' || s === 'PAUSED' || s === 'WAITING_ROUND_END';
  });
  readonly todayUsedMinutes = computed(() => {
    const sec = this.weeklyUsage()[tehranDay()] ?? 0;
    return Math.floor(sec / 60);
  });
  readonly dailyCapReached = computed(() => {
    const cfg = this.settings();
    return cfg.dailyCapEnabled && this.todayUsedMinutes() >= cfg.dailyCapMinutes;
  });

  readonly weeklySeries = computed(() => {
    const usage = this.weeklyUsage();
    const today = tehranDay();
    const base = new Date(`${today}T12:00:00Z`);
    const days: { date: string; minutes: number }[] = [];
    for (let offset = 6; offset >= 0; offset--) {
      const d = new Date(base.getTime() - offset * 86_400_000);
      const iso = d.toISOString().slice(0, 10);
      days.push({ date: iso, minutes: Math.round((usage[iso] ?? 0) / 60) });
    }
    return days;
  });

  constructor() {
    this.load();
    this.loadSavedMatch();
    if (isPlatformBrowser(this.platformId)) {
      this.tickHandle = setInterval(() => this.tick(), 500);
    }
    this.destroyRef.onDestroy(() => {
      if (this.tickHandle) clearInterval(this.tickHandle);
      if (this.bannerTimeout) clearTimeout(this.bannerTimeout);
      if (this.status() === 'RUNNING') {
        this.captureActiveSegment();
        this.persist();
      }
    });
  }

  onWarning(listener: (remainingSeconds: number, message: string) => void): () => void {
    this.warningListeners.add(listener);
    return () => this.warningListeners.delete(listener);
  }

  onFinish(listener: () => void): () => void {
    this.finishListeners.add(listener);
    return () => this.finishListeners.delete(listener);
  }

  hasParentPin(): boolean {
    return Boolean(this.settings().parentPinHash);
  }

  verifyParentPin(pin: string): boolean {
    const existing = this.settings().parentPinHash;
    if (!existing) return true;
    return hashPin(pin) === existing;
  }

  setParentPin(newPin: string, currentPin = ''): boolean {
    if (this.hasParentPin() && !this.verifyParentPin(currentPin)) return false;
    const trimmed = newPin.trim();
    if (trimmed.length < 4) return false;
    this.settings.update((s) => ({ ...s, parentPinHash: hashPin(trimmed) }));
    this.persist();
    return true;
  }

  clearParentPin(currentPin: string): boolean {
    if (!this.verifyParentPin(currentPin)) return false;
    this.settings.update((s) => ({ ...s, parentPinHash: null }));
    this.persist();
    return true;
  }

  updateSettings(partial: Partial<Omit<PlayTimerSettings, 'parentPinHash'>>, parentPin = ''): boolean {
    const current = this.settings();
    if (current.parentPinHash) {
      const restricted =
        (partial.enabled !== undefined && partial.enabled !== current.enabled) ||
        (partial.durationMinutes !== undefined && partial.durationMinutes !== current.durationMinutes) ||
        (partial.dailyCapEnabled !== undefined && partial.dailyCapEnabled !== current.dailyCapEnabled) ||
        (partial.dailyCapMinutes !== undefined && partial.dailyCapMinutes !== current.dailyCapMinutes);
      if (restricted && !this.verifyParentPin(parentPin)) return false;
    }

    const next: PlayTimerSettings = {
      ...current,
      ...partial,
      durationMinutes: partial.durationMinutes !== undefined ? clampMinutes(partial.durationMinutes) : current.durationMinutes,
      dailyCapMinutes:
        partial.dailyCapMinutes !== undefined
          ? Math.max(15, Math.min(240, Math.round(partial.dailyCapMinutes)))
          : current.dailyCapMinutes,
    };
    this.settings.set(next);

    if (next.enabled && this.status() === 'IDLE') {
      const ms = next.durationMinutes * 60_000;
      this.targetMs.set(ms);
      this.remainingMs.set(ms);
    }
    if (!next.enabled && this.isActiveSession()) {
      this.stopSession();
    }
    this.persist();
    return true;
  }

  /** Arms timer on entering a match; clock stays idle until the first move is made. */
  armForMatch(): void {
    const cfg = this.settings();
    if (!cfg.enabled) return;
    if (this.status() === 'RUNNING' || this.status() === 'PAUSED' || this.status() === 'WAITING_ROUND_END') {
      return;
    }
    const target = cfg.durationMinutes * 60_000;
    this.accumulatedElapsedMs = 0;
    this.continuousPlayMs = 0;
    this.segmentStartMonoMs = null;
    this.lastRecordedUsageSec = 0;
    this.warned60 = false;
    this.warned30 = false;
    this.lastCountdownSec = 0;
    this.lastEyeCareCycle = 0;
    this.pauseReasons.clear();
    this.targetMs.set(target);
    this.elapsedMs.set(0);
    this.remainingMs.set(target);
    this.sessionStats.set(emptySessionStats());
    this.summaryOpen.set(false);
    this.status.set('ARMED');
    void this.notifier.requestPermissionIfNeeded();
    this.persist();
  }

  /** Starts the monotonic timer clock on the player's very first move. */
  markFirstMove(): void {
    if (!this.settings().enabled) return;
    if (this.status() !== 'ARMED') return;
    this.segmentStartMonoMs = this.clock.monoNow();
    this.status.set(this.pauseReasons.size > 0 ? 'PAUSED' : 'RUNNING');
    if (this.pauseReasons.size > 0) {
      this.segmentStartMonoMs = null;
    }
    this.persist();
  }

  /** Extends or changes session duration mid-game without resetting the board. */
  extendMinutes(deltaMinutes: number): void {
    const addMs = Math.round(deltaMinutes) * 60_000;
    if (addMs <= 0) return;
    this.captureActiveSegment();
    const nextTarget = this.targetMs() + addMs;
    this.targetMs.set(nextTarget);
    const nextRemaining = Math.max(0, nextTarget - this.accumulatedElapsedMs);
    this.remainingMs.set(nextRemaining);
    this.resetThresholdFlagsForRemaining(nextRemaining);
    this.summaryOpen.set(false);
    if (this.status() === 'FINISHED' || this.status() === 'WAITING_ROUND_END' || this.status() === 'IDLE') {
      this.segmentStartMonoMs = this.pauseReasons.size === 0 ? this.clock.monoNow() : null;
      this.status.set(this.pauseReasons.size === 0 ? 'RUNNING' : 'PAUSED');
    }
    this.persist();
  }

  setDurationInMatch(minutes: number, parentPin = ''): boolean {
    if (!this.updateSettings({ durationMinutes: minutes }, parentPin)) return false;
    this.captureActiveSegment();
    const nextTarget = Math.max(this.accumulatedElapsedMs + 10_000, clampMinutes(minutes) * 60_000);
    this.targetMs.set(nextTarget);
    const nextRemaining = Math.max(0, nextTarget - this.accumulatedElapsedMs);
    this.remainingMs.set(nextRemaining);
    this.resetThresholdFlagsForRemaining(nextRemaining);
    if (this.status() === 'WAITING_ROUND_END' && nextRemaining > 0) {
      this.status.set(this.pauseReasons.size === 0 ? 'RUNNING' : 'PAUSED');
      if (this.pauseReasons.size === 0) this.segmentStartMonoMs = this.clock.monoNow();
    }
    this.persist();
    return true;
  }

  pauseFor(reason: string): void {
    if (!this.pauseReasons.has(reason)) {
      this.pauseReasons.add(reason);
    }
    if (this.status() === 'RUNNING') {
      this.captureActiveSegment();
      this.status.set('PAUSED');
      this.persist();
    }
  }

  resumeFrom(reason: string): void {
    this.pauseReasons.delete(reason);
    if (this.pauseReasons.size === 0 && this.status() === 'PAUSED') {
      this.segmentStartMonoMs = this.clock.monoNow();
      this.status.set('RUNNING');
      this.persist();
    }
  }

  handleAppStateChange(isActive: boolean): void {
    if (!this.isActiveSession() || this.status() === 'ARMED') return;
    if (!isActive) {
      if (this.settings().backgroundBehavior === 'PAUSE') {
        this.pauseFor('background');
      } else {
        this.captureActiveSegment();
        this.backgroundAnchorMonoMs = this.clock.monoNow();
        const rem = Math.max(0, this.targetMs() - this.accumulatedElapsedMs);
        if (rem > 0) {
          void this.notifier.scheduleBackgroundFinish(
            rem,
            PLAY_TIMER_CONFIG.messages.backgroundNotificationTitle,
            PLAY_TIMER_CONFIG.messages.backgroundNotificationBody,
          );
        }
        this.persist();
      }
      return;
    }

    void this.notifier.cancelScheduled();
    if (this.settings().backgroundBehavior === 'PAUSE') {
      this.resumeFrom('background');
    } else if (this.backgroundAnchorMonoMs !== null) {
      const bgElapsed = Math.max(0, this.clock.monoNow() - this.backgroundAnchorMonoMs);
      this.backgroundAnchorMonoMs = null;
      this.accumulatedElapsedMs += bgElapsed;
      this.continuousPlayMs += bgElapsed;
      if (this.status() === 'RUNNING') {
        this.segmentStartMonoMs = this.clock.monoNow();
      }
      this.tick();
    }
  }

  recordRoundStats(outcome: 'WIN' | 'LOSS' | 'DRAW', coinsEarned: number, threeStars: boolean): void {
    if (!this.settings().enabled && !this.isActiveSession() && this.status() !== 'FINISHED') return;
    this.sessionStats.update((s) => ({
      ...s,
      wins: s.wins + (outcome === 'WIN' ? 1 : 0),
      losses: s.losses + (outcome === 'LOSS' ? 1 : 0),
      draws: s.draws + (outcome === 'DRAW' ? 1 : 0),
      coinsEarned: s.coinsEarned + Math.max(0, coinsEarned),
      threeStarsCount: s.threeStarsCount + (threeStars ? 1 : 0),
    }));
    if (this.status() === 'WAITING_ROUND_END') {
      this.completeSession();
    } else {
      this.persist();
    }
  }

  recordUnlockedItemInSession(itemId: string): void {
    if (!this.isActiveSession()) return;
    this.sessionStats.update((s) =>
      s.unlockedItemIds.includes(itemId)
        ? s
        : { ...s, unlockedItemIds: [...s.unlockedItemIds, itemId] },
    );
    this.persist();
  }

  openSessionSummary(): void {
    this.captureActiveSegment();
    this.sessionStats.update((s) => ({ ...s, playedSeconds: Math.round(this.accumulatedElapsedMs / 1000) }));
    this.summaryOpen.set(true);
  }

  closeSummaryAndExit(): void {
    this.summaryOpen.set(false);
    this.stopSession();
  }

  stopSession(): void {
    this.captureActiveSegment();
    this.segmentStartMonoMs = null;
    this.backgroundAnchorMonoMs = null;
    this.pauseReasons.clear();
    this.status.set('IDLE');
    this.bannerMessage.set(null);
    void this.notifier.cancelScheduled();
    this.persist();
  }

  toggleRingDisplay(): void {
    if (!this.ringShowExact()) {
      this.ringShowExact.set(true);
    } else if (!this.ringHidden()) {
      this.ringHidden.set(true);
    } else {
      this.ringHidden.set(false);
      this.ringShowExact.set(false);
    }
  }

  saveMatch(snapshot: SavedMatchSnapshot): void {
    this.savedMatch.set(snapshot);
    this.storage.setItem(SAVED_MATCH_KEY, JSON.stringify(snapshot));
  }

  clearSavedMatch(): void {
    this.savedMatch.set(null);
    this.storage.removeItem(SAVED_MATCH_KEY);
  }

  /** Evaluates elapsed monotonic time, warning thresholds, eye-care alerts, and session finish. */
  tick(): void {
    if (this.status() !== 'RUNNING') return;

    const nowMono = this.clock.monoNow();
    const currentSegMs = this.segmentStartMonoMs !== null ? Math.max(0, nowMono - this.segmentStartMonoMs) : 0;
    const totalElapsedMs = this.accumulatedElapsedMs + currentSegMs;
    const totalContinuousMs = this.continuousPlayMs + currentSegMs;
    const remMs = Math.max(0, this.targetMs() - totalElapsedMs);

    this.elapsedMs.set(totalElapsedMs);
    this.remainingMs.set(remMs);
    this.syncTodayUsage(Math.floor(totalElapsedMs / 1000));

    const remSec = Math.ceil(remMs / 1000);
    if (remSec <= PLAY_TIMER_CONFIG.warningSixtySeconds && remSec > PLAY_TIMER_CONFIG.warningThirtySeconds && !this.warned60) {
      this.warned60 = true;
      this.emitWarning(remSec, this.pickRandomMessage(PLAY_TIMER_CONFIG.messages.oneMinute), 'info', true);
    } else if (remSec <= PLAY_TIMER_CONFIG.warningThirtySeconds && remSec > PLAY_TIMER_CONFIG.countdownStartSeconds && !this.warned30) {
      this.warned30 = true;
      this.emitWarning(remSec, this.pickRandomMessage(PLAY_TIMER_CONFIG.messages.thirtySeconds), 'warning', true);
    } else if (remSec >= 1 && remSec <= PLAY_TIMER_CONFIG.countdownStartSeconds && remSec !== this.lastCountdownSec) {
      this.lastCountdownSec = remSec;
      const tpl = this.pickRandomMessage(PLAY_TIMER_CONFIG.messages.countdown);
      this.emitWarning(remSec, tpl.replace('{0}', String(remSec)), 'warning', remSec === PLAY_TIMER_CONFIG.countdownStartSeconds || remSec <= 3);
    }

    if (this.settings().eyeCareReminder) {
      const cycle = Math.floor(totalContinuousMs / (PLAY_TIMER_CONFIG.eyeCareIntervalSeconds * 1000));
      if (cycle > this.lastEyeCareCycle) {
        this.lastEyeCareCycle = cycle;
        this.showBanner(this.pickRandomMessage(PLAY_TIMER_CONFIG.messages.eyeCare), 'eye');
      }
    }

    if (remMs <= 0) {
      this.handleTimerExpired();
    }
  }

  private handleTimerExpired(): void {
    this.captureActiveSegment();
    this.segmentStartMonoMs = null;
    const behavior = this.settings().endBehavior;

    if (isPlatformBrowser(this.platformId) && typeof document !== 'undefined' && document.hidden) {
      this.notifier.notifyImmediateWeb(
        PLAY_TIMER_CONFIG.messages.backgroundNotificationTitle,
        PLAY_TIMER_CONFIG.messages.backgroundNotificationBody,
      );
    }

    if (behavior === 'FINISH_CURRENT_ROUND') {
      this.status.set('WAITING_ROUND_END');
      this.showBanner(this.pickRandomMessage(PLAY_TIMER_CONFIG.messages.finishCurrentRound), 'warning');
      if (this.settings().hapticAndSound) {
        this.soundFx.playTimerChime();
        this.notifier.vibrateSoft([50, 40, 50]);
      }
      this.persist();
      return;
    }

    if (behavior === 'SAVE_AND_PAUSE') {
      this.showBanner(this.pickRandomMessage(PLAY_TIMER_CONFIG.messages.finishSavedPause), 'info');
      this.saveAndExitSignal.update((n) => n + 1);
      this.completeSession();
      return;
    }

    // REMINDER_ONLY
    this.showBanner(this.pickRandomMessage(PLAY_TIMER_CONFIG.messages.finishReminderOnly), 'info');
    if (this.settings().hapticAndSound) {
      this.soundFx.playTimerChime();
      this.notifier.vibrateSoft(45);
    }
    this.completeSession(false);
  }

  private completeSession(openSummaryModal = true): void {
    this.captureActiveSegment();
    this.segmentStartMonoMs = null;
    this.status.set('FINISHED');
    this.sessionStats.update((s) => ({
      ...s,
      playedSeconds: Math.round(this.accumulatedElapsedMs / 1000),
    }));
    this.disciplinedCount.update((c) => {
      const next = c + 1;
      if (next >= PLAY_TIMER_CONFIG.disciplinedTargetCount) {
        this.disciplinedAchievedSignal.update((v) => v + 1);
      }
      return next;
    });
    if (openSummaryModal) {
      this.summaryOpen.set(true);
    }
    for (const fn of this.finishListeners) fn();
    this.persist();
  }

  private captureActiveSegment(): void {
    if (this.segmentStartMonoMs === null) return;
    const nowMono = this.clock.monoNow();
    const delta = Math.max(0, nowMono - this.segmentStartMonoMs);
    this.accumulatedElapsedMs += delta;
    this.continuousPlayMs += delta;
    this.segmentStartMonoMs = null;
    this.elapsedMs.set(this.accumulatedElapsedMs);
    const rem = Math.max(0, this.targetMs() - this.accumulatedElapsedMs);
    this.remainingMs.set(rem);
    this.syncTodayUsage(Math.floor(this.accumulatedElapsedMs / 1000));
  }

  private syncTodayUsage(totalSec: number): void {
    const deltaSec = totalSec - this.lastRecordedUsageSec;
    if (deltaSec <= 0) return;
    this.lastRecordedUsageSec = totalSec;
    const day = tehranDay();
    this.weeklyUsage.update((prev) => {
      const next: Record<string, number> = { ...prev, [day]: (prev[day] ?? 0) + deltaSec };
      const trimmedEntries = Object.entries(next).sort(([a], [b]) => a.localeCompare(b)).slice(-14);
      return Object.fromEntries(trimmedEntries);
    });
  }

  private resetThresholdFlagsForRemaining(remMs: number): void {
    const remSec = Math.ceil(remMs / 1000);
    if (remSec > PLAY_TIMER_CONFIG.warningSixtySeconds) this.warned60 = false;
    if (remSec > PLAY_TIMER_CONFIG.warningThirtySeconds) this.warned30 = false;
    if (remSec > PLAY_TIMER_CONFIG.countdownStartSeconds) this.lastCountdownSec = 0;
  }

  private emitWarning(remSec: number, message: string, tone: 'info' | 'warning', chime: boolean): void {
    this.showBanner(message, tone);
    if (this.settings().hapticAndSound && chime) {
      if (remSec <= 3) this.soundFx.playTick();
      else this.soundFx.playTimerChime();
      this.notifier.vibrateSoft(35);
    }
    for (const fn of this.warningListeners) fn(remSec, message);
  }

  private showBanner(msg: string, tone: 'info' | 'warning' | 'eye'): void {
    this.bannerMessage.set(msg);
    this.bannerTone.set(tone);
    if (this.bannerTimeout) clearTimeout(this.bannerTimeout);
    if (isPlatformBrowser(this.platformId)) {
      this.bannerTimeout = setTimeout(() => {
        if (this.bannerMessage() === msg) this.bannerMessage.set(null);
      }, 4800);
    }
  }

  private pickRandomMessage(list: readonly string[]): string {
    if (list.length <= 1) return list[0] ?? '';
    let idx = Math.floor(Math.random() * list.length);
    if (idx === this.lastMessageIdx) {
      idx = (idx + 1) % list.length;
    }
    this.lastMessageIdx = idx;
    return list[idx];
  }

  private load(): void {
    if (!isPlatformBrowser(this.platformId)) return;
    const rawText = this.storage.getItem(PLAY_TIMER_KEY);
    if (!rawText) return;
    try {
      const parsed = JSON.parse(rawText) as Partial<PersistedPlayTimer>;
      if (!parsed || typeof parsed !== 'object') return;
      if (parsed.settings) {
        const s = parsed.settings;
        this.settings.set({
          enabled: Boolean(s.enabled),
          durationMinutes: clampMinutes(s.durationMinutes ?? PLAY_TIMER_CONFIG.defaultMinutes),
          endBehavior:
            s.endBehavior === 'SAVE_AND_PAUSE' || s.endBehavior === 'REMINDER_ONLY'
              ? s.endBehavior
              : 'FINISH_CURRENT_ROUND',
          backgroundBehavior: s.backgroundBehavior === 'CONTINUE' ? 'CONTINUE' : 'PAUSE',
          hapticAndSound: s.hapticAndSound !== false,
          eyeCareReminder: s.eyeCareReminder !== false,
          dailyCapEnabled: Boolean(s.dailyCapEnabled),
          dailyCapMinutes:
            typeof s.dailyCapMinutes === 'number' && Number.isFinite(s.dailyCapMinutes)
              ? Math.max(15, Math.min(240, Math.round(s.dailyCapMinutes)))
              : 60,
          parentPinHash: typeof s.parentPinHash === 'string' ? s.parentPinHash : null,
        });
      }
      if (Number.isSafeInteger(parsed.disciplinedCount) && (parsed.disciplinedCount ?? 0) >= 0) {
        this.disciplinedCount.set(parsed.disciplinedCount!);
      }
      if (parsed.weeklyUsage && typeof parsed.weeklyUsage === 'object') {
        const clean: Record<string, number> = {};
        for (const [k, v] of Object.entries(parsed.weeklyUsage)) {
          if (/^\d{4}-\d{2}-\d{2}$/.test(k) && typeof v === 'number' && Number.isFinite(v) && v >= 0) {
            clean[k] = Math.round(v);
          }
        }
        this.weeklyUsage.set(clean);
      }
      if (parsed.session && parsed.settings?.enabled) {
        const ses = parsed.session;
        const target = Math.max(60_000, ses.targetMs ?? this.settings().durationMinutes * 60_000);
        let elapsed = Math.max(0, ses.elapsedMs ?? 0);
        if (ses.status === 'RUNNING' && this.settings().backgroundBehavior === 'CONTINUE' && typeof ses.savedAtWallMs === 'number') {
          const offlineWall = Math.max(0, Math.min(target, this.clock.wallNow() - ses.savedAtWallMs));
          elapsed += offlineWall;
        }
        this.targetMs.set(target);
        this.accumulatedElapsedMs = Math.min(target, elapsed);
        this.continuousPlayMs = Math.max(0, ses.continuousPlayMs ?? 0);
        this.elapsedMs.set(this.accumulatedElapsedMs);
        this.remainingMs.set(Math.max(0, target - this.accumulatedElapsedMs));
        if (ses.stats) this.sessionStats.set(ses.stats);
        if (ses.status === 'RUNNING' || ses.status === 'PAUSED' || ses.status === 'ARMED') {
          this.status.set(this.accumulatedElapsedMs >= target ? 'WAITING_ROUND_END' : 'PAUSED');
        }
      } else {
        const target = this.settings().durationMinutes * 60_000;
        this.targetMs.set(target);
        this.remainingMs.set(target);
      }
    } catch {
      this.settings.set(defaultSettings());
    }
  }

  private loadSavedMatch(): void {
    if (!isPlatformBrowser(this.platformId)) return;
    const raw = this.storage.getItem(SAVED_MATCH_KEY);
    if (!raw) return;
    try {
      const parsed = JSON.parse(raw) as SavedMatchSnapshot;
      if (parsed && typeof parsed === 'object' && Array.isArray(parsed.threeBoard)) {
        this.savedMatch.set(parsed);
      }
    } catch {
      // Ignore corrupt saved match
    }
  }

  private persist(): void {
    if (!isPlatformBrowser(this.platformId)) return;
    const status = this.status();
    const payload: PersistedPlayTimer = {
      settings: this.settings(),
      disciplinedCount: this.disciplinedCount(),
      weeklyUsage: this.weeklyUsage(),
      session:
        status !== 'IDLE' && status !== 'FINISHED'
          ? {
              status,
              targetMs: this.targetMs(),
              elapsedMs: this.accumulatedElapsedMs,
              continuousPlayMs: this.continuousPlayMs,
              savedAtWallMs: this.clock.wallNow(),
              stats: this.sessionStats(),
            }
          : null,
    };
    this.storage.setItem(PLAY_TIMER_KEY, JSON.stringify(payload));
  }
}
