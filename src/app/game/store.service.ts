import { isPlatformBrowser } from '@angular/common';
import { Injectable, PLATFORM_ID, computed, inject, signal } from '@angular/core';
import { CartoonAvatar } from './avatar';
import { BOTS, BotId, getBotById } from './bot-personalities';
import { CoinService } from './coin.service';
import { DeviceStorage } from './device-storage';
import { BoardTheme, GameVariant, PieceStyle } from './dooz.types';
import { StarRating } from './economy.config';
import { ItemCatalog, StoreItem } from './item-catalog';
import { PlayerProfile } from './player-profile';
import { PlayerStats } from './player-stats';
import { BotWinRewardResult, RewardCalculator } from './reward-calculator';

const STORE_KEY = 'dooz_store_progress_v2';
const STORE_SALT = 'dooz-store-v2-integrity-58c2';

export interface BotVariantRecord {
  readonly firstWinClaimed: boolean;
  readonly bestStars: 0 | StarRating;
  readonly claimedCoins: number;
}

export interface StoreProgressState {
  readonly ownedIds: readonly string[];
  readonly unlockedAchievements: readonly string[];
  readonly botRecords: Readonly<Record<GameVariant, Readonly<Record<string, BotVariantRecord>>>>;
  readonly threeUnlockedLevel: number; // 1..10 linear progression in 3x3
  readonly signature: string;
}

export type ItemLockStatus = 'equipped' | 'owned' | 'locked_price' | 'locked_bot' | 'locked_milestone';

export interface ItemAccessInfo {
  readonly status: ItemLockStatus;
  readonly canBuy: boolean;
  readonly lockText: string;
}

function fnv1aHex(input: string, seed: number): string {
  let hash = seed >>> 0;
  for (let i = 0; i < input.length; i++) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 16777619) >>> 0;
  }
  return hash.toString(16).padStart(8, '0');
}

function signStoreState(state: Omit<StoreProgressState, 'signature'>): string {
  const payload = JSON.stringify({
    salt: STORE_SALT,
    ownedIds: [...state.ownedIds].sort(),
    unlockedAchievements: [...state.unlockedAchievements].sort(),
    botRecords: state.botRecords,
    threeUnlockedLevel: state.threeUnlockedLevel,
  });
  return fnv1aHex(payload, 2166136261) + fnv1aHex(payload + ':s2', 374761393);
}

function emptyVariantRecords(): Record<string, BotVariantRecord> {
  return {};
}

function initialStoreState(starters: readonly string[]): StoreProgressState {
  const base: Omit<StoreProgressState, 'signature'> = {
    ownedIds: starters,
    unlockedAchievements: [],
    botRecords: {
      THREE: emptyVariantRecords(),
      NINE: emptyVariantRecords(),
      TWELVE: emptyVariantRecords(),
    },
    threeUnlockedLevel: 1,
  };
  return { ...base, signature: signStoreState(base) };
}

@Injectable({ providedIn: 'root' })
export class StoreService {
  private readonly platformId = inject(PLATFORM_ID);
  private readonly storage = inject(DeviceStorage);
  private readonly catalog = inject(ItemCatalog);
  private readonly coins = inject(CoinService);
  private readonly rewards = inject(RewardCalculator);
  private readonly stats = inject(PlayerStats);
  private readonly profile = inject(PlayerProfile);

  private readonly starterIds = this.catalog.items
    .filter((item) => item.tier === 'starter')
    .map((item) => item.id);

  readonly state = signal<StoreProgressState>(initialStoreState(this.starterIds));
  readonly previewItem = signal<StoreItem | null>(null);
  readonly trialModeActive = signal<boolean>(false);

  readonly collectionProgress = computed(() => {
    const owned = new Set(this.state().ownedIds);
    const items = this.catalog.items;
    const unlocked = items.filter((item) => owned.has(item.id)).length;
    return {
      unlocked,
      total: items.length,
      paidUnlocked: items.filter((item) => item.price > 0 && owned.has(item.id)).length,
      paidTotal: items.filter((item) => item.price > 0).length,
    };
  });

  readonly activeAvatar = computed<CartoonAvatar>(() => {
    const preview = this.previewItem();
    if (preview?.category === 'avatar') return preview.assetId as CartoonAvatar;
    return this.profile.avatar().cartoon;
  });

  readonly activePieceStyle = computed<PieceStyle>(() => {
    const preview = this.previewItem();
    if (preview?.category === 'piece') return preview.assetId as PieceStyle;
    return this.stats.pieceStyle();
  });

  readonly activeBoardTheme = computed<BoardTheme>(() => {
    const preview = this.previewItem();
    if (preview?.category === 'board') return preview.assetId as BoardTheme;
    return this.stats.boardTheme();
  });

  constructor() {
    this.load();
  }

