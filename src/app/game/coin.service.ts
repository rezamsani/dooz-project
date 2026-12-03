import { isPlatformBrowser } from '@angular/common';
import { DestroyRef, Injectable, PLATFORM_ID, computed, inject, signal } from '@angular/core';
import { DeviceStorage } from './device-storage';
import { ECONOMY_CONFIG } from './economy.config';
import { tehranDay } from './learning-engine';
import { calculateLegacyRetroactiveCoins } from './reward-calculator';

const WALLET_KEY = 'dooz_coin_wallet_v2';
const INTEGRITY_SALT = 'dooz-econ-v2-integrity-salt-94b7';

export interface CoinTransaction {
  readonly id: string;
  readonly amount: number; // positive = credit, negative = debit
  readonly reason: string;
  readonly at: number;
}

export interface CoinWalletState {
  readonly balance: number;
  readonly totalEarned: number;
  readonly totalSpent: number;
  readonly dailyStreakDay: number; // 0..7 (last claimed day index)
  readonly lastDailyDate: string | null;
  readonly claimedAchievements: readonly string[];
  readonly claimedRewardedAdRounds: readonly string[];
  readonly migratedLegacy: boolean;
  readonly ledger: readonly CoinTransaction[];
  readonly signature: string;
}

export interface CloudSyncAdapter {
  pushWallet(snapshot: CoinWalletState): Promise<void>;
  pullWallet(): Promise<CoinWalletState | null>;
}

export interface RewardedAdAdapter {
  isAvailable(): boolean;
  showDoubleRewardAd(roundId: string): Promise<boolean>;
}

export interface CoinPackBillingAdapter {
  purchasePack(packId: string): Promise<{ ok: boolean; coins: number; receiptToken?: string }>;
}

function fnv1aHex(input: string, seed: number): string {
  let hash = seed >>> 0;
  for (let i = 0; i < input.length; i++) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 16777619) >>> 0;
  }
  return hash.toString(16).padStart(8, '0');
}

export function signWalletState(state: Omit<CoinWalletState, 'signature'>): string {
  const payload = [
    INTEGRITY_SALT,
    state.balance,
    state.totalEarned,
    state.totalSpent,
    state.dailyStreakDay,
    state.lastDailyDate ?? '',
    state.claimedAchievements.join(','),
    state.claimedRewardedAdRounds.join(','),
    state.migratedLegacy ? '1' : '0',
  ].join('|');
  return fnv1aHex(payload, 2166136261) + fnv1aHex(payload + ':v2', 374761393);
}

function emptyWallet(): CoinWalletState {
  const base: Omit<CoinWalletState, 'signature'> = {
    balance: 0,
    totalEarned: 0,
    totalSpent: 0,
    dailyStreakDay: 0,
    lastDailyDate: null,
    claimedAchievements: [],
    claimedRewardedAdRounds: [],
    migratedLegacy: false,
    ledger: [],
  };
  return { ...base, signature: signWalletState(base) };
}

function daysBetweenIso(fromDate: string, toDate: string): number {
  const a = Date.parse(`${fromDate}T12:00:00Z`);
  const b = Date.parse(`${toDate}T12:00:00Z`);
  if (!Number.isFinite(a) || !Number.isFinite(b)) return 999;
  return Math.round((b - a) / 86_400_000);
}

@Injectable({ providedIn: 'root' })
export class CoinService {
  private readonly platformId = inject(PLATFORM_ID);
  private readonly storage = inject(DeviceStorage);

  readonly wallet = signal<CoinWalletState>(emptyWallet());
  readonly tamperDetected = signal<boolean>(false);
  readonly sandboxActive = signal<boolean>(false);
  readonly balance = computed(() => this.wallet().balance);

  private preSandboxWallet: CoinWalletState | null = null;
  private readonly sandboxHooks = new Set<{ onEnter: () => void; onExit: () => void }>();

