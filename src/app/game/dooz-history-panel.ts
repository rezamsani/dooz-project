import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { TranslatePipe } from '../i18n';
import { DoozIcon, DoozIconName } from '../ui/dooz-icon';
import { GameVariant } from './dooz.types';

interface HistoryEra {
  readonly era: string;
  readonly title: string;
  readonly summary: string;
  readonly icon: DoozIconName;
  readonly tone: 'amber' | 'blue' | 'violet' | 'emerald';
}

interface VariantEvolution {
  readonly variant: GameVariant;
  readonly badge: string;
  readonly name: string;
  readonly detail: string;
}

interface DoozBenefit {
  readonly title: string;
  readonly summary: string;
  readonly icon: DoozIconName;
  readonly tone: HistoryEra['tone'];
}

const DOOZ_BENEFITS: readonly DoozBenefit[] = [
  {
    title: 'تقویت تمرکز و حافظهٔ کاری',
    summary:
      'در دوز بی‌نهایت با دنبال کردن جای ۳ مهرهٔ خود و در دوز ۹ و ۱۲ تایی با برنامه‌ریزی حرکت‌ها، دقت و حافظهٔ کوتاه‌مدت تمرین می‌شود.',
    icon: 'sparkle',
    tone: 'amber',
  },
  {
    title: 'پیش‌بینی و تفکر استراتژیک',
    summary:
      'ساخت هم‌زمان خط دوز و بستن مسیر حریف، مهارت برنامه‌ریزی چندحرکته و تصمیم‌گیری دقیق را پرورش می‌دهد.',
    icon: 'strategy',
    tone: 'blue',
  },
  {
    title: 'هوش فضایی و تشخیص الگو',
    summary:
      'شناخت تقاطع‌ها، دوزهای دوتایی و جابه‌جایی مهره‌ها روی شبکهٔ سه‌ردیفه، توان تحلیل فضایی و الگوهای حرکتی را بالا می‌برد.',
    icon: 'nine',
    tone: 'violet',
  },
  {
    title: 'رقابت سالم و تعادل زمان',
    summary:
      'سرگرمی خانوادگی بی‌دردسر روی یک گوشی یا با وای‌فای بدون اینترنت، همراه با تایمر همراه برای استراحت به‌موقع.',
    icon: 'stopwatch',
    tone: 'emerald',
  },
];

const HISTORY_ERAS: readonly HistoryEra[] = [
  {
    era: 'حدود ۱۴۰۰ پیش از میلاد',
    title: 'سنگ‌نگاره‌های کهن در مصر و ایران',
    summary:
      'کهن‌ترین نقشه‌های سه‌خطی دوز روی سنگ‌های معبد قُرنه در مصر باستان و تخته‌سنگ‌های تاریخی در فلات ایران و بین‌النهرین کشف شده‌اند.',
    icon: 'arch',
    tone: 'amber',
  },
  {
    era: 'دوران روم و جاده ابریشم',
    title: 'رواج از کاروانسراها تا اروپا',
    summary:
      'رومیان آن را «مِرِلوس» می‌نامیدند؛ بازرگانان و کاروان‌ها در امتداد جاده ابریشم شکل ۹ تایی و ۱۲ تایی آن را در ایران، خاورمیانه و اروپا گسترش دادند.',
    icon: 'online',
    tone: 'blue',
  },
  {
    era: 'فرهنگ و زبان فارسی',
    title: 'چرا به آن «دوز» می‌گوییم؟',
    summary:
      'واژه «دوز» در فارسی به معنی ردیف و جفت‌وجور کردن است؛ هرگاه سه مهره هم‌ردیف شوند «دوز» شکل می‌گیرد. سده‌ها این بازی با سنگ‌ریزه یا چوب در حیاط‌ها و قهوه‌خانه‌ها بازی می‌شد.',
    icon: 'carpet',
    tone: 'violet',
  },
  {
    era: '۱۹۹۳ میلادی',
    title: 'حل کامل ریاضی دوز ۹ تایی',
    summary:
      'رالف گَسر با محاسبات رایانه‌ای حدود ۱۰ میلیارد وضعیت قانونی دوز ۹ تایی را بررسی کرد و ثابت نمود در بازی بی‌نقصِ دو طرف، نتیجه همیشه مساوی می‌شود.',
    icon: 'strategy',
    tone: 'emerald',
  },
];

