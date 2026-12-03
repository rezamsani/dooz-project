import { isPlatformBrowser } from '@angular/common';
import { Injectable, PLATFORM_ID, computed, inject, signal } from '@angular/core';
import { CartoonAvatar, RETIRED_AVATAR_ITEM_IDS } from './avatar';
import { BOTS, BotId, getBotById } from './bot-personalities';
import { CoinService } from './coin.service';
import { DeviceStorage } from './device-storage';
import { BoardTheme, ENVIRONMENT_THEMES, EnvironmentTheme, GameVariant, PieceStyle } from './dooz.types';
import { StarRating } from './economy.config';
import { ItemCatalog, StoreItem } from './item-catalog';
import { PlayerProfile } from './player-profile';
import { PlayerStats } from './player-stats';
import { BotWinRewardResult, RewardCalculator, getBotModeMaxCoins } from './reward-calculator';
import { TwelveBilling } from './twelve-billing';

const STORE_KEY = 'dooz_store_progress_v2';
const STORE_SALT = 'dooz-store-v2-integrity-58c2';
const QA_PASS_HASH = '941cec2f';

function hashQaPass(raw: string): string {
  const normalized = raw
    .trim()
    .replace(/[\u06F0-\u06F9]/g, (d) => String(d.charCodeAt(0) - 0x06f0))
    .replace(/[\u0660-\u0669]/g, (d) => String(d.charCodeAt(0) - 0x0660))
    .toLowerCase();
  let hash = 0x811c9dc5;
  for (let i = 0; i < normalized.length; i++) {
    hash ^= normalized.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  return (hash >>> 0).toString(16).padStart(8, '0');
}

export interface BotVariantRecord {
  readonly firstWinClaimed: boolean;
  readonly bestStars: 0 | StarRating;
  readonly claimedCoins: number;
}

const NINE_BASE_UNLOCKED_LEVEL = 4;

export interface StoreProgressState {
  readonly ownedIds: readonly string[];
  readonly unlockedAchievements: readonly string[];
  readonly botRecords: Readonly<Record<GameVariant, Readonly<Record<string, BotVariantRecord>>>>;
  readonly threeUnlockedLevel: number; // 1..10 linear progression in 3x3
  readonly nineUnlockedLevel: number; // 4..10 (1..4 open, 5..10 step-by-step) in 9-piece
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

function signLegacyStoreState(state: Omit<StoreProgressState, 'signature' | 'nineUnlockedLevel'>): string {
  const payload = JSON.stringify({
    salt: STORE_SALT,
    ownedIds: [...state.ownedIds].sort(),
    unlockedAchievements: [...state.unlockedAchievements].sort(),
    botRecords: state.botRecords,
    threeUnlockedLevel: state.threeUnlockedLevel,
  });
  return fnv1aHex(payload, 2166136261) + fnv1aHex(payload + ':s2', 374761393);
}

function signStoreState(state: Omit<StoreProgressState, 'signature'>): string {
  const payload = JSON.stringify({
    salt: STORE_SALT,
    ownedIds: [...state.ownedIds].sort(),
    unlockedAchievements: [...state.unlockedAchievements].sort(),
    botRecords: state.botRecords,
    threeUnlockedLevel: state.threeUnlockedLevel,
    nineUnlockedLevel: state.nineUnlockedLevel,
  });
  return fnv1aHex(payload, 2166136261) + fnv1aHex(payload + ':s2', 374761393);
}

function deriveNineLevelFromRecords(records: Readonly<Record<string, BotVariantRecord>>): number {
  let highest = 0;
  for (const bot of BOTS) {
    if (records[bot.id]?.firstWinClaimed) {
      highest = Math.max(highest, bot.level);
    }
  }
  return Math.max(NINE_BASE_UNLOCKED_LEVEL, Math.min(BOTS.length, highest + 1));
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
    nineUnlockedLevel: NINE_BASE_UNLOCKED_LEVEL,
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
  private readonly twelveBilling = inject(TwelveBilling);

  private readonly starterIds = this.catalog.items
    .filter((item) => item.tier === 'starter')
    .map((item) => item.id);

  readonly state = signal<StoreProgressState>(initialStoreState(this.starterIds));
  readonly qaUnlocked = signal<boolean>(false);
  readonly qaPromptOpen = signal<boolean>(false);
  readonly qaSheetOpen = signal<boolean>(false);

  private preSandboxStore: StoreProgressState | null = null;
  private preSandboxProfile: {
    cartoon: CartoonAvatar;
    gravatarHash: string | null;
    customPhoto: string | null;
  } | null = null;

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
    const current = this.profile.avatar().cartoon;
    const item = this.catalog.byAsset('avatar', current);
    return item && this.isOwned(item.id) ? current : 'mint';
  });

  readonly activePieceStyle = computed<PieceStyle>(() => {
    const current = this.stats.pieceStyle();
    const item = this.catalog.byAsset('piece', current);
    return item && this.isOwned(item.id) ? current : 'classic';
  });

  readonly activeBoardTheme = computed<BoardTheme>(() => {
    const current = this.stats.boardTheme();
    const item = this.catalog.byAsset('board', current);
    return item && this.isOwned(item.id) ? current : 'navy';
  });

  constructor() {
    this.load();
    this.sanitizeEquipped();
  }

  /** Resets any tampered or legacy unowned equipped cosmetic back to free starter defaults. */
  sanitizeEquipped(): void {
    const pieceItem = this.catalog.byAsset('piece', this.stats.pieceStyle());
    if (!pieceItem || !this.isOwned(pieceItem.id)) {
      this.stats.setPieceStyle('classic');
    }
    const boardItem = this.catalog.byAsset('board', this.stats.boardTheme());
    if (!boardItem || !this.isOwned(boardItem.id)) {
      this.stats.setBoardTheme('navy');
    }
    const environmentItem = this.catalog.byAsset('environment', this.stats.environment());
    if (environmentItem && !this.isOwned(environmentItem.id)) this.stats.setEnvironment('simple');
    const avatarItem = this.catalog.byAsset('avatar', this.profile.avatar().cartoon);
    if (!avatarItem || !this.isOwned(avatarItem.id)) {
      const custom = this.profile.customPhoto();
      this.profile.useCartoon('mint');
      if (custom) this.profile.useCustomPhoto(custom);
    }
  }

  private load(): void {
    if (!isPlatformBrowser(this.platformId)) return;
    const rawText = this.storage.getItem(STORE_KEY);
    if (!rawText) return;
    try {
      const raw = JSON.parse(rawText) as Partial<StoreProgressState>;
      if (!raw || typeof raw !== 'object') return;
      const validIds = new Set(this.catalog.items.map((item) => item.id));
      const storedOwned = new Set<string>();
      if (Array.isArray(raw.ownedIds)) {
        for (const id of raw.ownedIds) {
          // Retired free avatars are still part of the saved signature.
          if (typeof id === 'string' && (validIds.has(id) || RETIRED_AVATAR_ITEM_IDS.has(id))) {
            storedOwned.add(id);
          }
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
      const baseWithoutNine = {
        ownedIds: [...storedOwned],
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
      const hasNineLevel = Number.isSafeInteger(raw.nineUnlockedLevel);
      const candidate: Omit<StoreProgressState, 'signature'> = {
        ...baseWithoutNine,
        nineUnlockedLevel: hasNineLevel
          ? Math.max(NINE_BASE_UNLOCKED_LEVEL, Math.min(BOTS.length, raw.nineUnlockedLevel!))
          : deriveNineLevelFromRecords(baseWithoutNine.botRecords.NINE),
      };
      const expected = hasNineLevel ? signStoreState(candidate) : signLegacyStoreState(baseWithoutNine);
      if (raw.signature !== expected) {
        const fresh = initialStoreState(this.starterIds);
        this.state.set(fresh);
        this.persist(fresh);
        return;
      }
      // Migrate retired avatars and add new starters only after verifying the saved signature.
      const currentOwned = [...storedOwned].filter((id) => validIds.has(id));
      const mergedOwned = new Set([...currentOwned, ...this.starterIds]);
      const upgraded = !hasNineLevel || currentOwned.length !== storedOwned.size
        || mergedOwned.size !== currentOwned.length;
      const finalBase: Omit<StoreProgressState, 'signature'> = { ...candidate, ownedIds: [...mergedOwned] };
      const finalSigned: StoreProgressState = { ...finalBase, signature: signStoreState(finalBase) };
      this.state.set(finalSigned);
      if (upgraded) this.persist(finalSigned);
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
    const level = getBotById(botId).level;
    if (variant === 'THREE') return level <= this.state().threeUnlockedLevel;
    if (variant === 'NINE') return level <= this.state().nineUnlockedLevel;
    return true;
  }

  hasWonBot(variant: GameVariant, botId: BotId): boolean {
    return this.getBotRecord(variant, botId).firstWinClaimed;
  }

  recordBotWin(botId: BotId, variant: GameVariant, assistsUsed: number): BotWinRewardResult {
    const bot = getBotById(botId);
    const prevRecord = this.getBotRecord(variant, botId);
    if (
      (variant === 'THREE' && !this.isBotUnlocked('THREE', botId)) ||
      (variant === 'NINE' && !this.isBotUnlocked('NINE', botId)) ||
      (variant === 'TWELVE' && !this.twelveBilling.canPlay())
    ) {
      return {
        botId,
        botLevel: bot.level,
        variant,
        assistsUsed,
        stars: 1,
        starRate: 0,
        baseCoins: bot.nineBaseCoins,
        modeMultiplier: 0,
        maxVariantCoins: getBotModeMaxCoins(botId, variant),
        targetCoins: prevRecord.claimedCoins,
        previousClaimedCoins: prevRecord.claimedCoins,
        previousBestStars: prevRecord.bestStars,
        earnedCoins: 0,
        isFirstWin: false,
        isStarUpgrade: false,
        isRepeatSameOrLower: true,
        feedbackMessage:
          variant === 'TWELVE'
            ? 'برای دریافت پاداش ۱۲ تایی، ابتدا این حالت را باز کن.'
            : 'ابتدا حریف‌های قبلی را شکست بده.',
      };
    }

    const result = this.rewards.computeBotWin(
      botId,
      variant,
      assistsUsed,
      prevRecord.claimedCoins,
      prevRecord.bestStars,
    );

    const prevState = this.state();
    const nextThreeLevel = variant === 'THREE'
      ? Math.min(BOTS.length, Math.max(prevState.threeUnlockedLevel, bot.level + 1))
      : prevState.threeUnlockedLevel;
    const nextNineLevel = variant === 'NINE'
      ? Math.min(BOTS.length, Math.max(prevState.nineUnlockedLevel, bot.level + 1))
      : prevState.nineUnlockedLevel;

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
      nineUnlockedLevel: nextNineLevel,
    };
    const signed: StoreProgressState = { ...nextBase, signature: signStoreState(nextBase) };
    this.state.set(signed);
    this.persist(signed);

    if (assistsUsed === 0) this.coins.claimAchievement('clean_win');
    if (variant === 'TWELVE') this.coins.claimAchievement('twelve_explorer');
    this.storage.appendLog?.('bot_win', `${variant}:${bot.id}`, {
      stars: result.stars,
      earnedCoins: result.earnedCoins,
    });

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
      return !this.profile.customPhoto() && !this.profile.avatar().gravatarHash && this.profile.avatar().cartoon === item.assetId;
    }
    if (item.category === 'piece') return this.stats.pieceStyle() === item.assetId;
    if (item.category === 'environment') return this.stats.environment() === item.assetId;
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
        lockText: cond.variant === 'TWELVE'
          ? `نیاز به نسخهٔ ۱۲ تایی · حریف مرحلهٔ ${cond.botIndex} را در ${modeLabel} شکست بده`
          : `حریف مرحلهٔ ${cond.botIndex} را در ${modeLabel} شکست بده`,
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
    this.storage.appendLog?.('store_buy', item.id, { price: item.price });
    return { ok: true, message: `${item.name} خریداری و انتخاب شد!` };
  }

  equipItem(itemId: string): boolean {
    const item = this.catalog.byId(itemId);
    if (!item || !this.isOwned(itemId)) return false;
    if (item.category === 'environment') return this.selectEnvironment(item.assetId as EnvironmentTheme);
    if (item.category === 'avatar') {
      this.profile.useCartoon(item.assetId as CartoonAvatar);
    } else if (item.category === 'piece') {
      this.stats.setPieceStyle(item.assetId as PieceStyle);
    } else {
      this.stats.setBoardTheme(item.assetId as BoardTheme);
    }
    return true;
  }

  selectEnvironment(id: EnvironmentTheme): boolean {
    const environment = ENVIRONMENT_THEMES.find(option => option.id === id);
    if (!environment || (environment.tier && !this.isOwned(`environment:${id}`))) return false;
    this.stats.setEnvironment(id);
    const board = this.catalog.byAsset('board', environment.recommendedBoard);
    if (board && this.isOwned(board.id)) this.stats.setBoardTheme(environment.recommendedBoard);
    return true;
  }

  // ---------- SECRET QA / DEVELOPER TEST TOOLS (in-memory gate only) ----------

  openQaPrompt(): void {
    this.qaPromptOpen.set(true);
  }

  closeQaPrompt(): void {
    this.qaPromptOpen.set(false);
  }

  openQaPanel(): void {
    if (!this.qaUnlocked()) {
      this.qaPromptOpen.set(true);
      return;
    }
    this.qaSheetOpen.set(true);
  }

  closeQaPanel(): void {
    this.qaSheetOpen.set(false);
  }

  unlockQa(code: string): boolean {
    if (hashQaPass(code) !== QA_PASS_HASH) return false;
    if (!this.qaUnlocked()) {
      this.preSandboxStore = this.state();
      this.preSandboxProfile = {
        ...this.profile.avatar(),
        customPhoto: this.profile.customPhoto(),
      };
      this.coins.enterSandbox();
    }
    this.qaUnlocked.set(true);
    this.qaPromptOpen.set(false);
    this.qaSheetOpen.set(true);
    return true;
  }

  lockQa(): void {
    this.qaUnlocked.set(false);
    this.qaPromptOpen.set(false);
    this.qaSheetOpen.set(false);
    this.twelveBilling.setQaOverride(false);
    if (this.preSandboxStore) {
      this.state.set(this.preSandboxStore);
      this.preSandboxStore = null;
    }
    this.coins.exitSandbox(true);
    if (this.preSandboxProfile) {
      const prev = this.preSandboxProfile;
      this.preSandboxProfile = null;
      this.profile.useCartoon(prev.cartoon);
      if (prev.customPhoto) this.profile.useCustomPhoto(prev.customPhoto);
    }
    this.sanitizeEquipped();
  }

  qaUnlockAllForTest(): void {
    if (!this.qaUnlocked()) return;
    this.twelveBilling.setQaOverride(true);
    this.qaGrantCoins(5000);
    this.qaBeatAllBots('THREE');
    this.qaBeatAllBots('NINE');
    this.qaBeatAllBots('TWELVE');
    this.qaUnlockAllItems();
  }

  qaGrantCoins(amount: number): void {
    if (!this.qaUnlocked() || amount <= 0) return;
    this.coins.credit(amount, 'تست توسعه‌دهنده (+سکه)', `qa:coins:${Date.now()}`);
  }

  qaUnlockAllThreeBots(): void {
    if (!this.qaUnlocked()) return;
    const prev = this.state();
    const nextBase: Omit<StoreProgressState, 'signature'> = {
      ...prev,
      threeUnlockedLevel: BOTS.length,
    };
    const signed: StoreProgressState = { ...nextBase, signature: signStoreState(nextBase) };
    this.state.set(signed);
    this.persist(signed);
  }

  qaBeatAllBots(variant: GameVariant): void {
    if (!this.qaUnlocked()) return;
    const prev = this.state();
    const nextRecords: Record<string, BotVariantRecord> = { ...prev.botRecords[variant] };
    for (const bot of BOTS) {
      nextRecords[bot.id] = {
        firstWinClaimed: true,
        bestStars: 3,
        claimedCoins: getBotModeMaxCoins(bot.id, variant),
      };
    }
    const nextBase: Omit<StoreProgressState, 'signature'> = {
      ...prev,
      botRecords: {
        ...prev.botRecords,
        [variant]: nextRecords,
      },
      threeUnlockedLevel: variant === 'THREE' ? BOTS.length : prev.threeUnlockedLevel,
      nineUnlockedLevel: variant === 'NINE' ? BOTS.length : prev.nineUnlockedLevel,
    };
    const signed: StoreProgressState = { ...nextBase, signature: signStoreState(nextBase) };
    this.state.set(signed);
    this.persist(signed);
  }

  qaUnlockAllItems(): void {
    if (!this.qaUnlocked()) return;
    const prev = this.state();
    const nextBase: Omit<StoreProgressState, 'signature'> = {
      ...prev,
      ownedIds: this.catalog.items.map((item) => item.id),
      unlockedAchievements: ['clean_win', 'daily_3', 'daily_7', 'streak_5', 'twelve_explorer'],
    };
    const signed: StoreProgressState = { ...nextBase, signature: signStoreState(nextBase) };
    this.state.set(signed);
    this.persist(signed);
  }

  qaToggleTwelve(enabled: boolean): void {
    if (!this.qaUnlocked()) return;
    this.twelveBilling.setQaOverride(enabled);
  }

  qaAdvanceDaily(): void {
    if (!this.qaUnlocked()) return;
    this.coins.qaShiftDailyDateToYesterday();
  }

  resetProgressForUser(): void {
    this.coins.qaResetWallet();
    const fresh = initialStoreState(this.starterIds);
    this.state.set(fresh);
    this.persist(fresh);
    this.sanitizeEquipped();
  }

  qaResetAll(): void {
    this.twelveBilling.setQaOverride(false);
    this.qaUnlocked.set(false);
    this.qaPromptOpen.set(false);
    this.qaSheetOpen.set(false);
    this.preSandboxStore = null;
    this.preSandboxProfile = null;
    this.coins.exitSandbox(false);
    this.coins.qaResetWallet();
    const fresh = initialStoreState(this.starterIds);
    this.state.set(fresh);
    this.persist(fresh);
    this.sanitizeEquipped();
  }

  private persist(state: StoreProgressState): void {
    if (!isPlatformBrowser(this.platformId) || this.qaUnlocked()) return;
    this.storage.setItem(STORE_KEY, JSON.stringify(state));
  }
}