  readonly today = signal<string>(tehranDay());
  readonly canClaimDaily = computed(() => {
    const last = this.wallet().lastDailyDate;
    return !last || daysBetweenIso(last, this.today()) > 0;
  });
  readonly nextDailyDay = computed(() => {
    const w = this.wallet();
    const today = this.today();
    if (!w.lastDailyDate) return 1;
    const diff = daysBetweenIso(w.lastDailyDate, today);
    if (diff === 0) return Math.max(1, w.dailyStreakDay);
    if (diff === 1) return (w.dailyStreakDay % ECONOMY_CONFIG.dailyLoginRewards.length) + 1;
    return 1;
  });
  readonly nextDailyAmount = computed(() => {
    const idx = Math.max(0, Math.min(ECONOMY_CONFIG.dailyLoginRewards.length - 1, this.nextDailyDay() - 1));
    return ECONOMY_CONFIG.dailyLoginRewards[idx];
  });

  constructor() {
    this.load();
    if (isPlatformBrowser(this.platformId)) {
      const timer = setInterval(() => {
        const day = tehranDay();
        if (day !== this.today()) this.today.set(day);
      }, 60_000);
      inject(DestroyRef).onDestroy(() => clearInterval(timer));
    }
  }

  registerSandboxParticipant(onEnter: () => void, onExit: () => void): void {
    this.sandboxHooks.add({ onEnter, onExit });
    if (this.sandboxActive()) onEnter();
  }

  enterSandbox(): void {
    if (this.sandboxActive()) return;
    this.preSandboxWallet = this.wallet();
    this.sandboxActive.set(true);
    for (const hook of this.sandboxHooks) hook.onEnter();
  }

  exitSandbox(restore = true): void {
    if (!this.sandboxActive()) return;
    this.sandboxActive.set(false);
    if (restore && this.preSandboxWallet) {
      this.wallet.set(this.preSandboxWallet);
    }
    this.preSandboxWallet = null;
    if (restore) {
      for (const hook of this.sandboxHooks) hook.onExit();
    }
  }

  private load(): void {
    if (!isPlatformBrowser(this.platformId)) return;
    const rawText = this.storage.getItem(WALLET_KEY);
    if (!rawText) return;
    try {
      const raw = JSON.parse(rawText) as Partial<CoinWalletState>;
      if (!raw || typeof raw !== 'object') return;
      const candidate: Omit<CoinWalletState, 'signature'> = {
        balance: Number.isSafeInteger(raw.balance) && (raw.balance ?? 0) >= 0 ? raw.balance! : 0,
        totalEarned: Number.isSafeInteger(raw.totalEarned) && (raw.totalEarned ?? 0) >= 0 ? raw.totalEarned! : 0,
        totalSpent: Number.isSafeInteger(raw.totalSpent) && (raw.totalSpent ?? 0) >= 0 ? raw.totalSpent! : 0,
        dailyStreakDay: Number.isSafeInteger(raw.dailyStreakDay) ? Math.max(0, Math.min(7, raw.dailyStreakDay!)) : 0,
        lastDailyDate: typeof raw.lastDailyDate === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(raw.lastDailyDate) ? raw.lastDailyDate : null,
        claimedAchievements: Array.isArray(raw.claimedAchievements) ? raw.claimedAchievements.filter((x): x is string => typeof x === 'string') : [],
        claimedRewardedAdRounds: Array.isArray(raw.claimedRewardedAdRounds) ? raw.claimedRewardedAdRounds.filter((x): x is string => typeof x === 'string').slice(-50) : [],
        migratedLegacy: Boolean(raw.migratedLegacy),
        ledger: Array.isArray(raw.ledger) ? raw.ledger.slice(-30) : [],
      };
      const expected = signWalletState(candidate);
      if (raw.signature !== expected || candidate.balance > candidate.totalEarned) {
        this.tamperDetected.set(true);
        const safe = emptyWallet();
        this.wallet.set(safe);
        this.persist(safe);
        return;
      }
      this.wallet.set({ ...candidate, signature: expected });
    } catch {
      this.wallet.set(emptyWallet());
    }
  }

