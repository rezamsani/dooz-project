import { TestBed } from '@angular/core/testing';
import { BOTS } from './bot-personalities';
import { CoinService } from './coin.service';
import {
  DeviceStorage,
  FILE_PATH_BY_GROUP,
  FILE_STORAGE,
  FileStoragePlugin,
  USE_FILE_BACKEND,
} from './device-storage';
import { ECONOMY_CONFIG } from './economy.config';
import { ItemCatalog } from './item-catalog';
import { PlayerProfile } from './player-profile';
import { PlayerStats } from './player-stats';
import { ProfilePanel } from './profile-panel';
import { TwelveBilling } from './twelve-billing';
import {
  calculateBotWinReward,
  calculateTotalPoolByMode,
  getStarsForAssists,
  RewardCalculator,
} from './reward-calculator';
import { StoreService } from './store.service';

describe('Game Economy, Stars, Store & Conditional Locks', () => {
  let mem: Map<string, string>;

  beforeEach(() => {
    mem = new Map();
    TestBed.configureTestingModule({
      providers: [
        {
          provide: DeviceStorage,
          useValue: {
            canReadStats: () => true,
            getItem: (k: string) => mem.get(k) ?? null,
            setItem: (k: string, v: string) => mem.set(k, v),
            removeItem: (k: string) => mem.delete(k),
          },
        },
      ],
    });
  });

  it('restores more than thirty newest-first entries with their stage details', () => {
    const coins = TestBed.inject(CoinService);
    const store = TestBed.inject(StoreService);
    store.recordBotWin('baran', 'NINE', 2);
    for (let index = 0; index < 31; index++) {
      coins.credit(1, 'پاداش', `fixture:${index}`);
    }

    const storage = TestBed.inject(DeviceStorage);
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({ providers: [{ provide: DeviceStorage, useValue: storage }] });
    const restored = TestBed.inject(CoinService);

    expect(restored.balance()).toBe(45);
    expect(restored.wallet().ledger).toHaveLength(32);
    expect(restored.wallet().ledger.at(0)?.id).toBe('fixture:30');
    expect(restored.wallet().ledger.at(-1)?.source).toEqual({ type: 'stage', botId: 'baran', level: 1, variant: 'NINE', stars: 2 });
  });

  it('computes 3/2/1 stars from assists and never returns 0 coins on a win', () => {
    expect(getStarsForAssists(0)).toBe(3);
    expect(getStarsForAssists(1)).toBe(2);
    expect(getStarsForAssists(2)).toBe(2);
    expect(getStarsForAssists(3)).toBe(1);
    expect(getStarsForAssists(99)).toBe(1);

    const threeStar = calculateBotWinReward('baran', 'NINE', 0);
    expect(threeStar.stars).toBe(3);
    expect(threeStar.earnedCoins).toBe(20);

    const twoStar = calculateBotWinReward('baran', 'NINE', 2);
    expect(twoStar.stars).toBe(2);
    expect(twoStar.earnedCoins).toBe(14); // 20 * 0.7

    const oneStar = calculateBotWinReward('baran', 'NINE', 5);
    expect(oneStar.stars).toBe(1);
    expect(oneStar.earnedCoins).toBe(8); // 20 * 0.4
  });

  it('applies mode multipliers (0.3 / 1.0 / 1.5) across all 10 bots and caps repeat/star upgrades', () => {
    expect(BOTS).toHaveLength(10);
    const pools = calculateTotalPoolByMode();
    expect(pools.NINE).toBe(915);
    expect(pools.THREE).toBe(276);
    expect(pools.TWELVE).toBe(1374);

    const calc = TestBed.inject(RewardCalculator);
    // Win bot 10 in 12-piece with 1 assist (2 stars): 200 * 1.5 * 0.7 = 210
    const first = calc.computeBotWin('simorgh', 'TWELVE', 1, 0, 0);
    expect(first.earnedCoins).toBe(210);
    expect(first.isFirstWin).toBe(true);

    // Repeat win with same or lower stars -> 0 coins + message
    const repeat = calc.computeBotWin('simorgh', 'TWELVE', 2, 210, 2);
    expect(repeat.earnedCoins).toBe(0);
    expect(repeat.isRepeatSameOrLower).toBe(true);
    expect(repeat.feedbackMessage).toBe('این حریف را قبلاً شکست داده‌ای');

    // Repeat win with 0 assists (3 stars): max 300 -> delta = 90 coins
    const upgraded = calc.computeBotWin('simorgh', 'TWELVE', 0, 210, 2);
    expect(upgraded.earnedCoins).toBe(90);
    expect(upgraded.isStarUpgrade).toBe(true);
  });

  it('enforces catalog counts, the coin cost, and no legacy items in paid tiers', () => {
    const catalog = TestBed.inject(ItemCatalog);
    expect(catalog.totalPaidCost()).toBe(2890);

    const pieces = catalog.byCategory('piece');
    const boards = catalog.byCategory('board');
    const avatars = catalog.byCategory('avatar');
    expect(pieces.filter((i) => !i.isLegacyStarter).length).toBeGreaterThanOrEqual(14);
    expect(boards.filter((i) => !i.isLegacyStarter).length).toBeGreaterThanOrEqual(14);
    expect(avatars).toHaveLength(16);
    expect(avatars.filter((i) => i.tier === 'starter')).toHaveLength(9);

    const paidOrSpecialLegacy = catalog.items.filter(
      (i) => i.isLegacyStarter && i.tier !== 'starter',
    );
    expect(paidOrSpecialLegacy).toHaveLength(0);
  });

  it('requires coins for a new environment and equips a purchase without charging twice', () => {
    const store = TestBed.inject(StoreService);
    const stats = TestBed.inject(PlayerStats);
    const coins = TestBed.inject(CoinService);
    expect(store.selectEnvironment('carpet')).toBe(true);
    expect(store.selectEnvironment('saffron_kilim')).toBe(false);
    expect(store.buyItem('environment:saffron_kilim').ok).toBe(false);
    expect(stats.environment()).toBe('carpet');

    coins.credit(150, 'environment-test');
    expect(store.buyItem('environment:saffron_kilim').ok).toBe(true);
    expect(stats.environment()).toBe('saffron_kilim');
    expect(mem.get('dooz_environment_theme_v1')).toBe('saffron_kilim');
    expect(coins.balance()).toBe(20);
    expect(store.buyItem('environment:saffron_kilim').ok).toBe(true);
    expect(coins.balance()).toBe(20);
  });

  it('replaces retired free avatars without resetting signed purchases or bot progress', () => {
    mem.set('dooz_profile_v1', JSON.stringify({
      name: 'Player',
      avatar: { cartoon: 'pack_fb_ronaldo', gravatarHash: null },
    }));
    mem.set('dooz_store_progress_v2', JSON.stringify({
      ownedIds: ['avatar:pack_fb_ronaldo', 'avatar:svg_sketch'],
      unlockedAchievements: [],
      botRecords: {
        THREE: { baran: { firstWinClaimed: true, bestStars: 2, claimedCoins: 4 } },
        NINE: {},
        TWELVE: {},
      },
      threeUnlockedLevel: 2,
      nineUnlockedLevel: 4,
      signature: 'e7cdc73f74ae42e6',
    }));

    const store = TestBed.inject(StoreService);
    expect(store.activeAvatar()).toBe('rose');
    expect(store.isOwned('avatar:rose')).toBe(true);
    expect(store.isOwned('avatar:svg_sketch')).toBe(true);
    expect(store.isBotUnlocked('THREE', 'simin')).toBe(true);
    expect(JSON.parse(mem.get('dooz_store_progress_v2')!).ownedIds).not.toContain('avatar:pack_fb_ronaldo');
  });

  it('unlocks 3x3 bots linearly, enforces dual-condition special locks, and buys items securely', () => {
    const store = TestBed.inject(StoreService);
    const coins = TestBed.inject(CoinService);
    const catalog = TestBed.inject(ItemCatalog);

    // Linear progression in 3x3
    expect(store.isBotUnlocked('THREE', 'baran')).toBe(true);
    expect(store.isBotUnlocked('THREE', 'simin')).toBe(false);
    store.recordBotWin('baran', 'THREE', 0);
    expect(store.isBotUnlocked('THREE', 'simin')).toBe(true);
    expect(coins.balance()).toBe(6 + ECONOMY_CONFIG.achievementRewards['clean_win']); // 6 + 15 = 21

    // Special item locked by bot condition even with enough coins
    const specialPiece = catalog.byId('piece:ice_flame')!;
    coins.credit(500, 'test-grant');
    expect(store.getItemAccess(specialPiece).status).toBe('locked_bot');
    expect(store.buyItem(specialPiece.id).ok).toBe(false);

    // Beating bot 2 in 3x3 must NOT unlock 9-piece special item
    store.recordBotWin('simin', 'THREE', 0);
    expect(store.getItemAccess(specialPiece).status).toBe('locked_bot');

    // Beating bot 2 in 9-piece unlocks buying the item at the configured price.
    store.recordBotWin('simin', 'NINE', 0);
    expect(store.getItemAccess(specialPiece).status).toBe('locked_price');
    const beforeSpend = coins.balance();
    const bought = store.buyItem(specialPiece.id);
    expect(bought.ok).toBe(true);
    expect(coins.balance()).toBe(beforeSpend - ECONOMY_CONFIG.specialTierPrices[0]);
    expect(store.isEquipped(specialPiece)).toBe(true);
  });

  it('detects manual wallet tampering and claims daily + ad rewards at most once', () => {
    const coins = TestBed.inject(CoinService);
    const d1 = coins.claimDailyReward('2026-11-29');
    expect(d1).toBe(10);
    expect(coins.claimDailyReward('2026-11-29')).toBe(0);
    expect(coins.claimDailyReward('2026-11-30')).toBe(15);

    expect(coins.claimRewardedAdBonus('r1', 20)).toBe(20);
    expect(coins.claimRewardedAdBonus('r1', 20)).toBe(0);
    expect(coins.rewardedCoins()).toBe(45);

    // Tamper stored balance directly
    const raw = JSON.parse(mem.get('dooz_coin_wallet_v2')!);
    raw.balance = 999999;
    mem.set('dooz_coin_wallet_v2', JSON.stringify(raw));
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({
      providers: [
        {
          provide: DeviceStorage,
          useValue: {
            canReadStats: () => true,
            getItem: (k: string) => mem.get(k) ?? null,
            setItem: (k: string, v: string) => mem.set(k, v),
            removeItem: (k: string) => mem.delete(k),
          },
        },
      ],
    });
    const reloaded = TestBed.inject(CoinService);
    expect(reloaded.tamperDetected()).toBe(true);
    expect(reloaded.balance()).toBe(0);
  });

  it('blocks bypass paths across environment presets, file tampering, locked cosmetics, and locked bots', async () => {
    const tamperedFiles = new Map<string, string>([
      [
        FILE_PATH_BY_GROUP.settings,
        JSON.stringify({
          version: 1,
          entries: {
            dooz_piece_style_v1: 'imperial_gold',
            dooz_board_theme_v1: 'imperial_palace',
          },
        }),
      ],
      [
        FILE_PATH_BY_GROUP.profile,
        JSON.stringify({
          version: 1,
          entries: {
            dooz_profile_v1: JSON.stringify({
              name: 'test',
              avatar: { cartoon: 'svg_falcon', gravatarHash: null },
            }),
          },
        }),
      ],
    ]);
    const mockFs: FileStoragePlugin = {
      readFile: async ({ path }) => {
        const value = tamperedFiles.get(path);
        if (value === undefined) throw Error('File does not exist.');
        return { data: value };
      },
      writeFile: async ({ path, data }) => {
        tamperedFiles.set(path, typeof data === 'string' ? data : await data.text());
        return { uri: `file:///data/${path}` };
      },
    };

    TestBed.resetTestingModule();
    TestBed.configureTestingModule({
      providers: [
        { provide: USE_FILE_BACKEND, useValue: true },
        { provide: FILE_STORAGE, useValue: mockFs },
      ],
    });
    await TestBed.inject(DeviceStorage).load();
    const store = TestBed.inject(StoreService);
    const stats = TestBed.inject(PlayerStats);
    const profile = TestBed.inject(PlayerProfile);
    const catalog = TestBed.inject(ItemCatalog);

    // Tampered storage sanitized back to free starters
    expect(stats.pieceStyle()).toBe('classic');
    expect(stats.boardTheme()).toBe('navy');
    expect(profile.avatar().cartoon).toBe('mint');
    expect(store.activeAvatar()).toBe('mint');

    // Environment preset must not bypass locked boards
    stats.setEnvironment('carpet');
    expect(stats.boardTheme()).toBe('navy');
    expect(store.activeBoardTheme()).toBe('navy');

    expect(store.equipItem('piece:imperial_gold')).toBe(false);
    expect(store.activePieceStyle()).toBe('classic');

    const profileFixture = TestBed.createComponent(ProfilePanel);
    profileFixture.detectChanges();
    const root: HTMLElement = profileFixture.nativeElement;
    expect(root.querySelector('.avatar-grid [data-item-id="avatar:mint"]')).not.toBeNull();
    expect(root.querySelector('.avatar-grid .avatar-tile.locked')).not.toBeNull();

    // Locked 3x3 bot & locked TWELVE mode must grant 0 coins
    const lockedThree = store.recordBotWin('simorgh', 'THREE', 0);
    expect(lockedThree.earnedCoins).toBe(0);
    const lockedNine = store.recordBotWin('simorgh', 'NINE', 0);
    expect(lockedNine.earnedCoins).toBe(0);
    const lockedTwelve = store.recordBotWin('baran', 'TWELVE', 0);
    expect(lockedTwelve.earnedCoins).toBe(0);
  });

  it('unlocks bots 1..4 by default in 9-piece, progresses 5..10 linearly, and migrates legacy progress safely', () => {
    const store = TestBed.inject(StoreService);
    const coins = TestBed.inject(CoinService);

    // Bots 1..4 open initially in NINE, bots 5..10 locked
    expect(store.isBotUnlocked('NINE', 'baran')).toBe(true);
    expect(store.isBotUnlocked('NINE', 'azar')).toBe(true);
    expect(store.isBotUnlocked('NINE', 'zal')).toBe(false);
    expect(store.isBotUnlocked('NINE', 'simorgh')).toBe(false);

    // Beating bot 4 unlocks bot 5 (and beating bot 5 unlocks bot 6)
    const win4 = store.recordBotWin('azar', 'NINE', 0);
    expect(win4.earnedCoins).toBeGreaterThan(0);
    expect(store.isBotUnlocked('NINE', 'zal')).toBe(true);
    expect(store.isBotUnlocked('NINE', 'tahmineh')).toBe(false);

    const win5 = store.recordBotWin('zal', 'NINE', 0);
    expect(win5.earnedCoins).toBeGreaterThan(0);
    expect(store.isBotUnlocked('NINE', 'tahmineh')).toBe(true);

    const savedRaw = JSON.parse(mem.get('dooz_store_progress_v2')!);
    expect(savedRaw.nineUnlockedLevel).toBe(6);
    expect(coins.balance()).toBeGreaterThan(0);

    // Reload preserves nineUnlockedLevel = 6 cleanly
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({
      providers: [
        {
          provide: DeviceStorage,
          useValue: {
            canReadStats: () => true,
            getItem: (k: string) => mem.get(k) ?? null,
            setItem: (k: string, v: string) => mem.set(k, v),
            removeItem: (k: string) => mem.delete(k),
          },
        },
      ],
    });
    const reloaded = TestBed.inject(StoreService);
    expect(reloaded.isBotUnlocked('NINE', 'tahmineh')).toBe(true);
    expect(reloaded.isBotUnlocked('NINE', 'farhad')).toBe(false);
  });

  it('supports secret QA mode with PIN verification and clean reset', () => {
    const store = TestBed.inject(StoreService);
    const coins = TestBed.inject(CoinService);
    const billing = TestBed.inject(TwelveBilling);

    expect(store.qaUnlocked()).toBe(false);
    store.openQaPrompt();
    expect(store.qaPromptOpen()).toBe(true);
    expect(store.unlockQa('wrong-code')).toBe(false);
    expect(store.qaUnlocked()).toBe(false);

    expect(store.unlockQa('dooz۷۷')).toBe(true);
    expect(store.qaUnlocked()).toBe(true);
    expect(store.qaPromptOpen()).toBe(false);
    expect(store.qaSheetOpen()).toBe(true);

    expect(coins.balance()).toBeGreaterThanOrEqual(5000);
    expect(billing.canPlay()).toBe(true);
    expect(store.hasWonBot('NINE', 'simorgh')).toBe(true);
    expect(store.hasWonBot('TWELVE', 'simorgh')).toBe(true);
    expect(store.isOwned('board:imperial_palace')).toBe(true);
    expect(TestBed.inject(ItemCatalog).items.every(item => store.isOwned(item.id))).toBe(true);

    store.qaAdvanceDaily();
    expect(coins.canClaimDaily()).toBe(true);

    store.qaResetAll();
    expect(store.qaUnlocked()).toBe(false);
    expect(store.qaSheetOpen()).toBe(false);
    expect(billing.canPlay()).toBe(false);
    expect(coins.balance()).toBe(0);
    expect(store.isOwned('board:imperial_palace')).toBe(false);
  });

  it('isolates QA test coins, unlocks, and stats from real persisted user progress on exit or reload', () => {
    const store = TestBed.inject(StoreService);
    const coins = TestBed.inject(CoinService);
    const stats = TestBed.inject(PlayerStats);
    const billing = TestBed.inject(TwelveBilling);

    // Real user progress before QA mode
    coins.credit(45, 'real-play');
    stats.recordMatchOutcome('WIN', 'real-match-1');
    stats.setCustomColor('X', '#123456');
    stats.setCustomColor('BOARD', '#abcdef');
    const profile = TestBed.inject(PlayerProfile);
    profile.useGravatar('player@example.com');
    const realAvatar = profile.avatar();
    expect(coins.balance()).toBe(45);
    expect(stats.stats().wins).toBe(1);

    // Enter QA mode and grant massive test state + equip test cosmetic + record test win
    expect(store.unlockQa('dooz77')).toBe(true);
    expect(coins.balance()).toBeGreaterThanOrEqual(5045);
    expect(billing.canPlay()).toBe(true);
    expect(store.isOwned('board:imperial_palace')).toBe(true);
    store.equipItem('board:imperial_palace');
    expect(stats.boardTheme()).toBe('imperial_palace');
    expect(stats.customBoardColor()).toBeNull();
    expect(store.equipItem('piece:imperial_gold')).toBe(true);
    expect(store.activePieceStyle()).toBe('imperial_gold');
    expect(stats.customXColor()).toBeNull();
    expect(store.equipItem('avatar:svg_falcon')).toBe(true);
    stats.recordMatchOutcome('WIN', 'qa-test-match');
    expect(stats.stats().wins).toBe(2);

    // Exiting QA mode restores exact pre-QA balance, cosmetics, unlocks, and stats
    store.lockQa();
    expect(store.qaUnlocked()).toBe(false);
    expect(billing.canPlay()).toBe(false);
    expect(coins.balance()).toBe(45);
    expect(store.isOwned('board:imperial_palace')).toBe(false);
    expect(stats.boardTheme()).toBe('navy');
    expect(store.activePieceStyle()).toBe('classic');
    expect(stats.customXColor()).toBe('#123456');
    expect(stats.customBoardColor()).toBe('#ABCDEF');
    expect(profile.avatar()).toEqual(realAvatar);
    expect(stats.stats().wins).toBe(1);

    // Reloading from storage (simulating abrupt close during QA mode) still keeps ONLY real state
    store.unlockQa('dooz77');
    store.qaResetAll();
    expect(coins.balance()).toBe(45);
    store.unlockQa('dooz77');
    store.equipItem('piece:imperial_gold');
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({
      providers: [
        {
          provide: DeviceStorage,
          useValue: {
            canReadStats: () => true,
            getItem: (k: string) => mem.get(k) ?? null,
            setItem: (k: string, v: string) => mem.set(k, v),
            removeItem: (k: string) => mem.delete(k),
          },
        },
      ],
    });
    const reloadedCoins = TestBed.inject(CoinService);
    const reloadedStore = TestBed.inject(StoreService);
    const reloadedStats = TestBed.inject(PlayerStats);
    expect(reloadedCoins.balance()).toBe(45);
    expect(reloadedStore.isOwned('board:imperial_palace')).toBe(false);
    expect(reloadedStats.stats().wins).toBe(1);
  });
});
