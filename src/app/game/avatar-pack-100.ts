export type AvatarPackCategory = 'football' | 'celebrity' | 'cartoon' | 'animal';
export interface AvatarPackEntry {
readonly id: string;
readonly cat: AvatarPackCategory;
readonly name: string;
readonly sub: string;
readonly bg: readonly [string, string];
readonly kind: 'human' | 'robot' | 'animal';
readonly skin?: string;
readonly hair?: string;
readonly hairColor?: string;
readonly beard?: string;
readonly shirt?: string;
readonly shirtA?: string;
readonly shirtB?: string;
readonly num?: string;
readonly acc?: string;
readonly expr?: string;
readonly species?: string;
readonly furA?: string;
readonly furB?: string;
readonly nose?: string;
}
const CATS: readonly AvatarPackCategory[] = ['football', 'celebrity', 'cartoon', 'animal'];
const KINDS: readonly ('human' | 'robot' | 'animal')[] = ['human', 'robot', 'animal'];
const S: readonly string[] = ["none","confident","#18181b","#ffffff","short_neat","smile","#0f172a","#facc15","#dc2626","jersey","#f59e0b","focused","#1e293b","#38bdf8","#ef4444","#78350f","medium_swept","#1d4ed8","#1e3a8a","#2563eb","jacket","#d97706","stripe_v","long_wavy","side_part","round_glasses","suit","full_short","#15803d","#7c2d12","#ec4899","#f97316","goatee_light","grin","short_beard","wavy_fluffy","#10b981","#1c1917","#991b1b","#fef3c7","stubble","crown_mini","full_thick","#0369a1","#f43f5e","#f472b6","#f8fafc","long_blonde","afro_curly","hoodie","quiff","shades","turtleneck","#0284c7","#0ea5e9","#1e1b4b","#22d3ee","#27272a","#292524","#312e81","#334155","#451a03","#4c1d95","#64748b","#7c3aed","#7f1d1d","#94a3b8","#be123c","#fbbf24","earring","curly_top","long_straight","headband","#064e3b","#065f46","#0c4a6e","#14532d","#16a34a","#22c55e","#27201a","#475569","#4ade80","#8b5cf6","#92400e","#b45309","#b91c1c","#c084fc","#e11d48","armor","bob_blonde","curly_side","fade_curly","spiky","handlebar","surprised","buzz","mandarin","robe","stripe_h","vest","#06b6d4","#09090b","#0f766e","#141414","#164e63","#172554","#1e40af","#2dd4bf","#3b281c","#450a0a","#4a3121","#4c0519","#5c3a21","#6366f1","#7dd3fc","#84cc16","#9a3412","#9ca3af","#a855f7","#c2410c","#c88d65","#cbd5e1","#e0f2fe","#ea580c","#eab308","#f1f5f9","#f2c9aa","#f4ccb0","#f6d1b6","#f6d2b8","#fb923c","#fbcfe8","#fde047","#fff7ed","dolphin","man_bun","bird","mohawk","wink","bald","bear"];
const s = (v: string | number): string => (typeof v === 'number' ? S[v] : v);
const RAW_PACK: readonly (readonly (string | number)[])[] = [["pack_fb_messi",0,"مسی","شماره ۱۰ آرژانتینی",13,53,0,"#f1c7a6",4,110,27,22,3,13,"10",0,5],["pack_fb_ronaldo",0,"رونالدو","شماره ۷ پرتغالی",14,38,0,"#e8b896",50,"#1f1a17",0,9,8,28,"7",0,1],["pack_fb_mbappe",0,"امباپه","سرعت برق‌آسای فرانسه",19,18,0,"#8d5a3b",95,2,32,9,17,14,"10",0,5],["pack_fb_haaland",0,"هالند","مهاجم نروژی","#60a5fa",43,0,"#f9d8c0",47,7,0,9,114,3,"9",72,1],["pack_fb_neymar",0,"نیمار","تکنیک برزیلی",7,77,0,"#d9a177",137,79,40,9,7,77,"10",69,138],["pack_fb_bellingham",0,"بلینگام","ستارهٔ میانهٔ میدان",63,12,0,"#a97451",91,2,0,9,46,10,"5",0,1],["pack_fb_vinicius",0,"وینیسیوس","وینگر تکنیکی",118,62,0,"#78482d","dreads_short",103,0,9,3,64,"7",0,5],["pack_fb_yamal",0,"یامال","پدیدهٔ جوان",17,85,0,"#b67e56",70,2,0,22,17,85,"19",0,5],["pack_fb_salah",0,"صلاح","پادشاه مصری",8,65,0,"#c98e63",48,37,42,9,8,3,"11",0,5],["pack_fb_debruyne",0,"دی‌بروینه","مهندس پاس گل",13,75,0,"#fbd9c4",24,21,0,9,114,18,"17",0,11],["pack_fb_modric",0,"مودریچ","ماسترو کرواسی",14,19,0,127,16,"#b48a5a",0,"checker",3,8,"10",72,11],["pack_fb_lewandowski",0,"لواندوفسکی","گلزن لهستانی",67,18,0,"#f5cdb2",50,"#3b2f2f",40,22,106,67,"9",0,1],["pack_fb_kane",0,"هری کین","کاپیتان انگلیسی",87,"#881337",0,"#f8d2ba",24,"#8b6239",34,9,8,3,"9",0,11],["pack_fb_saka",0,"ساکا","ستارهٔ لندنی",14,85,0,"#6e4228",91,103,0,9,14,3,"7",0,5],["pack_fb_pedri",0,"پدری","خلاقیت خط میانی",19,38,0,"#f0c3a2",4,"#2c221e",0,22,17,8,"8",0,5],["pack_fb_benzema",0,"بنزما","مهاجم طلایی",10,2,0,"#dca882",95,37,42,22,7,2,"9",0,1],["pack_fb_zidane",0,"زیدان","اسطورهٔ فرانسوی",17,6,0,"#e5b897",139,57,40,9,18,3,"5",0,11],["pack_fb_ronaldinho",0,"رونالدینیو","جادوگر لبخند",7,28,0,"#b87e54",23,2,0,9,7,77,"10",72,33],["pack_fb_beckham",0,"بکهام","کاشته‌زن کلاسیک",80,6,0,"#f4cab0",50,"#c89d54",34,9,3,12,"7",0,1],["pack_fb_maradona",0,"مارادونا","افسانهٔ شماره ۱۰",54,43,0,"#e2b08b",48,2,0,22,3,13,"10",0,33],["pack_fb_pele",0,"پله","پادشاه فوتبال",124,28,0,"#76482b",95,"#171717",0,9,7,28,"10",41,33],["pack_fb_ibrahimovic",0,"ابراهیموویچ","شیر سوئدی",8,2,0,"#edc1a0",135,108,27,22,8,2,"11",0,1],["pack_fb_neuer",0,"نویر","دروازه‌بان دیواری",36,74,0,129,24,"#a17b4e",0,9,36,73,"1",0,11],["pack_fb_buffon",0,"بوفون","اسطورهٔ دروازه",19,18,0,"#eec2a0",16,79,34,9,19,7,"1",0,1],["pack_fb_ramos",0,"راموس","مدافع سرسخت",87,65,0,"#e5b38c",50,"#38251a",42,9,8,7,"4",0,11],["pack_celeb_cruise",1,"تام کروز","ستارهٔ اکشن و پرواز",53,6,0,"#f2c4a2",16,"#3a271c",0,20,60,46,"","aviators",1],["pack_celeb_dicaprio",1,"دی‌کاپریو","ستارهٔ سینمای کلاسیک",113,55,0,128,24,"#9a7242",32,26,12,3,"","bowtie",5],["pack_celeb_pitt",1,"برد پیت","چهرهٔ ماندگار هالیوود",10,15,0,"#f3c6a3",16,"#d4a353",32,20,15,39,"",51,1],["pack_celeb_depp",1,"جانی دپ","کاپیتان ماجراجو",29,37,0,"#e6b896",23,"#241c18","mustache_goatee",99,46,29,"","pirate_hat",138],["pack_celeb_rdj",1,"رابرت داونی","نابغهٔ زرهی",8,38,0,"#efc09d",50,"#2b211a","iron_goatee",26,38,7,"","red_glasses",1],["pack_celeb_keanu",1,"کیانو ریوز","افسانهٔ ماتریکس",36,"#052e16",0,"#f0c8aa",71,2,27,26,6,60,"",51,11],["pack_celeb_jackie",1,"جکی چان","استاد هنرهای رزمی",123,29,0,"#f1c59e",4,2,0,96,8,7,"",0,33],["pack_celeb_hanks",1,"تام هنکس","چهرهٔ صمیمی سینما",54,18,0,"#f3c9ad",4,"#6b7280",0,26,60,13,"",0,5],["pack_celeb_freeman",1,"مورگان فریمن","صدای ماندگار سینما",80,6,0,"#7b4c30",70,"#d1d5db","full_short_gray",26,12,46,"",25,5],["pack_celeb_pacino",1,"آل پاچینو","ستارهٔ درام کلاسیک","#3f3f46",101,0,"#e8bc9a",16,57,40,26,2,8,"",0,11],["pack_celeb_deniro",1,"دنیرو","اسطورهٔ بازیگری","#52525b",2,0,"#edc2a2",24,117,40,20,57,"#e4e4e7","",0,1],["pack_celeb_willsmith",1,"ویل اسمیت","انرژی و لبخند",82,59,0,"#8c583a",95,2,32,26,2,3,"",51,33],["pack_celeb_rock",1,"راک","قهرمان پرقدرت",31,29,0,120,139,2,0,52,2,10,"","chain",1],["pack_celeb_momoa",1,"جیسون موموآ","پادشاه اقیانوس","#0891b2",104,0,"#d89e76",23,"#2b1e16",42,20,102,10,"",0,33],["pack_celeb_hemsworth",1,"همسورث","قهرمان رعد",19,55,0,"#f6cfaf",16,124,27,20,12,14,"",0,1],["pack_celeb_holland",1,"تام هالند","قهرمان جوان",14,17,0,"#f7d3ba",70,"#5c3d28",0,49,8,17,"",0,5],["pack_celeb_chalamet",1,"شالامی","ستارهٔ موج نو",86,62,0,"#f8d8c2",35,"#2c1f18",0,52,55,86,"",0,11],["pack_celeb_murphy",1,"کیلین مورفی","کلاه‌دار مرموز",60,101,0,"#f5d4be",4,57,0,26,12,121,"","flat_cap",11],["pack_celeb_scarlett",1,"اسکارلت","ستارهٔ اکشن و درام",87,111,0,"#fad7c2",89,"#f3c65f",0,26,2,44,"",69,5],["pack_celeb_emma",1,"اما واتسون","جادوگر باهوش",118,"#3b0764",0,"#f9d6c1",23,"#6b4423",0,"scarf_shirt",65,7,"",0,5],["pack_celeb_margot",1,"مارگو رابی","ستارهٔ درخشان",30,"#9d174d",0,"#fbe0cc",47,132,0,20,30,3,"",51,33],["pack_celeb_angelina",1,"آنجلینا جولی","چهرهٔ کلاسیک سینما",102,"#042f2e",0,"#f6d2bc",71,"#3b261b",0,52,6,107,"",69,1],["pack_celeb_zendaya",1,"زندایا","آیکون استایل مدرن",44,64,0,"#c88d64",48,"#3a2315",0,20,64,45,"",69,5],["pack_celeb_chaplin",1,"چارلی چاپلین","نابغهٔ سینمای صامت","#71717a",2,0,"#f4d7c3",90,2,"chaplin_stache",26,2,3,"","bowler_hat",5],["pack_celeb_bean",1,"مستر بین","استاد کمدی بی‌کلام",115,"#365314",0,"#f2c7a7",4,79,0,26,"#78716c",8,"","red_tie",94],["pack_toon_detective",2,"کارآگاه باهوش","کشف هر حرکت حریف",21,61,0,"#f6d0b4",4,61,0,20,83,39,"","detective_hat",11],["pack_toon_ninja",2,"نینجای سایه","سریع و بی‌صدا",12,"#020617",0,126,92,6,0,49,6,14,"","ninja_mask",11],["pack_toon_knight",2,"شوالیهٔ آبی","مدافع قلعهٔ دوز",19,105,0,127,4,63,0,88,66,"#3b82f6","","knight_helm",1],["pack_toon_pirate",2,"دزد دریایی","شکارچی سکه","#0e7490",104,0,"#e5b088",23,"#291d16",27,98,3,8,"","eyepatch_hat",33],["pack_toon_astronaut",2,"فضانورد کیهانی","سفر به کهکشان","#4f46e5",6,0,128,4,108,0,"spacesuit",46,13,"","astro_helmet",5],["pack_toon_wizard",2,"جادوگر ستاره‌ها","استاد تاکتیک جادویی",64,"#2e1065",0,"#f2cbb0","long_gray","#e2e8f0","wizard_beard",97,62,7,"","wizard_hat",5],["pack_toon_robot",2,"ربات مهربان","هوش مصنوعی بامزه",100,"#155e75",1,121,"antenna",13,0,88,63,56,"","visor_glow",5],["pack_toon_hero",2,"سوپرقهرمان","نجات‌دهندهٔ بازی",14,17,0,"#f4c7a5",50,12,0,"hero",19,14,"","hero_mask",1],["pack_toon_chef",2,"سرآشپز خندان","دستپخت برد",31,116,0,"#f5cba9",90,112,93,26,3,14,"","chef_hat",33],["pack_toon_viking",2,"وایکینگ شمالی","جنگجوی سرسخت",43,75,0,"#f3c7a5",23,21,"full_thick_ginger",88,15,66,"","viking_helm",33],["pack_toon_cowboy",2,"کابوی غرب","سریع‌ترین حرکت",21,15,0,"#e8b48c",4,112,40,99,10,29,"","cowboy_hat",138],["pack_toon_skater",2,"اسکیت‌باز خیابانی","پرش آزاد و سریع","#14b8a6","#115e59",0,"#efc29f",92,54,0,49,6,107,"","cap_back",33],["pack_toon_gamer",2,"گیمر حرفه‌ای","آمادهٔ رقابت آنلاین",82,55,0,"#f5ccb0",35,30,0,49,59,56,"","headphones",5],["pack_toon_scientist",2,"دانشمند نابغه","محاسبهٔ همهٔ حرکت‌ها",78,76,0,129,"wild_white",125,"mustache_white",26,3,78,"",25,94],["pack_toon_pilot",2,"خلبان آسمان","دید از بالا",13,18,0,"#edc09d",4,110,0,20,15,7,"","pilot_goggles",1],["pack_toon_samurai",2,"سامورایی سرخ","نظم و تمرکز",67,111,0,126,135,2,0,96,38,10,"","headband_red",11],["pack_toon_prince",2,"شاهزادهٔ افسانه‌ای","تاج‌دارِ تخته",10,29,0,"#e7b48d",35,37,0,97,17,7,"","crown",5],["pack_toon_queen",2,"ملکهٔ برفی","آرامش یخی",13,106,0,"#fde2d2",47,122,0,97,53,"#bae6fd","","tiara",5],["pack_toon_fairy",2,"پری جنگل","جادوی طبیعت",36,74,0,"#fae0cd",89,81,0,97,28,132,"","flower_crown",5],["pack_toon_dragonrider",2,"اژدهاسوار","شجاع و آتشین",123,109,0,"#eab995",92,38,0,88,109,31,"","goggles_forehead",1],["pack_toon_steampunk",2,"مخترع استیم‌پانک","چرخ‌دنده‌های فکر",84,58,0,"#f1c5a4",24,15,93,99,15,68,"","top_hat_goggles",1],["pack_toon_dj",2,"دی‌جی نئونی","ریتم شبانه",30,59,0,120,137,56,0,49,6,30,"","neon_shades",33],["pack_toon_painter",2,"نقاش هنرمند","خالق نقش‌ها",44,"#9333ea",0,"#f6d2ba",35,"#581c87",0,98,3,12,"","beret",5],["pack_toon_explorer",2,"جهانگرد کاشف","مسیرهای تازه","#65a30d",76,0,"#e8b895",4,"#422006",34,99,"#a16207","#fef08a","","safari_hat",5],["pack_toon_cyber",2,"قهرمان سایبرپانک","آیندهٔ نئونی",100,62,0,"#f0c8ac",92,44,0,20,6,56,"","cyber_visor",1],["pack_ani_fox",3,"روباه باهوش","زیرک و تیزهوش",130,119,2,"fox",31,133,37,0],["pack_ani_panda",3,"پاندای آرام","صبور و دقیق",81,28,2,"panda",3,2,2,"bamboo"],["pack_ani_lion",3,"شیر تاج‌دار","سلطان میدان",68,84,2,"lion",10,83,15,41],["pack_ani_tiger",3,"ببر نارنجی","حملهٔ سریع",31,29,2,"tiger",130,133,37,0],["pack_ani_wolf",3,"گرگ نقره‌ای","شکارچی شب",63,6,2,"wolf",66,125,6,0],["pack_ani_cat",3,"گربهٔ عینکی","خونسرد و باکلاس",86,"#6b21a8",2,"cat",68,39,30,25],["pack_ani_dog",3,"سگ وفادار","هم‌بازی پرانرژی",13,43,2,"dog",21,39,58,0],["pack_ani_owl",3,"جغد حکیم","استاد استراتژی","#818cf8",59,2,"owl",82,"#ede9fe",10,25],["pack_ani_penguin",3,"پنگوئن شال‌گردنی","باحال و بامزه",13,18,2,"penguin",12,3,31,"scarf"],["pack_ani_koala",3,"کوآلای بامزه","آرام اما برنده","#34d399",74,2,"koala",117,"#f3f4f6","#374151",0],["pack_ani_bunny",3,"خرگوش سریع","چابک و پرجنب‌وجوش",45,"#be185d",2,"bunny",3,131,44,0],["pack_ani_bear",3,"خرس عسلی","مهربان و قوی",21,15,2,140,83,"#fde68a",58,0],["pack_ani_monkey",3,"میمون بازیگوش","شوخ و زرنگ",115,"#3f6212",2,"monkey",15,"#fed7aa",61,0],["pack_ani_eagle",3,"عقاب تیزبین","نگاه دقیق به صفحه",53,6,2,136,3,15,10,0],["pack_ani_falcon",3,"شاهین طلایی","سرعت و دقت",10,61,2,136,21,39,7,0],["pack_ani_dragon",3,"اژدهای کوچک","نفس آتشین",14,65,2,"dragon",36,"#a7f3d0",73,0],["pack_ani_unicorn",3,"تک‌شاخ رنگین","فانتزی و رویایی","#e879f9",113,2,"unicorn",3,45,45,0],["pack_ani_raccoon",3,"راکون شیطون","نقاب‌دار زرنگ",80,12,2,"raccoon",66,12,6,0],["pack_ani_squirrel",3,"سنجاب فندقی","پرشتاب و دقیق",31,116,2,140,119,"#ffedd5","#431407",0],["pack_ani_deer",3,"آهوی جنگل","نجیب و آرام",36,73,2,"deer",84,39,58,0],["pack_ani_flamingo",3,"فلامینگو","شاد و رنگارنگ","#fb7185",67,2,136,45,131,2,51],["pack_ani_dolphin",3,"دلفین آبی","باهوش و دوست‌داشتنی",54,75,2,134,13,122,43,0],["pack_ani_whale",3,"نهنگ مهربان","بزرگ و آرام",19,105,2,134,17,"#dbeafe",18,41],["pack_ani_frog",3,"قورباغهٔ شاهزاده","تاج‌دار برکه",78,76,2,"frog",81,"#dcfce7",28,41],["pack_ani_hamster",3,"همستر لپ‌گلی","بامزه‌ترین رقیب",68,21,2,"hamster",10,"#fffbeb",30,0]];
export const AVATAR_PACK_100: readonly AvatarPackEntry[] = RAW_PACK.map((r): AvatarPackEntry => {
const kind = KINDS[r[6] as number];
const base = { id: r[0] as string, cat: CATS[r[1] as number], name: r[2] as string, sub: r[3] as string, bg: [s(r[4]), s(r[5])] as const, kind };
if (kind === 'animal') return { ...base, species: s(r[7]), furA: s(r[8]), furB: s(r[9]), nose: s(r[10]), acc: s(r[11]) };
return { ...base, skin: s(r[7]), hair: s(r[8]), hairColor: s(r[9]), beard: s(r[10]), shirt: s(r[11]), shirtA: s(r[12]), shirtB: s(r[13]), num: s(r[14]), acc: s(r[15]), expr: s(r[16]) };
});
export const PACK_AVATAR_IDS = AVATAR_PACK_100.map((a) => a.id) as readonly string[];
const PACK_MAP = new Map<string, AvatarPackEntry>(AVATAR_PACK_100.map((a) => [a.id, a]));
const SVG_CACHE = new Map<string, string>();
export function getAvatarPackEntry(id: string): AvatarPackEntry | undefined {
return PACK_MAP.get(id);
}
const LR = 'stroke-linecap="round"', LJ = 'stroke-linejoin="round"', FN = 'fill="none"';
function renderHairBack(hair: string, color: string): string {
switch (hair) {
case 'long_blonde':
case 'long_wavy':
case 'long_straight':
case 'long_gray':
return `<path d="M26 52 C22 72 24 92 32 104 L88 104 C96 92 98 72 94 52 C90 26 78 18 60 18 C42 18 30 26 26 52 Z" fill="${color}"/>`;
case 'bob_blonde':
return `<path d="M26 50 C24 68 27 84 36 90 L84 90 C93 84 96 68 94 50 C90 26 78 18 60 18 C42 18 30 26 26 50 Z" fill="${color}"/>`;
case 'afro_curly':
return `<g fill="${color}"><circle cx="60" cy="40" r="34"/><circle cx="33" cy="52" r="16"/><circle cx="87" cy="52" r="16"/><circle cx="40" cy="30" r="15"/><circle cx="80" cy="30" r="15"/></g>`;
case 'wild_white':
return `<g fill="${color}"><circle cx="30" cy="48" r="15"/><circle cx="90" cy="48" r="15"/><circle cx="38" cy="28" r="14"/><circle cx="82" cy="28" r="14"/><circle cx="60" cy="22" r="15"/></g>`;
case 'man_bun':
return `<circle cx="60" cy="14" r="11" fill="${color}"/><ellipse cx="60" cy="44" rx="30" ry="26" fill="${color}"/>`;
default:
return '';
}
}
function renderHairFront(hair: string, color: string): string {
switch (hair) {
case 'bald':
return `<ellipse cx="52" cy="34" rx="10" ry="4" fill="#ffffff" opacity="0.32"/>`;
case 'buzz':
return `<path d="M33 50 C34 31 45 23 60 23 C75 23 86 31 87 50 C82 39 73 35 60 35 C47 35 38 39 33 50 Z" fill="${color}"/>`;
case 'quiff':
return `<path d="M32 52 C30 34 40 20 58 18 C75 16 88 26 88 48 C83 37 72 32 56 34 C44 36 37 42 32 52 Z" fill="${color}"/>`;
case 'side_part':
return `<path d="M32 53 C32 32 43 22 60 22 C77 22 88 32 88 53 C82 40 73 36 52 36 C42 36 36 42 32 53 Z" fill="${color}"/><path d="M46 25 Q54 31 49 36" stroke="#ffffff" stroke-opacity="0.25" stroke-width="2" ${FN}/>`;
case 'short_neat':
return `<path d="M32 52 C32 31 44 21 60 21 C76 21 88 31 88 52 C83 40 74 35 60 35 C46 35 37 40 32 52 Z" fill="${color}"/>`;
case 'medium_swept':
return `<path d="M30 56 C29 30 42 19 60 19 C78 19 91 30 90 56 C84 42 75 34 58 35 C44 36 36 44 30 56 Z" fill="${color}"/>`;
case 'mohawk':
return `<path d="M51 12 L60 6 L69 12 L72 34 L48 34 Z" fill="${color}"/><path d="M35 46 C37 33 46 27 60 27 C74 27 83 33 85 46" ${FN} stroke="${color}" stroke-width="4" opacity="0.45"/>`;
case 'fade_curly':
case 'curly_top':
return `<g fill="${color}"><circle cx="44" cy="30" r="10"/><circle cx="55" cy="26" r="11"/><circle cx="67" cy="26" r="11"/><circle cx="77" cy="31" r="9"/><circle cx="38" cy="39" r="7"/><circle cx="82" cy="39" r="7"/></g>`;
case 'dreads_short':
return `<g fill="${color}"><rect x="37" y="21" width="7" height="19" rx="3.5"/><rect x="46" y="18" width="7" height="20" rx="3.5"/><rect x="56" y="17" width="8" height="20" rx="3.5"/><rect x="67" y="18" width="7" height="20" rx="3.5"/><rect x="76" y="21" width="7" height="19" rx="3.5"/></g>`;
case 'spiky':
return `<path d="M31 50 L36 25 L48 31 L56 14 L66 29 L78 18 L83 34 L89 48 C81 38 71 34 60 34 C49 34 39 38 31 50 Z" fill="${color}"/>`;
case 'wavy_fluffy':
return `<path d="M29 54 C27 32 39 18 60 18 C81 18 93 32 91 54 C85 41 75 34 62 36 C50 38 38 41 29 54 Z" fill="${color}"/>`;
case 'curly_side':
return `<g fill="${color}"><circle cx="31" cy="48" r="8"/><circle cx="89" cy="48" r="8"/><path d="M34 45 C37 28 47 22 60 22 C73 22 83 28 86 45 C78 36 69 33 60 33 C51 33 42 36 34 45 Z"/></g>`;
case 'long_blonde':
case 'long_wavy':
case 'long_straight':
case 'long_gray':
case 'bob_blonde':
return `<path d="M31 52 C33 30 45 21 60 21 C75 21 87 30 89 52 C81 39 71 34 55 36 C43 37 36 43 31 52 Z" fill="${color}"/>`;
default:
return `<path d="M32 50 C34 30 45 22 60 22 C75 22 86 30 88 50 C81 38 71 34 60 34 C49 34 39 38 32 50 Z" fill="${color}"/>`;
}
}
function renderBeard(beard: string, hairColor: string): string {
const c = beard.includes('gray') || beard.includes('white') ? '#e2e8f0' : beard.includes('ginger') ? '#c2410c' : hairColor;
switch (beard) {
case 'full_short':
case 'full_short_gray':
return `<path d="M36 66 C37 81 47 90 60 90 C73 90 83 81 84 66 C79 73 72 76 60 76 C48 76 41 73 36 66 Z" fill="${c}" opacity="0.9"/>`;
case 'full_thick':
case 'full_thick_ginger':
return `<path d="M34 63 C34 83 45 94 60 94 C75 94 86 83 86 63 C80 71 72 74 60 74 C48 74 40 71 34 63 Z" fill="${c}"/>`;
case 'wizard_beard':
return `<path d="M36 66 C36 86 47 104 60 108 C73 104 84 86 84 66 C77 73 69 75 60 75 C51 75 43 73 36 66 Z" fill="#f1f5f9"/>`;
case 'short_beard':
case 'stubble':
return `<path d="M37 68 C39 80 48 88 60 88 C72 88 81 80 83 68 C78 74 71 77 60 77 C49 77 42 74 37 68 Z" fill="${c}" opacity="0.45"/>`;
case 'goatee_light':
return `<path d="M51 77 Q60 86 69 77 Q66 86 60 87 Q54 86 51 77 Z" fill="${c}" opacity="0.8"/>`;
case 'iron_goatee':
case 'mustache_goatee':
return `<path d="M49 72 Q60 69 71 72 Q66 75 60 74 Q54 75 49 72 Z" fill="${c}"/><path d="M50 78 Q60 87 70 78 L66 86 Q60 89 54 86 Z" fill="${c}"/>`;
case 'chaplin_stache':
return `<rect x="55" y="70" width="10" height="4.5" rx="1.5" fill="#18181b"/>`;
case 'handlebar':
case 'mustache_white':
return `<path d="M44 73 Q52 67 60 72 Q68 67 76 73 Q68 77 60 74 Q52 77 44 73 Z" fill="${c}"/>`;
default:
return '';
}
}
function renderAccessory(acc: string): string {
switch (acc) {
case 'aviators':
return `<g><rect x="37" y="51" width="20" height="12" rx="5" fill="#0f172a" stroke="#facc15" stroke-width="1.8"/><rect x="63" y="51" width="20" height="12" rx="5" fill="#0f172a" stroke="#facc15" stroke-width="1.8"/><line x1="57" y1="55" x2="63" y2="55" stroke="#facc15" stroke-width="1.8"/></g>`;
case 'shades':
return `<g><rect x="36" y="51" width="21" height="11" rx="3.5" fill="#09090b" stroke="#334155" stroke-width="1.5"/><rect x="63" y="51" width="21" height="11" rx="3.5" fill="#09090b" stroke="#334155" stroke-width="1.5"/><line x1="57" y1="54" x2="63" y2="54" stroke="#09090b" stroke-width="2"/><line x1="40" y1="54" x2="46" y2="54" stroke="#fff" stroke-width="1.4" opacity="0.45"/></g>`;
case 'red_glasses':
return `<g><rect x="37" y="51" width="20" height="11" rx="3.5" fill="#dc2626" fill-opacity="0.5" stroke="#f59e0b" stroke-width="1.8"/><rect x="63" y="51" width="20" height="11" rx="3.5" fill="#dc2626" fill-opacity="0.5" stroke="#f59e0b" stroke-width="1.8"/><line x1="57" y1="55" x2="63" y2="55" stroke="#f59e0b" stroke-width="1.8"/></g>`;
case 'round_glasses':
return `<g ${FN} stroke="#1e293b" stroke-width="2.2"><circle cx="47" cy="57" r="9"/><circle cx="73" cy="57" r="9"/><line x1="56" y1="57" x2="64" y2="57"/></g>`;
case 'neon_shades':
return `<rect x="35" y="50" width="50" height="11" rx="5.5" fill="#0f172a" stroke="#22d3ee" stroke-width="2"/><line x1="41" y1="55.5" x2="79" y2="55.5" stroke="#f43f5e" stroke-width="2.2"/>`;
case 'cyber_visor':
return `<rect x="34" y="49" width="52" height="13" rx="6" fill="#0ea5e9" fill-opacity="0.72" stroke="#e0f2fe" stroke-width="1.8"/>`;
case 'headband':
return `<rect x="33" y="34" width="54" height="5.5" rx="2.5" fill="#ffffff" opacity="0.9"/>`;
case 'headband_red':
return `<rect x="33" y="33" width="54" height="6" rx="2.5" fill="#dc2626"/><circle cx="60" cy="36" r="2.6" fill="#facc15"/>`;
case 'crown':
case 'crown_mini':
return `<path d="M42 25 L46 11 L54 19 L60 8 L66 19 L74 11 L78 25 Z" fill="#facc15" stroke="#b45309" stroke-width="1.5" ${LJ}/>`;
case 'tiara':
return `<path d="M43 27 L50 16 L60 21 L70 16 L77 27 Z" fill="#bae6fd" stroke="#0284c7" stroke-width="1.4"/><circle cx="60" cy="17" r="2.6" fill="#38bdf8"/>`;
case 'flower_crown':
return `<g><circle cx="44" cy="27" r="4.5" fill="#f472b6"/><circle cx="54" cy="24" r="5" fill="#fde047"/><circle cx="66" cy="24" r="5" fill="#f472b6"/><circle cx="76" cy="27" r="4.5" fill="#a78bfa"/></g>`;
case 'bowler_hat':
return `<ellipse cx="60" cy="28" rx="34" ry="5" fill="#18181b"/><path d="M36 28 C37 11 47 7 60 7 C73 7 83 11 84 28 Z" fill="#27272a"/><rect x="38" y="23" width="44" height="4" fill="#52525b"/>`;
case 'flat_cap':
return `<path d="M30 35 C34 19 48 16 66 18 C82 20 90 28 89 35 Z" fill="#334155"/><path d="M28 35 Q60 30 91 36 Q60 40 28 35 Z" fill="#1e293b"/>`;
case 'pirate_hat':
case 'eyepatch_hat':
return `<path d="M24 34 Q60 8 96 34 Q78 39 60 36 Q42 39 24 34 Z" fill="#1c1917"/><circle cx="60" cy="24" r="4" fill="#facc15"/>` +
(acc === 'eyepatch_hat' ? `<circle cx="48" cy="56" r="7" fill="#09090b"/><line x1="34" y1="45" x2="72" y2="62" stroke="#09090b" stroke-width="2.2"/>` : '');
case 'detective_hat':
return `<path d="M26 35 Q60 12 94 35 Q60 41 26 35 Z" fill="#78350f"/><rect x="38" y="28" width="44" height="4.5" fill="#451a03"/>`;
case 'wizard_hat':
return `<ellipse cx="60" cy="31" rx="36" ry="6" fill="#4c1d95"/><path d="M35 31 L60 3 L85 31 Z" fill="#5b21b6"/><circle cx="57" cy="18" r="2.2" fill="#facc15"/><circle cx="65" cy="24" r="1.8" fill="#facc15"/>`;
case 'chef_hat':
return `<g fill="#ffffff" stroke="#e2e8f0" stroke-width="1.2"><circle cx="45" cy="18" r="10"/><circle cx="60" cy="14" r="12"/><circle cx="75" cy="18" r="10"/><rect x="39" y="22" width="42" height="12" rx="3"/></g>`;
case 'viking_helm':
return `<path d="M33 37 C34 19 45 14 60 14 C75 14 86 19 87 37 Z" fill="#64748b"/><path d="M34 28 C21 24 18 14 23 8 C26 16 30 20 36 22 Z" fill="#fef3c7"/><path d="M86 28 C99 24 102 14 97 8 C94 16 90 20 84 22 Z" fill="#fef3c7"/>`;
case 'cowboy_hat':
return `<ellipse cx="60" cy="31" rx="39" ry="6.5" fill="#92400e"/><path d="M38 30 L43 13 Q60 18 77 13 L82 30 Z" fill="#b45309"/><rect x="39" y="25" width="42" height="4" fill="#451a03"/>`;
case 'safari_hat':
return `<ellipse cx="60" cy="31" rx="37" ry="6" fill="#a16207"/><path d="M38 30 C40 16 50 13 60 13 C70 13 80 16 82 30 Z" fill="#ca8a04"/>`;
case 'beret':
return `<path d="M30 34 C32 16 58 10 86 22 C92 25 89 34 80 35 Z" fill="#be123c"/><line x1="62" y1="14" x2="65" y2="9" stroke="#be123c" stroke-width="2.5" ${LR}/>`;
case 'cap_back':
return `<path d="M34 36 C36 20 47 16 60 16 C73 16 84 20 86 36 Z" fill="#0ea5e9"/><rect x="74" y="29" width="18" height="6" rx="3" fill="#0284c7"/>`;
case 'headphones':
return `<path d="M27 56 C27 28 41 18 60 18 C79 18 93 28 93 56" ${FN} stroke="#22d3ee" stroke-width="5" ${LR}/><rect x="22" y="47" width="10" height="20" rx="5" fill="#ec4899"/><rect x="88" y="47" width="10" height="20" rx="5" fill="#ec4899"/>`;
case 'ninja_mask':
return `<path d="M33 58 L87 58 C86 78 75 88 60 88 C45 88 34 78 33 58 Z" fill="#0f172a"/><rect x="33" y="32" width="54" height="7" rx="3" fill="#ef4444"/>`;
case 'hero_mask':
return `<path d="M34 50 L86 50 L83 61 L65 59 L60 55 L55 59 L37 61 Z" fill="#dc2626"/>`;
case 'knight_helm':
return `<path d="M31 44 C32 20 45 14 60 14 C75 14 88 20 89 44 Z" fill="#94a3b8" stroke="#475569" stroke-width="1.5"/><path d="M56 10 L64 10 L62 24 L58 24 Z" fill="#ef4444"/>`;
case 'astro_helmet':
return `<circle cx="60" cy="56" r="36" ${FN} stroke="#f8fafc" stroke-width="5"/><path d="M36 42 Q48 30 66 34" ${FN} stroke="#bae6fd" stroke-width="3" ${LR} opacity="0.7"/>`;
case 'pilot_goggles':
case 'goggles_forehead':
return `<rect x="35" y="30" width="21" height="12" rx="6" fill="#38bdf8" stroke="#f59e0b" stroke-width="2.2"/><rect x="64" y="30" width="21" height="12" rx="6" fill="#38bdf8" stroke="#f59e0b" stroke-width="2.2"/><line x1="56" y1="36" x2="64" y2="36" stroke="#f59e0b" stroke-width="2.2"/>`;
case 'top_hat_goggles':
return `<ellipse cx="60" cy="31" rx="34" ry="5" fill="#292524"/><rect x="39" y="8" width="42" height="23" rx="3" fill="#44403c"/><circle cx="50" cy="23" r="6" fill="#fbbf24" stroke="#78350f" stroke-width="2"/><circle cx="70" cy="23" r="6" fill="#fbbf24" stroke="#78350f" stroke-width="2"/>`;
case 'earring':
return `<circle cx="32" cy="67" r="2.6" fill="#facc15"/><circle cx="88" cy="67" r="2.6" fill="#facc15"/>`;
case 'bowtie':
return `<path d="M50 93 L60 97 L50 101 Z M70 93 L60 97 L70 101 Z" fill="#ef4444"/><circle cx="60" cy="97" r="2.4" fill="#b91c1c"/>`;
case 'red_tie':
return `<path d="M57 93 L63 93 L65 112 L60 116 L55 112 Z" fill="#dc2626"/>`;
case 'chain':
return `<path d="M44 95 Q60 108 76 95" ${FN} stroke="#facc15" stroke-width="3" stroke-dasharray="3 2"/>`;
default:
return '';
}
}
function renderMouth(expr: string): string {
switch (expr) {
case 'grin':
return `<path d="M48 73 Q60 85 72 73 Z" fill="#ffffff" stroke="#7c2d12" stroke-width="1.6"/>`;
case 'wink':
return `<path d="M50 74 Q60 81 70 73" ${FN} stroke="#7c2d12" stroke-width="2.4" ${LR}/>`;
case 'focused':
return `<path d="M52 75 Q60 74 68 75" ${FN} stroke="#7c2d12" stroke-width="2.2" ${LR}/>`;
case 'surprised':
return `<ellipse cx="60" cy="76" rx="5" ry="6" fill="#7c2d12"/>`;
case 'confident':
return `<path d="M51 74 Q61 79 70 72" ${FN} stroke="#7c2d12" stroke-width="2.4" ${LR}/>`;
default:
return `<path d="M50 73 Q60 81 70 73" ${FN} stroke="#7c2d12" stroke-width="2.4" ${LR}/>`;
}
}
function renderShirt(a: AvatarPackEntry): string {
const cA = a.shirtA ?? '#2563eb';
const cB = a.shirtB ?? '#ffffff';
let base = `<path d="M18 122 C20 96 36 88 60 88 C84 88 100 96 102 122 Z" fill="${cA}"/>`;
if (a.shirt === 'stripe_v') {
base += `<g fill="${cB}" opacity="0.9"><rect x="34" y="92" width="10" height="30"/><rect x="55" y="89" width="10" height="33"/><rect x="76" y="92" width="10" height="30"/></g>`;
} else if (a.shirt === 'stripe_h') {
base += `<g fill="${cB}"><rect x="24" y="99" width="72" height="5"/><rect x="20" y="109" width="80" height="5"/></g>`;
} else if (a.shirt === 'checker') {
base += `<g fill="${cB}"><rect x="34" y="94" width="12" height="12"/><rect x="58" y="94" width="12" height="12"/><rect x="46" y="106" width="12" height="12"/><rect x="70" y="106" width="12" height="12"/></g>`;
} else if (a.shirt === 'suit') {
base += `<path d="M49 89 L60 112 L71 89 Z" fill="${cB}"/>`;
} else if (a.shirt === 'scarf_shirt') {
base += `<rect x="36" y="87" width="48" height="12" rx="6" fill="${cA}"/><rect x="45" y="87" width="8" height="12" fill="${cB}"/><rect x="67" y="87" width="8" height="12" fill="${cB}"/>`;
} else {
base += `<path d="M47 88 Q60 99 73 88" ${FN} stroke="${cB}" stroke-width="3.5" ${LR}/>`;
}
if (a.num) {
base += `<circle cx="81" cy="107" r="9.5" fill="rgba(15,23,42,0.55)"/><text x="81" y="111" text-anchor="middle" font-family="system-ui,sans-serif" font-size="9.5" font-weight="900" fill="#ffffff">${a.num}</text>`;
}
return base;
}
function renderAnimalSvg(a: AvatarPackEntry): string {
const fA = a.furA ?? '#f97316';
const fB = a.furB ?? '#fff7ed';
const nose = a.nose ?? '#18181b';
const sp = a.species ?? 'fox';
let ears = '';
let face = '';
if (sp === 'fox' || sp === 'cat' || sp === 'wolf' || sp === 'tiger' || sp === 'raccoon') {
ears = `<polygon points="28,48 35,16 54,36" fill="${fA}"/><polygon points="92,48 85,16 66,36" fill="${fA}"/><polygon points="33,43 37,23 49,36" fill="${fB}"/><polygon points="87,43 83,23 71,36" fill="${fB}"/>`;
} else if (sp === 'bunny') {
ears = `<ellipse cx="44" cy="24" rx="9" ry="22" fill="${fA}"/><ellipse cx="76" cy="24" rx="9" ry="22" fill="${fA}"/><ellipse cx="44" cy="25" rx="4.5" ry="15" fill="${fB}"/><ellipse cx="76" cy="25" rx="4.5" ry="15" fill="${fB}"/>`;
} else if (sp === 'bear' || sp === 'panda' || sp === 'koala' || sp === 'lion' || sp === 'hamster' || sp === 'monkey') {
const earCol = sp === 'panda' ? '#18181b' : fA;
const earR = sp === 'koala' ? 16 : 12;
ears = `<circle cx="33" cy="34" r="${earR}" fill="${earCol}"/><circle cx="87" cy="34" r="${earR}" fill="${earCol}"/><circle cx="33" cy="34" r="${earR * 0.52}" fill="${fB}" opacity="0.7"/><circle cx="87" cy="34" r="${earR * 0.52}" fill="${fB}" opacity="0.7"/>`;
if (sp === 'lion') {
ears = `<circle cx="60" cy="60" r="39" fill="${fB}"/>` + ears;
}
} else if (sp === 'dog') {
ears = `<ellipse cx="27" cy="58" rx="10" ry="20" transform="rotate(14 27 58)" fill="${fA}"/><ellipse cx="93" cy="58" rx="10" ry="20" transform="rotate(-14 93 58)" fill="${fA}"/>`;
} else if (sp === 'deer') {
ears = `<path d="M40 30 L32 12 M36 20 L27 18 M80 30 L88 12 M84 20 L93 18" stroke="#78350f" stroke-width="4" ${LR}/><ellipse cx="32" cy="40" rx="9" ry="5" fill="${fA}"/><ellipse cx="88" cy="40" rx="9" ry="5" fill="${fA}"/>`;
} else if (sp === 'unicorn') {
ears = `<polygon points="54,32 60,7 66,32" fill="#facc15" stroke="#d97706" stroke-width="1.5"/><polygon points="34,42 38,22 49,35" fill="${fA}"/><polygon points="86,42 82,22 71,35" fill="${fA}"/>`;
} else if (sp === 'dragon') {
ears = `<polygon points="34,36 24,14 44,28" fill="#facc15"/><polygon points="86,36 96,14 76,28" fill="#facc15"/>`;
} else if (sp === 'frog') {
ears = `<circle cx="42" cy="34" r="12" fill="${fA}"/><circle cx="78" cy="34" r="12" fill="${fA}"/>`;
}
face += `<ellipse cx="60" cy="62" rx="31" ry="28" fill="${fA}"/>`;
if (sp === 'panda' || sp === 'raccoon') {
face += `<ellipse cx="46" cy="58" rx="10" ry="8" transform="rotate(-15 46 58)" fill="${fB}"/><ellipse cx="74" cy="58" rx="10" ry="8" transform="rotate(15 74 58)" fill="${fB}"/>`;
}
if (sp === 'penguin' || sp === 'owl') {
face += `<ellipse cx="60" cy="68" rx="22" ry="19" fill="${fB}"/>`;
} else if (sp === 'fox' || sp === 'wolf') {
face += `<path d="M31 66 Q45 64 60 76 Q75 64 89 66 C85 82 74 90 60 90 C46 90 35 82 31 66 Z" fill="${fB}"/>`;
} else {
face += `<ellipse cx="60" cy="72" rx="15" ry="11" fill="${fB}"/>`;
}
const eyeY = sp === 'frog' ? 34 : 58;
face += `<circle cx="46" cy="${eyeY}" r="4.5" fill="#0f172a"/><circle cx="74" cy="${eyeY}" r="4.5" fill="#0f172a"/>`;
face += `<circle cx="47.5" cy="${eyeY - 1.5}" r="1.6" fill="#ffffff"/><circle cx="75.5" cy="${eyeY - 1.5}" r="1.6" fill="#ffffff"/>`;
if (sp === 'bird' || sp === 'penguin' || sp === 'owl') {
face += `<polygon points="53,66 67,66 60,76" fill="${nose}"/>`;
} else {
face += `<ellipse cx="60" cy="69" rx="5.5" ry="3.8" fill="${nose}"/>`;
face += `<path d="M52 76 Q60 82 68 76" ${FN} stroke="${nose}" stroke-width="2" ${LR}/>`;
}
face += `<circle cx="37" cy="68" r="4" fill="#fb7185" opacity="0.38"/><circle cx="83" cy="68" r="4" fill="#fb7185" opacity="0.38"/>`;
const body = `<path d="M24 122 C26 98 40 90 60 90 C80 90 94 98 96 122 Z" fill="${fA}"/><ellipse cx="60" cy="108" rx="16" ry="14" fill="${fB}" opacity="0.85"/>`;
const scarf = a.acc === 'scarf' ? `<rect x="36" y="87" width="48" height="10" rx="5" fill="#ef4444"/><rect x="68" y="92" width="10" height="18" rx="4" fill="#dc2626"/>` : '';
return body + ears + face + scarf + renderAccessory(a.acc ?? 'none');
}
function renderRobotSvg(a: AvatarPackEntry): string {
return `
<path d="M22 122 C24 98 38 90 60 90 C82 90 96 98 98 122 Z" fill="${a.shirtA ?? '#64748b'}"/>
<line x1="60" y1="24" x2="60" y2="11" stroke="#cbd5e1" stroke-width="3.5" ${LR}/>
<circle cx="60" cy="10" r="5" fill="#22d3ee"/>
<rect x="28" y="26" width="64" height="58" rx="18" fill="#e2e8f0" stroke="#94a3b8" stroke-width="2"/>
<rect x="35" y="38" width="50" height="26" rx="10" fill="#0f172a"/>
<circle cx="48" cy="51" r="6" fill="#22d3ee"/><circle cx="72" cy="51" r="6" fill="#22d3ee"/>
<circle cx="50" cy="49" r="2" fill="#ffffff"/><circle cx="74" cy="49" r="2" fill="#ffffff"/>
<rect x="46" y="71" width="28" height="6" rx="3" fill="#38bdf8"/>
`;
}
export function renderAvatarPackDataUri(id: string): string {
const cached = SVG_CACHE.get(id);
if (cached) return cached;
const a = PACK_MAP.get(id);
if (!a) return '';
const [bg1, bg2] = a.bg;
let inner = '';
if (a.kind === 'animal') {
inner = renderAnimalSvg(a);
} else if (a.kind === 'robot') {
inner = renderRobotSvg(a);
} else {
const skin = a.skin ?? '#f2c7a5';
const hair = a.hair ?? 'short_neat';
const hairColor = a.hairColor ?? '#27201a';
const expr = a.expr ?? 'smile';
const leftEye = expr === 'wink'
? `<path d="M43 56 Q48 52 53 56" ${FN} stroke="#18181b" stroke-width="2.4" ${LR}/>`
: `<circle cx="48" cy="56" r="3.4" fill="#18181b"/><circle cx="49.2" cy="54.8" r="1.2" fill="#ffffff"/>`;
inner = `
${renderHairBack(hair, hairColor)}
${renderShirt(a)}
<rect x="52" y="79" width="16" height="14" rx="6" fill="${skin}"/>
<circle cx="32" cy="58" r="6" fill="${skin}"/>
<circle cx="88" cy="58" r="6" fill="${skin}"/>
<rect x="33" y="28" width="54" height="58" rx="25" fill="${skin}"/>
<circle cx="42" cy="64" r="4.5" fill="#fb7185" opacity="0.22"/>
<circle cx="78" cy="64" r="4.5" fill="#fb7185" opacity="0.22"/>
<path d="M42 49 Q48 46 54 49" ${FN} stroke="${hairColor}" stroke-width="2.3" ${LR}/>
<path d="M66 49 Q72 46 78 49" ${FN} stroke="${hairColor}" stroke-width="2.3" ${LR}/>
${leftEye}
<circle cx="72" cy="56" r="3.4" fill="#18181b"/><circle cx="73.2" cy="54.8" r="1.2" fill="#ffffff"/>
<path d="M60 56 L58.5 64 Q60 66 62 64" ${FN} stroke="#b07c58" stroke-width="1.6" ${LR}/>
${renderBeard(a.beard ?? 'none', hairColor)}
${renderMouth(expr)}
${renderHairFront(hair, hairColor)}
${renderAccessory(a.acc ?? 'none')}
`;
}
const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="${bg1}"/><stop offset="100%" stop-color="${bg2}"/></linearGradient><radialGradient id="s" cx="30%" cy="20%" r="65%"><stop offset="0%" stop-color="#ffffff" stop-opacity="0.28"/><stop offset="100%" stop-color="#ffffff" stop-opacity="0"/></radialGradient></defs><rect width="120" height="120" fill="url(#g)"/><circle cx="60" cy="60" r="60" fill="url(#s)"/>${inner}</svg>`;
const uri = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
SVG_CACHE.set(id, uri);
return uri;
}