  credit(amount: number, reason: string, id = `tx:${Date.now()}:${Math.random().toString(36).slice(2, 7)}`): boolean {
    const clean = Math.floor(amount);
    if (!Number.isFinite(clean) || clean <= 0) return false;
    const prev = this.wallet();
    const nextBase: Omit<CoinWalletState, 'signature'> = {
      ...prev,
      balance: prev.balance + clean,
      totalEarned: prev.totalEarned + clean,
      ledger: [{ id, amount: clean, reason, at: Date.now() }, ...prev.ledger].slice(0, 30),
    };
    const signed: CoinWalletState = { ...nextBase, signature: signWalletState(nextBase) };
    this.wallet.set(signed);
    this.persist(signed);
    return true;
  }

  spend(amount: number, reason: string, id = `sp:${Date.now()}:${Math.random().toString(36).slice(2, 7)}`): boolean {
    const clean = Math.floor(amount);
    const prev = this.wallet();
    if (!Number.isFinite(clean) || clean <= 0 || prev.balance < clean) return false;
    const nextBase: Omit<CoinWalletState, 'signature'> = {
      ...prev,
      balance: prev.balance - clean,
      totalSpent: prev.totalSpent + clean,
      ledger: [{ id, amount: -clean, reason, at: Date.now() }, ...prev.ledger].slice(0, 30),
    };
    const signed: CoinWalletState = { ...nextBase, signature: signWalletState(nextBase) };
    this.wallet.set(signed);
    this.persist(signed);
    return true;
  }

  claimDailyReward(today = tehranDay()): number {
    const prev = this.wallet();
    const diff = prev.lastDailyDate ? daysBetweenIso(prev.lastDailyDate, today) : 999;
    if (prev.lastDailyDate && diff <= 0) return 0;
    const nextDay = diff === 1
      ? (prev.dailyStreakDay % ECONOMY_CONFIG.dailyLoginRewards.length) + 1
      : 1;
    const reward = ECONOMY_CONFIG.dailyLoginRewards[nextDay - 1] ?? 10;
    const nextBase: Omit<CoinWalletState, 'signature'> = {
      ...prev,
      balance: prev.balance + reward,
      totalEarned: prev.totalEarned + reward,
      dailyStreakDay: nextDay,
      lastDailyDate: today,
      ledger: [{ id: `daily:${today}`, amount: reward, reason: `پاداش روز ${nextDay}`, at: Date.now() }, ...prev.ledger].slice(0, 30),
    };
    const signed: CoinWalletState = { ...nextBase, signature: signWalletState(nextBase) };
    this.wallet.set(signed);
    this.persist(signed);
    return reward;
  }

  claimAchievement(achievementId: string): number {
    const reward = ECONOMY_CONFIG.achievementRewards[achievementId] ?? 0;
    if (reward <= 0) return 0;
    const prev = this.wallet();
    if (prev.claimedAchievements.includes(achievementId)) return 0;
    const nextBase: Omit<CoinWalletState, 'signature'> = {
      ...prev,
      balance: prev.balance + reward,
      totalEarned: prev.totalEarned + reward,
      claimedAchievements: [...prev.claimedAchievements, achievementId],
      ledger: [{ id: `ach:${achievementId}`, amount: reward, reason: `دستاورد: ${achievementId}`, at: Date.now() }, ...prev.ledger].slice(0, 30),
    };
    const signed: CoinWalletState = { ...nextBase, signature: signWalletState(nextBase) };
    this.wallet.set(signed);
    this.persist(signed);
    return reward;
  }

  remainingDailyAdDoubles(): number {
    const dayPrefix = `dbl:${this.today()}:`;
    const used = this.wallet().claimedRewardedAdRounds.filter((id) => id.startsWith(dayPrefix)).length;
    return Math.max(0, ECONOMY_CONFIG.dailyRewardedAdDoubleCap - used);
  }

