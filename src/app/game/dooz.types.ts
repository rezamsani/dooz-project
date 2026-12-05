import type { DoozIconName } from '../ui/dooz-icon';

export type Player = 'X' | 'O';
export type CellValue = Player | null;

export type GameVariant = 'THREE' | 'NINE' | 'TWELVE';
export type GameState = 'TITLE_MENU' | 'PLAYING' | 'ROUND_SUMMARY';
export type GameMode = 'AI' | 'LOCAL_2P' | 'ONLINE' | 'LAN';
export type Difficulty = 'EASY' | 'MEDIUM' | 'HARD';
export type BoardRule = 'CLASSIC' | 'INFINITE';

export type BoardTheme =
  // Legacy themes (navy kept as free starter; others retained only for safe fallback)
  | 'navy'
  | 'walnut'
  | 'felt'
  | 'tile'
  | 'glass'
  // 14 New High-Quality Themes
  | 'paper_grid'
  | 'pixel_arcade'
  | 'wood_stone'
  | 'bamboo_garden'
  | 'neon_grid'
  | 'japanese_shoji'
  | 'ice_flame_arena'
  | 'cosmos_nebula'
  | 'imperial_palace'
  | 'obsidian_sanctum'
  | 'simorgh_throne'
  | 'ocean_reef'
  | 'turquoise_tile'
  | 'aurora_glass';

export type ColorMode = 'dark' | 'light';
export type EnvironmentTheme = 'simple' | 'carpet' | 'meadow' | 'waterfall' | 'lounge' | 'courtyard' | 'khatam'
  | 'sadeh_marble' | 'cedar_terrace' | 'saffron_kilim' | 'palace';

export type PieceStyle =
  // Legacy styles (classic kept as free starter; others retained only for safe fallback)
  | 'classic'
  | 'gemstone'
  | 'crown'
  | 'wood'
  | 'marble'
  | 'brass'
  | 'nature'
  | 'neon'
  // 14 New High-Quality Piece Styles
  | 'paper_sketch'
  | 'pixel_retro'
  | 'wood_carved'
  | 'bamboo_zen'
  | 'neon_pulse'
  | 'japanese_kamon'
  | 'ice_flame'
  | 'cosmos_orbit'
  | 'imperial_gold'
  | 'obsidian_ruby'
  | 'phoenix_crest'
  | 'ocean_coral'
  | 'desert_turq'
  | 'aurora_crystal';

export type ViewMode = '3d' | '2d';
export type TurnTimeLimit = 0 | 15 | 30 | 60;
export type AiStarterMode = 'HUMAN' | 'AI' | 'ALTERNATE';

export interface EnvironmentOption {
  id: EnvironmentTheme;
  label: string;
  subtitle: string;
  imagePath: string;
  fallbackGradient: string;
  recommendedBoard: BoardTheme;
  icon: DoozIconName;
  tier?: 'common' | 'rare' | 'special';
}

