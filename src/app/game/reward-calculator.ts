import { Injectable } from '@angular/core';
import { BOTS, BotId, getBotById } from './bot-personalities';
import { ECONOMY_CONFIG, StarRating } from './economy.config';
import { GameVariant } from './dooz.types';

export interface BotWinRewardResult {
  readonly botId: BotId;
  readonly botLevel: number;
  readonly variant: GameVariant;
  readonly assistsUsed: number;
  readonly stars: StarRating;
  readonly starRate: number;
  readonly baseCoins: number;
  readonly modeMultiplier: number;
  readonly maxVariantCoins: number;
  readonly targetCoins: number;
  readonly previousClaimedCoins: number;
  readonly previousBestStars: 0 | StarRating;
  readonly earnedCoins: number;
  readonly isFirstWin: boolean;
  readonly isStarUpgrade: boolean;
  readonly isRepeatSameOrLower: boolean;
  readonly feedbackMessage: string;
}

export function getStarsForAssists(assists: number): StarRating {
  if (!Number.isFinite(assists) || assists <= 0) return 3;
  if (assists <= 2) return 2;
  return 1;
}

export function getStarRate(stars: StarRating): number {
  return ECONOMY_CONFIG.starRates[stars];
}

export function getBotModeMaxCoins(botId: BotId, variant: GameVariant): number {
  const bot = getBotById(botId);
  const mult = ECONOMY_CONFIG.modeMultipliers[variant];
  return Math.round(bot.nineBaseCoins * mult);
}

export function calculateBotWinReward(
  botId: BotId,
  variant: GameVariant,
  assistsUsed: number,
  previousClaimedCoins = 0,
  previousBestStars: 0 | StarRating = 0,
): BotWinRewardResult {
  const bot = getBotById(botId);
  const safeAssists = Math.max(0, Math.floor(assistsUsed));
  const stars = getStarsForAssists(safeAssists);
  const starRate = getStarRate(stars);
  const modeMultiplier = ECONOMY_CONFIG.modeMultipliers[variant];
  const baseCoins = bot.nineBaseCoins;
  const maxVariantCoins = Math.round(baseCoins * modeMultiplier);
  const targetCoins = Math.min(maxVariantCoins, Math.max(1, Math.round(baseCoins * modeMultiplier * starRate)));

  const prevCoins = Math.max(0, Math.min(maxVariantCoins, Math.floor(previousClaimedCoins)));
  const isFirstWin = previousBestStars === 0 && prevCoins === 0;
  const isStarUpgrade = !isFirstWin && stars > previousBestStars && targetCoins > prevCoins;
  const earnedCoins = isFirstWin
    ? targetCoins
    : isStarUpgrade
      ? Math.max(0, Math.min(maxVariantCoins, targetCoins) - prevCoins)
      : 0;
  const isRepeatSameOrLower = !isFirstWin && !isStarUpgrade;

  const feedbackMessage = isFirstWin
    ? 'اولین برد ثبت شد!'
    : isStarUpgrade
      ? 'رکورد ستاره ارتقا یافت؛ اختلاف سکه اضافه شد!'
      : 'این حریف را قبلاً شکست داده‌ای';

  return {
    botId,
    botLevel: bot.level,
    variant,
    assistsUsed: safeAssists,
    stars,
    starRate,
    baseCoins,
    modeMultiplier,
    maxVariantCoins,
    targetCoins,
    previousClaimedCoins: prevCoins,
    previousBestStars,
    earnedCoins,
    isFirstWin,
    isStarUpgrade,
    isRepeatSameOrLower,
    feedbackMessage,
  };
}

export function calculateTotalPoolByMode(): Record<GameVariant, number> {
  const sum = (variant: GameVariant) =>
    BOTS.reduce((total, bot) => total + getBotModeMaxCoins(bot.id, variant), 0);
  return {
    THREE: sum('THREE'),
    NINE: sum('NINE'),
    TWELVE: sum('TWELVE'),
  };
}

export function calculateLegacyRetroactiveCoins(
  legacyWinsByBot: Partial<Record<string, number>>,
): number {
  let total = 0;
  for (const bot of BOTS) {
    const wins = legacyWinsByBot[bot.id] ?? 0;
    if (wins > 0) {
      total += Math.round(bot.nineBaseCoins * ECONOMY_CONFIG.legacyMigrationRate);
    }
  }
  return total;
}

@Injectable({ providedIn: 'root' })
export class RewardCalculator {
  starsForAssists(assists: number): StarRating {
    return getStarsForAssists(assists);
  }

  starRate(stars: StarRating): number {
    return getStarRate(stars);
  }

  modeMaxCoins(botId: BotId, variant: GameVariant): number {
    return getBotModeMaxCoins(botId, variant);
  }

  computeBotWin(
    botId: BotId,
    variant: GameVariant,
    assistsUsed: number,
    previousClaimedCoins = 0,
    previousBestStars: 0 | StarRating = 0,
  ): BotWinRewardResult {
    return calculateBotWinReward(
      botId,
      variant,
      assistsUsed,
      previousClaimedCoins,
      previousBestStars,
    );
  }

  totalPoolByMode(): Record<GameVariant, number> {
    return calculateTotalPoolByMode();
  }

  legacyRetroactiveCoins(legacyWinsByBot: Partial<Record<string, number>>): number {
    return calculateLegacyRetroactiveCoins(legacyWinsByBot);
  }
}