  claimRewardedAdBonus(roundId: string, baseEarnedCoins: number): number {
    const bonus = Math.floor(baseEarnedCoins * (ECONOMY_CONFIG.rewardedAdMultiplier - 1));
    if (!roundId || bonus <= 0) return 0;
    const prev = this.wallet();
    const isStoreAd = roundId.startsWith('store-ad-');
    const storedKey = isStoreAd ? roundId : `dbl:${this.today()}:${roundId}`;
    if (prev.claimedRewardedAdRounds.includes(roundId) || prev.claimedRewardedAdRounds.includes(storedKey)) return 0;
    if (!isStoreAd && this.remainingDailyAdDoubles() <= 0) return 0;
    const nextBase: Omit<CoinWalletState, 'signature'> = {
      ...prev,
      balance: prev.balance + bonus,
      totalEarned: prev.totalEarned + bonus,
      claimedRewardedAdRounds: [...prev.claimedRewardedAdRounds, storedKey].slice(-50),
      ledger: [{ id: `ad:${roundId}`, amount: bonus, reason: 'پاداش ۲ برابر تبلیغ', at: Date.now() }, ...prev.ledger].slice(0, 30),
    };
    const signed: CoinWalletState = { ...nextBase, signature: signWalletState(nextBase) };
    this.wallet.set(signed);
    this.persist(signed);
    return bonus;
  }

  applyLegacyMigration(legacyWinsByBot: Partial<Record<string, number>>, recordedWinsCap?: number): number {
    const prev = this.wallet();
    if (prev.migratedLegacy) return 0;
    let totalLegacyWins = 0;
    const filtered: Partial<Record<string, number>> = {};
    for (const [botId, count] of Object.entries(legacyWinsByBot)) {
      if (typeof count === 'number' && Number.isSafeInteger(count) && count > 0) {
        if (recordedWinsCap !== undefined && totalLegacyWins >= recordedWinsCap) break;
        filtered[botId] = count;
        totalLegacyWins += 1;
      }
    }
    const retroactive = calculateLegacyRetroactiveCoins(filtered);
    const nextBase: Omit<CoinWalletState, 'signature'> = {
      ...prev,
      balance: prev.balance + retroactive,
      totalEarned: prev.totalEarned + retroactive,
      migratedLegacy: true,
      ledger: retroactive > 0
        ? [{ id: 'legacy-migration', amount: retroactive, reason: 'سکهٔ جبرانی ۷۰٪ کاربران قبلی', at: Date.now() }, ...prev.ledger].slice(0, 30)
        : prev.ledger,
    };
    const signed: CoinWalletState = { ...nextBase, signature: signWalletState(nextBase) };
    this.wallet.set(signed);
    this.persist(signed);
    return retroactive;
  }

  qaShiftDailyDateToYesterday(): void {
    const prev = this.wallet();
    if (!prev.lastDailyDate) return;
    const d = new Date(`${prev.lastDailyDate}T12:00:00Z`);
    d.setUTCDate(d.getUTCDate() - 1);
    const yesterday = d.toISOString().slice(0, 10);
    const nextBase: Omit<CoinWalletState, 'signature'> = { ...prev, lastDailyDate: yesterday };
    const signed: CoinWalletState = { ...nextBase, signature: signWalletState(nextBase) };
    this.wallet.set(signed);
    this.persist(signed);
  }

  qaResetWallet(): void {
    const fresh = emptyWallet();
    this.tamperDetected.set(false);
    this.wallet.set(fresh);
    this.persist(fresh);
  }

  private persist(state: CoinWalletState): void {
    if (!isPlatformBrowser(this.platformId) || this.sandboxActive()) return;
    this.storage.setItem(WALLET_KEY, JSON.stringify(state));
  }
}