  private load(): void {
    if (!isPlatformBrowser(this.platformId)) return;
    const rawText = this.storage.getItem(STORE_KEY);
    if (!rawText) return;
    try {
      const raw = JSON.parse(rawText) as Partial<StoreProgressState>;
      if (!raw || typeof raw !== 'object') return;
      const validIds = new Set(this.catalog.items.map((item) => item.id));
      const owned = new Set(this.starterIds);
      if (Array.isArray(raw.ownedIds)) {
        for (const id of raw.ownedIds) {
          if (typeof id === 'string' && validIds.has(id)) owned.add(id);
        }
      }
      const sanitizeRecords = (src: unknown): Record<string, BotVariantRecord> => {
        const out: Record<string, BotVariantRecord> = {};
        if (!src || typeof src !== 'object') return out;
        for (const bot of BOTS) {
          const rec = (src as Record<string, unknown>)[bot.id] as Partial<BotVariantRecord> | undefined;
          if (rec && typeof rec === 'object') {
            const bestStars = rec.bestStars === 1 || rec.bestStars === 2 || rec.bestStars === 3 ? rec.bestStars : 0;
            const claimedCoins = Number.isSafeInteger(rec.claimedCoins) && (rec.claimedCoins ?? 0) >= 0 ? rec.claimedCoins! : 0;
            out[bot.id] = {
              firstWinClaimed: Boolean(rec.firstWinClaimed),
              bestStars,
              claimedCoins,
            };
          }
        }
        return out;
      };
      const candidate: Omit<StoreProgressState, 'signature'> = {
        ownedIds: [...owned],
        unlockedAchievements: Array.isArray(raw.unlockedAchievements)
          ? raw.unlockedAchievements.filter((x): x is string => typeof x === 'string')
          : [],
        botRecords: {
          THREE: sanitizeRecords(raw.botRecords?.THREE),
          NINE: sanitizeRecords(raw.botRecords?.NINE),
          TWELVE: sanitizeRecords(raw.botRecords?.TWELVE),
        },
        threeUnlockedLevel: Number.isSafeInteger(raw.threeUnlockedLevel)
          ? Math.max(1, Math.min(BOTS.length, raw.threeUnlockedLevel!))
          : 1,
      };
      const expected = signStoreState(candidate);
      if (raw.signature !== expected) {
        const fresh = initialStoreState(this.starterIds);
        this.state.set(fresh);
        this.persist(fresh);
        return;
      }
      this.state.set({ ...candidate, signature: expected });
    } catch {
      this.state.set(initialStoreState(this.starterIds));
    }
  }

  getBotRecord(variant: GameVariant, botId: BotId): BotVariantRecord {
    return this.state().botRecords[variant][botId] ?? {
      firstWinClaimed: false,
      bestStars: 0,
      claimedCoins: 0,
    };
  }

  isBotUnlocked(variant: GameVariant, botId: BotId): boolean {
    if (variant !== 'THREE') return true;
    const bot = getBotById(botId);
    return bot.level <= this.state().threeUnlockedLevel;
  }

  hasWonBot(variant: GameVariant, botId: BotId): boolean {
    return this.getBotRecord(variant, botId).firstWinClaimed;
  }

  recordBotWin(botId: BotId, variant: GameVariant, assistsUsed: number): BotWinRewardResult {
    const prevRecord = this.getBotRecord(variant, botId);
    const result = this.rewards.computeBotWin(
      botId,
      variant,
      assistsUsed,
      prevRecord.claimedCoins,
      prevRecord.bestStars,
    );

    const prevState = this.state();
    const bot = getBotById(botId);
    const nextThreeLevel = variant === 'THREE'
      ? Math.min(BOTS.length, Math.max(prevState.threeUnlockedLevel, bot.level + 1))
      : prevState.threeUnlockedLevel;

    const updatedRecord: BotVariantRecord = {
      firstWinClaimed: true,
      bestStars: Math.max(prevRecord.bestStars, result.stars) as 0 | StarRating,
      claimedCoins: prevRecord.claimedCoins + result.earnedCoins,
    };

    if (result.earnedCoins > 0) {
      this.coins.credit(
        result.earnedCoins,
        result.isFirstWin ? `اولین برد: ${bot.name} (${variant})` : `ارتقای ستاره: ${bot.name}`,
        `botwin:${variant}:${botId}:${Date.now()}`,
      );
    }

    const nextAchievements = new Set(prevState.unlockedAchievements);
    if (assistsUsed === 0) nextAchievements.add('clean_win');
    if (variant === 'TWELVE') nextAchievements.add('twelve_explorer');

    const owned = new Set(prevState.ownedIds);
    for (const item of this.catalog.items) {
      if (item.unlockCondition.type === 'achievement' && nextAchievements.has(item.unlockCondition.achievementId)) {
        owned.add(item.id);
      }
    }

    const nextBase: Omit<StoreProgressState, 'signature'> = {
      ownedIds: [...owned],
      unlockedAchievements: [...nextAchievements],
      botRecords: {
        ...prevState.botRecords,
        [variant]: {
          ...prevState.botRecords[variant],
          [botId]: updatedRecord,
        },
      },
      threeUnlockedLevel: nextThreeLevel,
    };
    const signed: StoreProgressState = { ...nextBase, signature: signStoreState(nextBase) };
    this.state.set(signed);
    this.persist(signed);

    if (assistsUsed === 0) this.coins.claimAchievement('clean_win');
    if (variant === 'TWELVE') this.coins.claimAchievement('twelve_explorer');

    return result;
  }

