import { GameVariant } from './dooz.types';

export type StarRating = 1 | 2 | 3;
export type ItemTier = 'starter' | 'common' | 'rare' | 'special' | 'milestone';
export type ItemCategory = 'avatar' | 'piece' | 'board' | 'environment';

export interface EconomyConfigShape {
  readonly version: number;
  readonly ninePieceBaseCoins: readonly number[];
  readonly modeMultipliers: Readonly<Record<GameVariant, number>>;
  readonly starRates: Readonly<Record<StarRating, number>>;
  readonly tierPrices: Readonly<Record<ItemTier, number>>;
  readonly specialTierPrices: readonly number[];
  readonly dailyRewardedAdDoubleCap: number;
  readonly specialUnlockBotIndices: readonly number[]; // 1-based bot numbers (2, 4, 6, 8, 10)
  readonly dailyLoginRewards: readonly number[];
  readonly achievementRewards: Readonly<Record<string, number>>;
  readonly legacyMigrationRate: number;
  readonly rewardedAdMultiplier: number;
  readonly coinPacks: readonly {
    id: string;
    sku: string;
    label: string;
    coins: number;
    priceToman: number;
    badge?: string;
  }[];
}

export const ECONOMY_CONFIG: EconomyConfigShape = {
  version: 2,
  // Bots 1..10 base first-win rewards in 9-piece mode (sum = 915)
  ninePieceBaseCoins: [20, 30, 40, 55, 70, 90, 110, 135, 165, 200],
  modeMultipliers: {
    THREE: 0.3,
    NINE: 1.0,
    TWELVE: 1.5,
  },
  starRates: {
    3: 1.0, // 0 assists (undo + hint)
    2: 0.7, // 1..2 assists
    1: 0.4, // 3+ assists (minimum 40%, never 0)
  },
  tierPrices: {
    starter: 0,
    common: 30,
    rare: 70,
    special: 130,
    milestone: 0,
  },
  specialTierPrices: [120, 150, 190, 240, 300],
  dailyRewardedAdDoubleCap: 3,
  specialUnlockBotIndices: [2, 4, 6, 8, 10],
  dailyLoginRewards: [10, 15, 20, 25, 35, 45, 70],
  achievementRewards: {
    clean_win: 15,
    streak_5: 35,
    daily_3: 20,
    daily_7: 50,
    twelve_explorer: 25,
    disciplined_play: 25,
  },
  legacyMigrationRate: 0.7,
  rewardedAdMultiplier: 2,
  coinPacks: [
    { id: 'pack_starter', sku: 'dooz_coins_starter', label: 'بستهٔ شروع', coins: 120, priceToman: 29000, badge: 'پیشنهاد اول' },
    { id: 'pack_small', sku: 'dooz_coins_small', label: 'بستهٔ کوچک', coins: 250, priceToman: 59000 },
    { id: 'pack_medium', sku: 'dooz_coins_medium', label: 'بستهٔ متوسط', coins: 600, priceToman: 119000, badge: 'محبوب' },
    { id: 'pack_large', sku: 'dooz_coins_large', label: 'بستهٔ بزرگ', coins: 1400, priceToman: 239000, badge: 'به‌صرفه‌ترین' },
  ],
} as const;
