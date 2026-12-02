import { Headwear, IranPortrait, iranPortraitUrl } from './iran-portrait';

export const AVATAR_ERA_LABELS = {
  epic: 'حماسه و شاهنامه',
  ancient: 'ایران باستان',
  medieval: 'ایران میانه تا قاجار',
  modern: 'ایران معاصر',
} as const;

export const AVATAR_ERA_FILTERS = Object.values(AVATAR_ERA_LABELS).map(label => ({ id: label, label }));

// Stable IDs for saved profiles and multiplayer.
const LEGACY_PACK_IDS = [
  "pack_fb_messi", "pack_fb_ronaldo", "pack_fb_mbappe", "pack_fb_haaland", "pack_fb_neymar",
  "pack_fb_bellingham", "pack_fb_vinicius", "pack_fb_yamal", "pack_fb_salah", "pack_fb_debruyne",
  "pack_fb_modric", "pack_fb_lewandowski", "pack_fb_kane", "pack_fb_saka", "pack_fb_pedri",
  "pack_fb_benzema", "pack_fb_zidane", "pack_fb_ronaldinho", "pack_fb_beckham", "pack_fb_maradona",
  "pack_fb_pele", "pack_fb_ibrahimovic", "pack_fb_neuer", "pack_fb_buffon", "pack_fb_ramos",
  "pack_celeb_cruise", "pack_celeb_dicaprio", "pack_celeb_pitt", "pack_celeb_depp", "pack_celeb_rdj",
  "pack_celeb_keanu", "pack_celeb_jackie", "pack_celeb_hanks", "pack_celeb_freeman", "pack_celeb_pacino",
  "pack_celeb_deniro", "pack_celeb_willsmith", "pack_celeb_rock", "pack_celeb_momoa", "pack_celeb_hemsworth",
  "pack_celeb_holland", "pack_celeb_chalamet", "pack_celeb_murphy", "pack_celeb_scarlett", "pack_celeb_emma",
  "pack_celeb_margot", "pack_celeb_angelina", "pack_celeb_zendaya", "pack_celeb_chaplin", "pack_celeb_bean",
  "pack_toon_detective", "pack_toon_ninja", "pack_toon_knight", "pack_toon_pirate", "pack_toon_astronaut",
  "pack_toon_wizard", "pack_toon_robot", "pack_toon_hero", "pack_toon_chef", "pack_toon_viking",
  "pack_toon_cowboy", "pack_toon_skater", "pack_toon_gamer", "pack_toon_scientist", "pack_toon_pilot",
  "pack_toon_samurai", "pack_toon_prince", "pack_toon_queen", "pack_toon_fairy", "pack_toon_dragonrider",
  "pack_toon_steampunk", "pack_toon_dj", "pack_toon_painter", "pack_toon_explorer", "pack_toon_cyber",
  "pack_ani_fox", "pack_ani_panda", "pack_ani_lion", "pack_ani_tiger", "pack_ani_wolf",
  "pack_ani_cat", "pack_ani_dog", "pack_ani_owl", "pack_ani_penguin", "pack_ani_koala",
  "pack_ani_bunny", "pack_ani_bear", "pack_ani_monkey", "pack_ani_eagle", "pack_ani_falcon",
  "pack_ani_dragon", "pack_ani_unicorn", "pack_ani_raccoon", "pack_ani_squirrel", "pack_ani_deer",
  "pack_ani_flamingo", "pack_ani_dolphin", "pack_ani_whale", "pack_ani_frog", "pack_ani_hamster",
] as const;