  grantAchievement(achievementId: string): number {
    const prev = this.state();
    const nextAchievements = new Set(prev.unlockedAchievements);
    nextAchievements.add(achievementId);
    const owned = new Set(prev.ownedIds);
    for (const item of this.catalog.items) {
      if (item.unlockCondition.type === 'achievement' && nextAchievements.has(item.unlockCondition.achievementId)) {
        owned.add(item.id);
      }
    }
    const nextBase: Omit<StoreProgressState, 'signature'> = {
      ...prev,
      ownedIds: [...owned],
      unlockedAchievements: [...nextAchievements],
    };
    const signed: StoreProgressState = { ...nextBase, signature: signStoreState(nextBase) };
    this.state.set(signed);
    this.persist(signed);
    return this.coins.claimAchievement(achievementId);
  }

  isConditionMet(item: StoreItem): boolean {
    const cond = item.unlockCondition;
    if (cond.type === 'free') return true;
    if (cond.type === 'bot') return this.hasWonBot(cond.variant, cond.botId);
    return this.state().unlockedAchievements.includes(cond.achievementId);
  }

  isOwned(itemId: string): boolean {
    return this.state().ownedIds.includes(itemId);
  }

  isEquipped(item: StoreItem): boolean {
    if (item.category === 'avatar') {
      return !this.profile.avatar().gravatarHash && this.profile.avatar().cartoon === item.assetId;
    }
    if (item.category === 'piece') return this.stats.pieceStyle() === item.assetId;
    return this.stats.boardTheme() === item.assetId;
  }

  getItemAccess(item: StoreItem): ItemAccessInfo {
    if (this.isEquipped(item)) {
      return { status: 'equipped', canBuy: false, lockText: 'در حال استفاده' };
    }
    if (this.isOwned(item.id)) {
      return { status: 'owned', canBuy: false, lockText: 'آماده انتخاب' };
    }
    const cond = item.unlockCondition;
    if (cond.type === 'bot' && !this.isConditionMet(item)) {
      const modeLabel = cond.variant === 'TWELVE' ? '۱۲ خانه‌ای' : '۹ خانه‌ای';
      return {
        status: 'locked_bot',
        canBuy: false,
        lockText: `ربات ${cond.botIndex} را در ${modeLabel} شکست بده`,
      };
    }
    if (cond.type === 'achievement' && !this.isConditionMet(item)) {
      return {
        status: 'locked_milestone',
        canBuy: false,
        lockText: cond.label,
      };
    }
    return {
      status: 'locked_price',
      canBuy: this.coins.balance() >= item.price,
      lockText: `${item.price} سکه`,
    };
  }

  buyItem(itemId: string): { ok: boolean; message: string } {
    const item = this.catalog.byId(itemId);
    if (!item) return { ok: false, message: 'آیتم پیدا نشد.' };
    if (this.isOwned(itemId)) return { ok: true, message: 'قبلاً باز شده است.' };
    if (!this.isConditionMet(item)) {
      return { ok: false, message: this.getItemAccess(item).lockText };
    }
    if (!this.coins.spend(item.price, `خرید ${item.name}`, `buy:${item.id}:${Date.now()}`)) {
      return { ok: false, message: 'سکه کافی نیست.' };
    }
    const prev = this.state();
    const nextBase: Omit<StoreProgressState, 'signature'> = {
      ...prev,
      ownedIds: [...prev.ownedIds, item.id],
    };
    const signed: StoreProgressState = { ...nextBase, signature: signStoreState(nextBase) };
    this.state.set(signed);
    this.persist(signed);
    this.equipItem(item.id);
    return { ok: true, message: `${item.name} خریداری و انتخاب شد!` };
  }

  equipItem(itemId: string): boolean {
    const item = this.catalog.byId(itemId);
    if (!item || !this.isOwned(itemId)) return false;
    this.stopPreview();
    if (item.category === 'avatar') {
      this.profile.useCartoon(item.assetId as CartoonAvatar);
    } else if (item.category === 'piece') {
      this.stats.setPieceStyle(item.assetId as PieceStyle);
    } else {
      this.stats.setBoardTheme(item.assetId as BoardTheme);
    }
    return true;
  }

  startPreview(item: StoreItem, withTrialMatch = false): void {
    this.previewItem.set(item);
    this.trialModeActive.set(withTrialMatch);
  }

  stopPreview(): void {
    this.previewItem.set(null);
    this.trialModeActive.set(false);
  }

  private persist(state: StoreProgressState): void {
    if (!isPlatformBrowser(this.platformId)) return;
    this.storage.setItem(STORE_KEY, JSON.stringify(state));
  }
}