export const ENVIRONMENT_THEMES: readonly EnvironmentOption[] = [
  { id: 'courtyard', label: 'حیاط فیروزه', subtitle: 'کاشی و آرامش', imagePath: '/environments/courtyard.webp', fallbackGradient: 'linear-gradient(135deg,#134a5b,#579b9a)', recommendedBoard: 'turquoise_tile', icon: 'arch' },
  { id: 'khatam', label: 'میز خاتم', subtitle: 'گرمای چوب و نقش', imagePath: '/environments/khatam.webp', fallbackGradient: 'linear-gradient(135deg,#4e3425,#b98a51)', recommendedBoard: 'wood_stone', icon: 'sparkle' },
  {
    id: 'simple',
    label: 'ساده و مدرن',
    subtitle: 'مینیمال و خلوت',
    imagePath: '/environments/simple.webp',
    fallbackGradient: 'linear-gradient(135deg, #0E0E0E 0%, #171717 50%, #202020 100%)',
    recommendedBoard: 'navy',
    icon: 'contrast',
  },
  {
    id: 'carpet',
    label: 'روی فرش ایرانی',
    subtitle: 'فرش پشمی دست‌باف',
    imagePath: '/environments/carpet.webp',
    fallbackGradient: 'radial-gradient(ellipse at 25% 25%, #a54c52, #63263a 54%, #321b29)',
    recommendedBoard: 'imperial_palace',
    icon: 'carpet',
  },
  {
    id: 'meadow',
    label: 'روی چمن باغ',
    subtitle: 'طبیعت سرسبز بهاری',
    imagePath: '/environments/meadow.webp',
    fallbackGradient: 'radial-gradient(ellipse at 24% 16%, #b8c675, #586e44 45%, #203e30 85%)',
    recommendedBoard: 'bamboo_garden',
    icon: 'leaf',
  },
  {
    id: 'waterfall',
    label: 'کنار آبشار',
    subtitle: 'سنگ خزه‌ای و آب زلال',
    imagePath: '/environments/waterfall.webp',
    fallbackGradient: 'radial-gradient(ellipse at 78% 15%, #a8d8d8, #527b88 41%, #193947 84%)',
    recommendedBoard: 'ocean_reef',
    icon: 'water',
  },
  {
    id: 'lounge',
    label: 'مبل و میز چوبی',
    subtitle: 'نشیمن گرم و دنج',
    imagePath: '/environments/lounge.webp',
    fallbackGradient: 'radial-gradient(ellipse at 28% 13%, #c49161, #764c36 45%, #2d2429 88%)',
    recommendedBoard: 'wood_stone',
    icon: 'lounge',
  },
  {
    id: 'sadeh_marble', label: 'ایوان سنگی', subtitle: 'سنگ تراورتن روشن',
    imagePath: '/environments/sadeh_marble.webp', fallbackGradient: 'linear-gradient(135deg,#8e7b62,#ddc9a9)',
    recommendedBoard: 'navy', icon: 'arch', tier: 'common',
  },
  {
    id: 'cedar_terrace', label: 'میز گردوی تیره', subtitle: 'گردوی روغن‌خورده و حاشیهٔ برنجی',
    imagePath: '/environments/cedar_terrace.webp', fallbackGradient: 'linear-gradient(135deg,#251710,#785439)',
    recommendedBoard: 'wood_stone', icon: 'lounge', tier: 'rare',
  },
  {
    id: 'saffron_kilim', label: 'گلیم زعفرانی', subtitle: 'گلیم پشمی با نقش نیلی',
    imagePath: '/environments/saffron_kilim.webp', fallbackGradient: 'linear-gradient(135deg,#76502c,#c28b36)',
    recommendedBoard: 'imperial_palace', icon: 'carpet', tier: 'special',
  },
  {
    id: 'palace', label: 'پارک 궁تری', subtitle: 'خیابان‌های سرامیک و ابداع',
    imagePath: '/environments/palace.webp', fallbackGradient: 'linear-gradient(135deg,#ffe8e8,#f0e8d0)',
    recommendedBoard: 'imperial_palace', icon: 'trophy', tier: 'rare',
  },
];

export interface PieceStyleOption {
  id: PieceStyle;
  label: string;
  subtitle: string;
}

export const PIECE_STYLES: readonly PieceStyleOption[] = [
  { id: 'classic', label: 'کلاسیک ساده', subtitle: 'ساده و خطی' },
  { id: 'paper_sketch', label: 'مداد و کاغذ', subtitle: 'طراحی دستی' },
  { id: 'pixel_retro', label: 'مکعب پیکسلی', subtitle: 'رترو ۸-بیتی' },
  { id: 'wood_carved', label: 'گردو و افرا', subtitle: 'چوب منبت‌کاری' },
  { id: 'bamboo_zen', label: 'بامبو و سنگ رود', subtitle: 'آرامش ذن' },
  { id: 'neon_pulse', label: 'منشور نئون', subtitle: 'درخشش سایبری' },
  { id: 'japanese_kamon', label: 'مُهر کامون', subtitle: 'نشان سامورایی' },
  { id: 'ice_flame', label: 'یخ و آتش', subtitle: 'تضاد عنصری' },
  { id: 'cosmos_orbit', label: 'مدار کیهان', subtitle: 'خورشید و سحابی' },
  { id: 'imperial_gold', label: 'طلایی لوکس', subtitle: 'تاج شاهی زرین' },
  { id: 'obsidian_ruby', label: 'یاقوت و ابسیدین', subtitle: 'گوهر تراش‌خورده' },
  { id: 'phoenix_crest', label: 'سیمرغ جاویدان', subtitle: 'پرِ افسانه‌ای' },
  { id: 'ocean_coral', label: 'مرجان و صدف', subtitle: 'اعماق فیروزه‌ای' },
  { id: 'desert_turq', label: 'فیروزه و مس', subtitle: 'قلم‌زنی ایرانی' },
  { id: 'aurora_crystal', label: 'کریستال شفق', subtitle: 'نور قطبی' },
];