type Figure = readonly [name: string, englishName: string, headwear: Headwear];
const FIGURES = {
  ancient: [
    ['کوروش بزرگ', 'Cyrus the Great', 'achaemenid'],
    ['داریوش بزرگ', 'Darius the Great', 'achaemenid'],
    ['خشایارشا', 'Xerxes', 'achaemenid'],
    ['کمبوجیه', 'Cambyses', 'achaemenid'],
    ['آتوسا', 'Atossa', 'veil'],
    ['آرتیستون', 'Artystone', 'veil'],
    ['آرتبان هخامنشی', 'Artabanus the Achaemenid', 'helm'],
    ['اردشیر یکم هخامنشی', 'Artaxerxes I', 'achaemenid'],
    ['داریوش سوم', 'Darius III', 'achaemenid'],
    ['آریوبرزن', 'Ariobarzanes', 'helm'],
    ['استاتیرا', 'Stateira', 'veil'],
    ['ارشک یکم', 'Arsaces I', 'parthian'],
    ['مهرداد یکم', 'Mithridates I', 'parthian'],
    ['مهرداد دوم', 'Mithridates II', 'parthian'],
    ['سورنا', 'Surena', 'helm'],
    ['فرهاد چهارم', 'Phraates IV', 'parthian'],
    ['موزا', 'Musa of Parthia', 'veil'],
    ['بلاش یکم', 'Vologases I', 'parthian'],
    ['اردشیر بابکان', 'Ardashir I', 'sasanian'],
    ['شاپور یکم', 'Shapur I', 'sasanian'],
    ['بهرام گور', 'Bahram Gur', 'sasanian'],
    ['قباد یکم', 'Kavadh I', 'sasanian'],
    ['خسرو انوشیروان', 'Khosrow I', 'sasanian'],
    ['پوراندخت', 'Boran', 'veil'],
    ['آزرمی‌دخت', 'Azarmidokht', 'veil'],
  ],
  epic: [
    ['بیژن', 'Bijan', 'band'],
    ['گردآفرید', 'Gordafarid', 'shieldhelm'],
    ['رستم', 'Rostam', 'leopard'],
    ['آرش کمانگیر', 'Arash the Archer', 'archer'],
    ['زال', 'Zal', 'feather'],
    ['تهمینه', 'Tahmineh', 'veil'],
    ['فرهاد', 'Farhad', 'mason'],
    ['رودابه', 'Rudabeh', 'veil'],
    ['کاوه آهنگر', 'Kaveh the Blacksmith', 'smith'],
    ['سیمرغ', 'Simurgh', 'simurgh'],
    ['سهراب', 'Sohrab', 'helm'],
    ['سیاوش', 'Siavash', 'band'],
    ['کیخسرو', 'Kay Khosrow', 'diadem'],
    ['فریدون', 'Fereydun', 'diadem'],
    ['فرانک', 'Faranak', 'veil'],
    ['منیژه', 'Manijeh', 'veil'],
    ['اسفندیار', 'Esfandiyar', 'helm'],
    ['گیو', 'Giv', 'helm'],
    ['گودرز', 'Goudarz', 'feather'],
    ['طوس', 'Tus', 'helm'],
    ['نریمان', 'Nariman', 'helm'],
    ['سام', 'Sam', 'helm'],
    ['کتایون', 'Katayoun', 'veil'],
    ['گُردیه', 'Gordiya', 'veil'],
    ['رخش', 'Rakhsh', 'horse'],
  ],
  medieval: [
    ['یعقوب لیث', 'Yaqub Layth', 'helm'],
    ['رودکی', 'Rudaki', 'turban'],
    ['فردوسی', 'Ferdowsi', 'turban'],
    ['ابوریحان بیرونی', 'Al-Biruni', 'turban'],
    ['ابن‌سینا', 'Avicenna', 'turban'],
    ['ناصرخسرو', 'Nasir Khusraw', 'turban'],
    ['عمر خیام', 'Omar Khayyam', 'turban'],
    ['عطار نیشابوری', 'Attar', 'turban'],
    ['خواجه نصیرالدین طوسی', 'Nasir al-Din al-Tusi', 'turban'],
    ['سعدی', 'Saadi', 'turban'],
    ['مولانا', 'Rumi', 'turban'],
    ['حافظ', 'Hafez', 'turban'],
    ['گوهرشاد', 'Gawhar Shad', 'veil'],
    ['کمال‌الدین بهزاد', 'Kamal al-Din Behzad', 'turban'],
    ['شاه اسماعیل صفوی', 'Shah Ismail I', 'safavid'],
    ['شاه طهماسب', 'Shah Tahmasp', 'safavid'],
    ['شاه عباس', 'Shah Abbas', 'safavid'],
    ['رضا عباسی', 'Reza Abbasi', 'turban'],
    ['شیخ بهایی', 'Shaykh Bahai', 'turban'],
    ['ملاصدرا', 'Mulla Sadra', 'turban'],
    ['نادرشاه', 'Nader Shah', 'safavid'],
    ['کریم‌خان زند', 'Karim Khan Zand', 'turban'],
    ['عباس‌میرزا', 'Abbas Mirza', 'qajar'],
    ['امیرکبیر', 'Amir Kabir', 'qajar'],
    ['انیس‌الدوله', 'Anis al-Dawla', 'veil'],
  ],
  modern: [
    ['ستارخان', 'Sattar Khan', 'cap'],
    ['باقرخان', 'Bagher Khan', 'cap'],
    ['بی‌بی مریم بختیاری', 'Bibi Maryam Bakhtiari', 'veil'],
    ['کمال‌الملک', 'Kamal ol-Molk', 'cap'],
    ['دهخدا', 'Dehkhoda', 'glasses'],
    ['ملک‌الشعرای بهار', 'Malek o-Shoara Bahar', 'cap'],
    ['پروین اعتصامی', 'Parvin Etesami', 'veil'],
    ['نیما یوشیج', 'Nima Yushij', 'bare'],
    ['صادق هدایت', 'Sadegh Hedayat', 'glasses'],
    ['محمد مصدق', 'Mohammad Mossadegh', 'bare'],
    ['غلامرضا تختی', 'Gholamreza Takhti', 'bare'],
    ['جبار باغچه‌بان', 'Jabbar Baghcheban', 'glasses'],
    ['سیمین دانشور', 'Simin Daneshvar', 'veil'],
    ['سیمین بهبهانی', 'Simin Behbahani', 'veil'],
    ['فروغ فرخزاد', 'Forough Farrokhzad', 'longhair'],
    ['سهراب سپهری', 'Sohrab Sepehri', 'bare'],
    ['احمد شاملو', 'Ahmad Shamlou', 'bare'],
    ['هوشنگ ابتهاج', 'Houshang Ebtehaj', 'glasses'],
    ['محمدرضا شجریان', 'Mohammad Reza Shajarian', 'bare'],
    ['حسین علیزاده', 'Hossein Alizadeh', 'bare'],
    ['عباس کیارستمی', 'Abbas Kiarostami', 'glasses'],
    ['پرویز تناولی', 'Parviz Tanavoli', 'bare'],
    ['مریم میرزاخانی', 'Maryam Mirzakhani', 'longhair'],
    ['انوشه انصاری', 'Anousheh Ansari', 'longhair'],
    ['ایران درودی', 'Iran Darroudi', 'longhair'],
  ],
} as const satisfies Record<keyof typeof AVATAR_ERA_LABELS, readonly Figure[]>;

const ERAS = ['ancient', 'epic', 'medieval', 'modern'] as const;
export const AVATAR_PACK_100 = ERAS.flatMap((cat, eraIndex) =>
  FIGURES[cat].map(([name, englishName, headwear], index) => ({
    id: LEGACY_PACK_IDS[eraIndex * 25 + index],
    cat,
    name,
    englishName,
    portrait: { era: cat, headwear, variation: index } satisfies IranPortrait,
  })),
);

export const PACK_AVATAR_IDS: readonly string[] = LEGACY_PACK_IDS;
const PACK_BY_ID = new Map<string, IranPortrait>(AVATAR_PACK_100.map(entry => [entry.id, entry.portrait]));

export function renderAvatarPackDataUri(id: string): string {
  const portrait = PACK_BY_ID.get(id);
  return portrait ? iranPortraitUrl(portrait) : '';
}

export function epicPortraitUrl(index: number): string {
  const variation = FIGURES.epic[index] ? index : 0;
  const [, , headwear] = FIGURES.epic[variation];
  return iranPortraitUrl({ era: 'epic', headwear, variation });
}
