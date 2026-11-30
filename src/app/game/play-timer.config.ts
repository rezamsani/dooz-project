export type TimerEndBehavior = 'FINISH_CURRENT_ROUND' | 'SAVE_AND_PAUSE' | 'REMINDER_ONLY';
export type TimerBackgroundBehavior = 'PAUSE' | 'CONTINUE';

export interface PlayTimerPreset {
  readonly id: 'short_break' | 'between_work' | 'evening';
  readonly label: string;
  readonly minutes: number;
  readonly icon: 'stopwatch' | 'puzzle' | 'night';
  readonly subtitle: string;
}

export interface PlayTimerConfigShape {
  readonly minMinutes: number;
  readonly maxMinutes: number;
  readonly stepMinutes: number;
  readonly defaultMinutes: number;
  readonly quickMinutes: readonly number[];
  readonly warningSixtySeconds: number;
  readonly warningThirtySeconds: number;
  readonly countdownStartSeconds: number;
  readonly eyeCareIntervalSeconds: number;
  readonly disciplinedTargetCount: number;
  readonly presets: readonly PlayTimerPreset[];
  readonly messages: {
    readonly oneMinute: readonly string[];
    readonly thirtySeconds: readonly string[];
    readonly countdown: readonly string[];
    readonly eyeCare: readonly string[];
    readonly finishCurrentRound: readonly string[];
    readonly finishSavedPause: readonly string[];
    readonly finishReminderOnly: readonly string[];
    readonly backgroundNotificationTitle: string;
    readonly backgroundNotificationBody: string;
  };
}

export const PLAY_TIMER_CONFIG: PlayTimerConfigShape = {
  minMinutes: 1,
  maxMinutes: 60,
  stepMinutes: 1,
  defaultMinutes: 15,
  quickMinutes: [1, 5, 10, 15, 30, 60],
  warningSixtySeconds: 60,
  warningThirtySeconds: 30,
  countdownStartSeconds: 10,
  eyeCareIntervalSeconds: 30 * 60,
  disciplinedTargetCount: 5,
  presets: [
    { id: 'short_break', label: 'استراحت کوتاه', minutes: 5, icon: 'stopwatch', subtitle: 'یک دست سریع و سرحال' },
    { id: 'between_work', label: 'بین کار', minutes: 15, icon: 'puzzle', subtitle: 'تمرکز کوتاه و تازه' },
    { id: 'evening', label: 'شبانه', minutes: 30, icon: 'night', subtitle: 'دورهمی آرام آخر شب' },
  ],
  messages: {
    oneMinute: [
      'ربات می‌گه: فقط ۱ دقیقه از زمانت مونده، وقتِ یه نقشهٔ هوشمندانه است!',
      'ربات می‌گه: یک دقیقه تا زنگ استراحت؛ مهره‌هات رو با حوصله بچین!',
      'ربات می‌گه: ۶۰ ثانیهٔ پایانی رسیده، ببینیم این دست به نام کی تموم می‌شه!',
      'ربات می‌گه: یه‌دقیقه دیگه وقت هست؛ هنوز می‌شه نتیجه رو برگردوند!',
    ],
    thirtySeconds: [
      'ربات می‌گه: ۳۰ ثانیه دیگه وقت داری، دست آخرو خوب بازی کن!',
      'ربات می‌گه: نیم دقیقه مونده رفیق؛ حواست به گوشه‌های صفحه باشه!',
      'ربات می‌گه: ۳۰ ثانیه تا پایان زمان این جلسه، حرکت آخر رو محکم بزن!',
      'ربات می‌گه: عقربه روی ۳۰ ثانیه است؛ با لبخند و دقت تمومش کن!',
    ],
    countdown: [
      'ربات می‌شمره: {0} ثانیه تا پایان زمان شیرین بازی!',
      'شمارش ربات: {0}… یه حرکت قشنگ دیگه جا داره!',
      'فقط {0} ثانیه تا پایان زنگ همراه بازی!',
      'ربات کنارته: {0} ثانیه مونده، عجله نه ولی دقیق بازی کن!',
    ],
    eyeCare: [
      'ربات یادآوری می‌کنه: ۳۰ دقیقه بازی پیوسته گذشت؛ چند ثانیه به دور نگاه کن تا چشمات تازه بمونه.',
      'یه استراحت کوچک برای چشم‌ها: به نقطهٔ دوری نگاه کن و نفس عمیق بکش!',
      'همراهی ربات: نیم ساعت تمرکز عالی داشتی؛ پلک زدن و یه جرعه آب یادت نره.',
    ],
    finishCurrentRound: [
      'زمان جلسه رسید؛ همین دست رو با خیال راحت تا آخر بازی کن!',
      'زنگ همراهی خورد! بعد از تموم شدن این دست، خلاصهٔ بازیت آماده‌ست.',
      'ربات می‌گه: این دست رو تا برد یا مساوی ادامه بده، بعد باهم نتیجه‌اش رو ببینیم.',
    ],
    finishSavedPause: [
      'زمان این جلسه تموم شد؛ بازیت با تمام جزئیات ذخیره شد تا هر وقت برگشتی ادامه بدی!',
      'ربات بازیت رو دقیق ذخیره کرد؛ دفعهٔ بعد از همین حرکت ادامه می‌دی.',
      'وقت استراحت رسید! میز بازی محفوظه و هروقت بخوای «ادامهٔ بازی» آماده‌ست.',
    ],
    finishReminderOnly: [
      'یادآور زمان بازی: وقت تعیین‌شده سر رسید، هر وقت دوست داشتی می‌تونی استراحت کنی!',
      'ربات می‌گه: تایمرت تموم شد؛ بازی بازه، هر وقت آماده بودی استراحت کن.',
      'زنگ یادآوری نواخته شد؛ کنترل بازی دست خودته!',
    ],
    backgroundNotificationTitle: 'زمان بازی دوز به پایان رسید',
    backgroundNotificationBody: 'وقت استراحت همراه رسید! خلاصهٔ جلسه‌ات در بازی آماده است.',
  },
} as const;