const VARIANT_EVOLUTION: readonly VariantEvolution[] = [
  {
    variant: 'THREE',
    badge: '۳',
    name: 'دوز ۳ تایی',
    detail: '۳ مهره · سریع، کلاسیک و حالت بی‌نهایت',
  },
  {
    variant: 'NINE',
    badge: '۹',
    name: 'دوز ۹ تایی',
    detail: '۹ مهره · ۲۴ خانه بدون قطر با مرحله حذف و حرکت',
  },
  {
    variant: 'TWELVE',
    badge: '۱۲',
    name: 'دوز ۱۲ تایی',
    detail: '۱۲ مهره · خطوط مورب گوشه‌ها و پرش آزاد',
  },
];

@Component({
  selector: 'app-dooz-history-panel',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [TranslatePipe, DoozIcon],
  template: `
    <section class="history-panel animate-panel-in" [attr.aria-label]="'تاریخچهٔ بازی دوز' | t">
      @if (showBack()) {
        <button class="back" type="button" (click)="back.emit()">
          <app-dooz-icon name="arrow" class="rtl:rotate-180" />
          <span>{{ 'برگشت به بازی' | t }}</span>
        </button>
      }

      <div class="heading-card">
        <span class="eyebrow">{{ 'از سنگ‌نگاره‌های باستانی تا امروز' | t }}</span>
        <h1>{{ 'تاریخچهٔ دوز' | t }}</h1>
        <p>
          {{ 'داستان یکی از کهن‌ترین بازی‌های فکری جهان که بیش از سه هزار سال روی سنگ، خاک، فرش و میزهای چوبی زنده مانده است.' | t }}
        </p>
      </div>

      <ol class="timeline">
        @for (item of eras; track item.title) {
          <li class="era-card">
            <div class="era-icon" [class]="'tone-' + item.tone" aria-hidden="true">
              <app-dooz-icon [name]="item.icon" />
            </div>
            <div class="era-body">
              <span class="era-date">{{ item.era | t }}</span>
              <h2>{{ item.title | t }}</h2>
              <p>{{ item.summary | t }}</p>
            </div>
          </li>
        }
      </ol>

      <div class="variants-box">
        <div class="variants-head">
          <h2>{{ 'فواید ذهنی و فکری بازی دوز' | t }}</h2>
          <span>{{ 'تمرین تمرکز، هوش فضایی و برنامه‌ریزی' | t }}</span>
        </div>
        <ol class="timeline">
          @for (benefit of benefits; track benefit.title) {
            <li class="era-card">
              <div class="era-icon" [class]="'tone-' + benefit.tone" aria-hidden="true">
                <app-dooz-icon [name]="benefit.icon" />
              </div>
              <div class="era-body">
                <h2>{{ benefit.title | t }}</h2>
                <p>{{ benefit.summary | t }}</p>
              </div>
            </li>
          }
        </ol>
      </div>

      <div class="variants-box">
        <div class="variants-head">
          <h2>{{ 'سه نسل دوز در این بازی' | t }}</h2>
          <span>{{ 'انتخاب و شروع سریع' | t }}</span>
        </div>
        <div class="variants-list">
          @for (item of variants; track item.variant) {
            <button type="button" class="variant-card" (click)="playVariant.emit(item.variant)">
              <b>{{ item.badge | t }}</b>
              <span>
                <strong>{{ item.name | t }}</strong>
                <small>{{ item.detail | t }}</small>
              </span>
              <span class="play-pill"><app-dooz-icon name="play" /></span>
            </button>
          }
        </div>
      </div>

    </section>
  `,
  styles: `
    :host { display: block; }
    .history-panel { display: flex; flex-direction: column; gap: 14px; }

    .back {
      align-self: flex-start;
      display: inline-flex; align-items: center; gap: 7px;
      min-height: 40px; padding: 0 14px; border-radius: 999px;
      background: var(--surface); color: var(--ink); font-size: 12px; font-weight: 750;
      box-shadow: var(--shadow); transition: transform .14s;
    }
    .back:active { transform: scale(.96); }

    .heading-card {
      position: relative; overflow: hidden;
      padding: 15px 16px; border-radius: 20px;
      background: linear-gradient(135deg, #1b2845 0%, #3b4b8c 65%, #7c5cfc 130%);
      color: #f8fafc; box-shadow: 0 12px 28px rgba(91, 108, 240, .25);
    }
    .eyebrow {
      display: inline-block; padding: 3px 10px; border-radius: 999px;
      background: rgba(255, 255, 255, .16); color: #ffe08a;
      font-size: 10.5px; font-weight: 800;
    }
    .heading-card h1 { font-size: 28px; font-weight: 900; margin: 10px 0 8px; letter-spacing: -.02em; }
    .heading-card p { font-size: 12.5px; line-height: 1.9; color: rgba(241, 245, 249, .88); margin: 0; }

    .timeline {
      display: grid; gap: 9px; margin: 0; padding: 0; list-style: none;
    }
    @media (min-width: 460px) { .timeline { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
    .era-card {
      display: grid; grid-template-columns: 44px minmax(0, 1fr); gap: 13px; align-items: start;
      padding: 15px; border-radius: 20px; background: var(--surface); box-shadow: var(--shadow);
    }
    .era-icon {
      display: grid; place-items: center; width: 44px; height: 44px; border-radius: 14px; color: #fff;
    }
    .era-icon app-dooz-icon { width: 21px; height: 21px; }
    .tone-amber { background: linear-gradient(135deg, #f7b733, #f07a1f); }
    .tone-blue { background: linear-gradient(135deg, #2aabee, #1a86d8); }
    .tone-violet { background: linear-gradient(135deg, #8e6cf6, #5b6cf0); }
    .tone-emerald { background: linear-gradient(135deg, #2fc27a, #169c64); }

    .era-date {
      display: inline-block; padding: 2px 8px; border-radius: 999px;
      background: var(--soft); color: var(--accent);
      font-size: 10px; font-weight: 800; margin-bottom: 6px;
    }
    .era-body h2 { font-size: 14px; font-weight: 850; margin: 0 0 5px; color: var(--ink); }
    .era-body p { font-size: 12px; line-height: 1.85; color: var(--muted); margin: 0; }

    .variants-box {
      padding: 16px; border-radius: 22px; background: var(--surface); box-shadow: var(--shadow);
    }
    .variants-head {
      display: flex; align-items: baseline; justify-content: space-between; gap: 10px; margin-bottom: 12px;
    }
    .variants-head h2 { font-size: 14.5px; font-weight: 850; margin: 0; color: var(--ink); }
    .variants-head span { font-size: 11px; color: var(--muted); font-weight: 650; }
    .variants-list { display: grid; gap: 9px; }
    .variant-card {
      display: grid; grid-template-columns: 44px minmax(0, 1fr) 34px; align-items: center; gap: 12px;
      width: 100%; padding: 10px 12px; border: 1.5px solid var(--line); border-radius: 16px;
      background: var(--canvas); text-align: start;
      transition: transform .14s, border-color .15s, background .15s;
    }
    .variant-card:hover { border-color: var(--accent); background: var(--soft); }
    .variant-card:active { transform: scale(.985); }
    .variant-card b {
      display: grid; place-items: center; width: 44px; height: 44px; border-radius: 13px;
      background: var(--grad); color: #fff; font-size: 19px; font-weight: 900;
      box-shadow: 0 4px 10px rgba(42, 171, 238, .25);
    }
    .variant-card strong { display: block; font-size: 13.5px; font-weight: 850; color: var(--ink); }
    .variant-card small { display: block; font-size: 11px; color: var(--muted); margin-top: 2px; line-height: 1.5; }
    .play-pill {
      width: 34px; height: 34px; border-radius: 50%; display: grid; place-items: center;
      background: var(--surface); color: var(--accent); box-shadow: 0 2px 6px rgba(0, 0, 0, .08);
    }
    .play-pill app-dooz-icon { width: 16px; height: 16px; }
  `,
})
export class DoozHistoryPanel {
  readonly showBack = input<boolean>(false);
  readonly back = output<void>();
  readonly playVariant = output<GameVariant>();

  readonly eras = HISTORY_ERAS;
  readonly benefits = DOOZ_BENEFITS;
  readonly variants = VARIANT_EVOLUTION;
}