export type QuickEmoteId = 'salam' | 'nice' | 'wow' | 'gg' | 'hurry'
  | 'ready' | 'yourTurn' | 'closeOne' | 'comeback' | 'surprise' | 'rematch' | 'respect'
  | 'bestShot' | 'secretPlan' | 'chase' | 'tooSoon' | 'myTurn' | 'deal' | 'plotTwist' | 'stillHere';

export interface QuickEmote {
  id: QuickEmoteId;
  label: string;
  icon: DoozIconName;
  banter?: true;
}

export const QUICK_EMOTES: readonly QuickEmote[] = [
  { id: 'salam', label: 'سلام!', icon: 'smile' },
  { id: 'nice', label: 'آفرین!', icon: 'thumbsUp' },
  { id: 'wow', label: 'عجب حرکتی!', icon: 'sparkle' },
  { id: 'gg', label: 'بازی خوبی بود', icon: 'gamepad' },
  { id: 'hurry', label: 'نوبت شماست!', icon: 'hourglass' },
  { id: 'ready', label: 'آماده‌ای؟ تازه شروع شده!', icon: 'gamepad', banter: true },
  { id: 'yourTurn', label: 'ببینم چه نقشه‌ای داری!', icon: 'strategy', banter: true },
  { id: 'closeOne', label: 'اوه، نزدیک بود!', icon: 'sparkle' },
  { id: 'comeback', label: 'هنوز برای برگشت وقت دارم!', icon: 'replay', banter: true },
  { id: 'surprise', label: 'این حرکت رو پیش‌بینی کرده بودی؟', icon: 'hint', banter: true },
  { id: 'rematch', label: 'یه دست دیگه؟ این بار جبران می‌کنم!', icon: 'restart', banter: true },
  { id: 'respect', label: 'رقابت باهات کیف می‌ده!', icon: 'thumbsUp' },
  { id: 'bestShot', label: 'بهترین حرکتت رو رو کن!', icon: 'epic', banter: true },
  { id: 'secretPlan', label: 'یه حرکت تو آستین دارم!', icon: 'strategy', banter: true },
  { id: 'chase', label: 'این دست حسابی نفس‌گیره!', icon: 'flame', banter: true },
  { id: 'tooSoon', label: 'برای جشن گرفتن هنوز زوده!', icon: 'hourglass', banter: true },
  { id: 'myTurn', label: 'حالا نوبت غافلگیری منه!', icon: 'sparkle', banter: true },
  { id: 'deal', label: 'ببینیم آخرش جام دست کیه!', icon: 'trophy', banter: true },
  { id: 'plotTwist', label: 'این یکی رو توی نقشه‌ات ندیده بودی!', icon: 'hint', banter: true },
  { id: 'stillHere', label: 'هنوز یه برگ برنده دارم!', icon: 'gamepad', banter: true },
];

export interface WinLineGeometry {
  cells: [number, number, number];
  x1: number;
  y1: number;
  x2: number;
  y2: number;
}

export interface WinResult {
  winner: Player;
  cells: [number, number, number];
  geometry: WinLineGeometry;
}

export interface MoveSnapshot {
  board: CellValue[];
  xQueue: number[];
  oQueue: number[];
  currentTurn: Player;
  moveCount: number;
  lastMoveIndex: number | null;
}

export interface RoundRecord {
  id: number;
  variant: GameVariant;
  winner: Player | 'DRAW';
  mode: GameMode;
  difficulty: Difficulty;
  rule: BoardRule;
  moves: number;
}

export interface ScoreBoard {
  X: number;
  O: number;
  draws: number;
}
