export type PortraitEra = 'ancient' | 'epic' | 'medieval' | 'modern';
export type Headwear = keyof typeof HEADWEAR | 'simurgh' | 'horse';

export interface IranPortrait {
  readonly era: PortraitEra;
  readonly headwear: Headwear;
  readonly variation: number;
}

const PALETTES = [
  ['#102c2a', '#2c7e6a', '#f2cf88'],
  ['#511829', '#b84f67', '#ffdca0'],
  ['#182342', '#425e94', '#e8be74'],
  ['#3c2516', '#9a5f32', '#fbd49c'],
  ['#281c3e', '#7e609f', '#efe6d0'],
  ['#153d49', '#498b9b', '#f9c8ad'],
  ['#552c19', '#b57147', '#f0d69c'],
  ['#263829', '#6c8747', '#eedb9a'],
  ['#391a24', '#b44047', '#edc180'],
  ['#132944', '#3176a8', '#fdca70'],
] as const;

const SKINS = [
  ['#e2ab83', '#b87b54', '#f4cbb0'],
  ['#c48660', '#965c3b', '#dca37e'],
  ['#f0c39f', '#c78f69', '#fce0c9'],
  ['#d29572', '#a36848', '#e8b496'],
] as const;

const HAIRS = [
  ['#2c1d22', '#4c343a'],
  ['#422628', '#684143'],
  ['#1f1924', '#393044'],
] as const;

const ERA_MARKS: Record<PortraitEra, string> = {
  ancient: 'M12 31h96M19 31v58m82-58v58M14 39h10m72 0h10M14 84h10m72 0h10',
  epic: 'M9 28l13-10 13 10-13 10zM85 28l13-10 13 10-13 10zM11 70l9-8 9 8-9 8zM91 70l9-8 9 8-9 8z',
  medieval: 'M14 88V49Q14 31 60 11Q106 31 106 49v39M21 87V51Q21 35 60 18Q99 35 99 51v36',
  modern: 'M15 94V42l45-17 45 17v52M23 92V48l37-14 37 14v44',
};

const BOOK = 'M84 91q8-4 14 0 6-4 14 0v12q-8-4-14 0-6-4-14 0Zm14 0v12';
const ART = 'M87 102l19-16 5 5-19 16-8 2Zm16-13 5 5';
const MUSIC = 'M96 105V89l14-4v16m-14 4c-6-3-14 1-10 5 3 3 10 0 10-5Zm14-4c-6-3-14 1-10 5 3 3 10 0 10-5Z';
const FIGURE_MARKS: Partial<Record<PortraitEra, Readonly<Record<number, string>>>> = {
  medieval: { 1: BOOK, 2: BOOK, 3: 'M87 100a10 10 0 1 1 20 0 10 10 0 1 1-20 0Zm10-9v18m-9-9h18', 5: BOOK, 7: BOOK, 9: BOOK, 10: BOOK, 11: BOOK, 13: ART, 17: ART },
  modern: { 3: ART, 4: BOOK, 6: BOOK, 8: BOOK, 12: BOOK, 15: ART, 18: MUSIC, 19: MUSIC, 20: 'M85 91h19v14H85Zm19 5 9-5v14l-9-4', 21: ART, 22: 'M86 106l12-21 12 21Zm6-10h12m-6-10v20', 23: 'M88 105l7-21 7 11 8 10-11-3-4 7Z', 24: ART },
};

const HEADWEAR = {
  bare: '',
  longhair:
    '<path d="M35 39q6-18 25-18 24 2 29 25l5 48-17-6 5-41q-18-3-26-11-10 13-18 14l4 37-16 7 4-42Z" fill="url(#hair)"/><path d="M40 36q18-11 39 2" fill="none" stroke="#fff" stroke-opacity=".14" stroke-width="1.5" stroke-linecap="round"/>',
  band:
    '<path d="M31 40Q60 27 89 40L85 48Q60 36 35 48Z" fill="url(#gold)" stroke="#6c4922" stroke-width=".8"/><path d="M34 42q26-9 52 0" fill="none" stroke="#fff6d6" stroke-opacity=".55" stroke-width="1.2"/><path d="m55 38 5-6 5 6-5 6Z" fill="#ba3348" stroke="#fff2c9" stroke-width=".7"/>',
  archer:
    '<path d="M32 42q28-14 56 0l-3 8q-25-10-50 0Z" fill="url(#gold)" stroke="#6c4922" stroke-width=".8"/><path d="M97 44q22 21 0 43Zm0 21h18m-4-4 4 4-4 4" fill="none" stroke="url(#gold)" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"/>',
  mason:
    '<path d="M32 43q28-17 56 0l-2 7q-25-12-52 0Z" fill="#e6c49a" stroke="#85633e" stroke-width=".8"/><path d="m100 69-11 24m4-25 16 7m-17 2 14 6" fill="none" stroke="url(#gold)" stroke-width="3" stroke-linecap="round"/>',
  smith:
    '<path d="M30 43q30-12 60 0v7q-30-10-60 0Z" fill="#a83d39" stroke="#5c1e1c" stroke-width=".8"/><path d="M34 44q26-8 52 0" fill="none" stroke="#ffcabd" stroke-opacity=".4" stroke-width="1.1"/><path d="m91 98 11-27m-9-5 19 8-4 8-19-8Z" stroke="#432b30" stroke-width="1.8" fill="url(#gold)"/>',
  helm:
    '<path d="M29 53V41Q32 23 60 15Q88 23 91 41v12l-13-6H42Z" fill="url(#steel)" stroke="#3e4b5a" stroke-width="1"/><path d="M35 39h50M48 41l12-22 12 22M58 43v14" stroke="url(#gold)" stroke-width="2.6" stroke-linecap="round" fill="none"/><path d="M42 25q18-9 36 0" fill="none" stroke="#fff" stroke-opacity=".38" stroke-width="1.4" stroke-linecap="round"/>',
  shieldhelm:
    '<path d="M29 49q0-24 31-32 31 8 31 32l-13-5H42Z" fill="url(#steel)" stroke="#3e4b5a" stroke-width="1"/><path d="M36 40q24-9 48 0M60 19v20" fill="none" stroke="url(#gold)" stroke-width="2"/><path d="M91 66l15 5v11q0 12-15 17-15-5-15-17V71Z" fill="#8f2747" stroke="url(#gold)" stroke-width="1.8"/><path d="m86 81 5-7 5 7-5 7Z" fill="url(#gold)"/>',
  leopard:
    '<path d="M29 44l-3-16 18 4q16-10 32 0l18-4-3 16-13 5H42Z" fill="url(#gold)" stroke="#683d20" stroke-width="1"/><path d="M36 34h5m8-1 4 2m10-4 5 2m10 1h5M41 43h5m28 0h5" stroke="#4a2820" stroke-width="3.4" stroke-linecap="round"/><circle cx="43" cy="27" r="2.2" fill="#4a2820"/><circle cx="77" cy="27" r="2.2" fill="#4a2820"/>',
  feather:
    '<path d="M32 41q28-14 56 0l-3 8q-25-10-50 0Z" fill="url(#gold)" stroke="#6c4922" stroke-width=".8"/><path d="M66 38q5-24 25-26-2 18-25 26Z" fill="#fff4d4" stroke="#b99862" stroke-width=".8"/><path d="m66 39 17-19" stroke="#8c6238" stroke-width="1.8" stroke-linecap="round"/>',
  veil:
    '<path d="M26 88V55q0-31 34-35 35 4 35 35l5 44-20-9-5-43q-15-12-30 0l-5 45Z" fill="url(#robe)" stroke="#16202b" stroke-opacity=".28" stroke-width="1"/><path d="M31 63q0-30 29-34 24 4 29 27M32 86l8-21m42 1 7 24" fill="none" stroke="url(#gold)" stroke-width="1.8" opacity=".82" stroke-linecap="round"/>',
  diadem:
    '<path d="M33 42l-2-16 17 10 12-16 12 16 17-10-2 16Z" fill="url(#gold)" stroke="#704a1e" stroke-width=".9"/><path d="M36 39h48" stroke="#fff4cc" stroke-opacity=".5" stroke-width="1.2"/><path d="m55 36 5-7 5 7-5 6Z" fill="#ba3348" stroke="#fff2c9" stroke-width=".6"/>',
  achaemenid:
    '<path d="M34 42V22h8v-7h9v7h7v-7h9v7h8v-7h9v27Z" fill="url(#gold)" stroke="#6b4720" stroke-width=".9"/><path d="M34 33h50m-43-6v10m9-10v10m10-10v10m10-10v10m9-10v10" stroke="#704a25" stroke-width="1.8"/><circle cx="60" cy="27" r="2.2" fill="#2d9d96"/>',
  parthian:
    '<path d="M32 46q-1-25 28-28 29 3 28 28-27-10-56 0Z" fill="url(#gold)" stroke="#6a4622" stroke-width=".9"/><path d="M38 40q22-10 44 0M48 30l-5 15m30-15 5 15" stroke="#5d383c" stroke-width="1.8" fill="none"/><circle cx="60" cy="28" r="2.8" fill="#ba3348" stroke="#fff3cf" stroke-width=".6"/>',
  sasanian:
    '<path d="M30 43l7-21 10 11 8-10h10l8 10 10-11 7 21Z" fill="url(#gold)" stroke="#6a4622" stroke-width=".9"/><circle cx="60" cy="20" r="11" fill="url(#gold)" stroke="#6a4622" stroke-width="1.6"/><path d="M54 16q6-5 12 0" fill="none" stroke="#fff6d6" stroke-opacity=".7" stroke-width="1.4" stroke-linecap="round"/><path d="M34 42h52" stroke="#6a4622" stroke-width="2.6"/><circle cx="60" cy="36" r="2.4" fill="#2d9d96"/>',
  turban:
    '<path d="M27 43q-2-16 17-20 18-13 40 3 12 5 8 17-32-8-65 0Z" fill="#f3ebd9" stroke="#99876b" stroke-width=".9"/><path d="M32 36q22-12 49 1M45 27q19-7 36 2m-25 7 8-10" fill="none" stroke="url(#gold)" stroke-width="1.8" stroke-linecap="round"/><circle cx="61" cy="31" r="2.3" fill="#2d9d96"/>',
  safavid:
    '<path d="m55 36 2-24h6l6 24Z" fill="#ba3348" stroke="#6d1c29" stroke-width=".8"/><path d="M29 43q-2-15 16-18h30q18 3 16 18-31-8-62 0Z" fill="#f4ecd8" stroke="#99876b" stroke-width=".9"/><path d="m35 36 19-4 29 5" stroke="url(#gold)" fill="none" stroke-width="2" stroke-linecap="round"/>',
  qajar:
    '<path d="M34 44l4-23q18-10 44 0l5 23q-27-7-53 0Z" fill="url(#hair)" stroke="#1b141c" stroke-width=".9"/><path d="m55 32 5-10 5 10-5 7Z" fill="url(#gold)" stroke="#fff4cc" stroke-width=".6"/>',
  cap:
    '<path d="M29 41q4-17 30-19 26 1 31 16l-25 6Z" fill="#3a2d2c" stroke="#1e1718" stroke-width=".9"/><path d="M56 42q22 0 41-4-10 12-41 4Z" fill="url(#gold)" stroke="#6a4722" stroke-width=".7"/>',
  glasses:
    '<path d="M38 53h18v10H38zm26 0h18v10H64zm-8 3h8" fill="#ffffff" fill-opacity=".12" stroke="url(#gold)" stroke-width="2.2" stroke-linejoin="round"/>',
};

const SIMURGH =
  '<path d="M53 74C27 70 15 50 12 30c17 16 26 12 41 30-8-18-11-25-10-38 12 16 17 29 18 42 13-27 24-36 45-39-5 19-15 36-35 47l20 12-20-4 11 16-19-10-6 15-6-22Z" fill="url(#gold)" stroke="#7a451c" stroke-width="1"/><path d="M55 73q-7-16 4-24 8-5 16 2l9 1-9 5q-5 16-20 24Z" fill="#c94b3b" stroke="#75251c" stroke-width=".8"/><path d="M21 42q12 19 34 30m46-38Q85 61 66 72" fill="none" stroke="#85431f" stroke-width="2.2" stroke-linecap="round"/><circle cx="70" cy="53" r="2.4" fill="#fff8e3"/><circle cx="70.4" cy="53" r="1.3" fill="#23161a"/>';

const RAKHSH =
  '<path d="M40 105l1-30-12-9 5-12 14-9 6-23 7 13L73 20l4 16q14 6 16 21l5 48Z" fill="url(#chestnut)" stroke="#69381c" stroke-width="1"/><path d="M65 39l11-8q17 8 18 23l7 51H82L72 68Z" fill="url(#hair)"/><path d="M47 72q14 2 29-11l7 9q-13 12-36 11Z" fill="url(#gold)" stroke="#6c451e" stroke-width=".8"/><circle cx="60" cy="51" r="2.8" fill="#fff7e2"/><circle cx="60.4" cy="51" r="1.5" fill="#24161a"/>';

const CACHE = new Map<string, string>();

export function iranPortraitUrl({ era, headwear, variation }: IranPortrait): string {
  const key = `${era}:${headwear}:${variation}`;
  const cached = CACHE.get(key);
  if (cached) return cached;

  const [ink, robe, gold] = PALETTES[variation % PALETTES.length];
  const [skin, skinShade, skinHi] = SKINS[variation % SKINS.length];
  const [hairDark, hairHi] = headwear === 'feather' ? ['#d8cfc3', '#f5efe6'] : HAIRS[variation % HAIRS.length];
  const eyeGap = 47 + (variation % 4);
  const collarV = variation % 3;
  const hasBeard = headwear !== 'veil' && headwear !== 'glasses' && headwear !== 'longhair'
    && (era === 'ancient' || era === 'medieval' || (era === 'epic' && variation !== 0 && variation % 3 === 0));

  const beard = hasBeard
    ? `<path d="M38 62q6 16 14 11l8-5 8 5q8 5 14-11v11q-8 18-22 20-14-2-22-20Z" fill="url(#hair)"/><path d="M43 69q8 11 17 13 9-2 17-13" fill="none" stroke="${hairHi}" stroke-opacity=".35" stroke-width="1.3" stroke-linecap="round"/><path d="M55 72q5 2.5 10 0" fill="none" stroke="#7b3c3a" stroke-width="1.8" stroke-linecap="round"/>`
    : '<path d="M53 72q7 4 14 0" fill="none" stroke="#994b49" stroke-width="2.1" stroke-linecap="round"/><path d="M56 75q4 1.5 8 0" fill="none" stroke="#c87b74" stroke-opacity=".5" stroke-width="1" stroke-linecap="round"/>';

  const collarDetail = collarV === 0
    ? `<path d="m40 90 20 26 20-26" fill="none" stroke="url(#gold)" stroke-width="2.8" stroke-linejoin="round"/><circle cx="60" cy="107" r="3" fill="url(#gold)" stroke="#694218" stroke-width=".7"/>`
    : collarV === 1
    ? `<path d="M42 89q18 14 36 0l4 29H38Z" fill="${ink}" fill-opacity=".42"/><path d="M42 89q18 14 36 0" fill="none" stroke="url(#gold)" stroke-width="2.6"/><path d="M60 96v22" stroke="url(#gold)" stroke-width="1.8"/>`
    : `<path d="m38 91 22 22 22-22m-49 16 11 12m43-12-11 12" fill="none" stroke="url(#gold)" stroke-width="2.5" stroke-linecap="round"/>`;

  const ears = headwear === 'veil' || headwear === 'longhair'
    ? ''
    : `<ellipse cx="37" cy="59" rx="3.4" ry="5.5" fill="${skinShade}"/><ellipse cx="83" cy="59" rx="3.4" ry="5.5" fill="${skinShade}"/>`;

  const human = headwear === 'simurgh' || headwear === 'horse' ? '' : `
    <path d="M13 121q8-30 39-36h16q31 6 39 36Z" fill="url(#robe)"/>
    <path d="M21 120q10-20 26-26m39 26q-10-20-26-26" fill="none" stroke="#fff" stroke-opacity=".12" stroke-width="2"/>
    ${collarDetail}
    <path d="M50 78h20v14q-10 7-20 0Z" fill="${skinShade}"/>
    <path d="M51 79q9 7 18 0v4q-9 6-18 0Z" fill="#4f2918" fill-opacity=".28"/>
    ${ears}
    <path d="M30 70V48q0-25 30-25t30 25v24Z" fill="url(#hair)"/>
    <path d="M38 45q0-15 22-15t22 15v15q0 18-22 26-22-8-22-26Z" fill="url(#skin)"/>
    <ellipse cx="45" cy="64" rx="5.5" ry="3.2" fill="#e67e73" fill-opacity=".24"/>
    <ellipse cx="75" cy="64" rx="5.5" ry="3.2" fill="#e67e73" fill-opacity=".24"/>
    <path d="M37 49V41q2-12 15-14l26 7 6 12q-15-2-23-9-8 10-24 12Z" fill="url(#hair)"/>
    <path d="M44 33q15-6 31 2" fill="none" stroke="#fff" stroke-opacity=".16" stroke-width="1.3" stroke-linecap="round"/>
    <path d="M${eyeGap - 5} 51q4-2.5 9-.2m${103 - 2 * eyeGap} .2q5-2.3 9 .2" fill="none" stroke="${hairDark}" stroke-width="2" stroke-linecap="round"/>
    <ellipse cx="${eyeGap}" cy="56" rx="3.4" ry="2.5" fill="#fffaf3"/>
    <ellipse cx="${120 - eyeGap}" cy="56" rx="3.4" ry="2.5" fill="#fffaf3"/>
    <circle cx="${eyeGap}" cy="56" r="2.2" fill="#2c1c22"/>
    <circle cx="${120 - eyeGap}" cy="56" r="2.2" fill="#2c1c22"/>
    <circle cx="${eyeGap - 0.7}" cy="55.2" r="0.8" fill="#ffffff"/>
    <circle cx="${120 - eyeGap - 0.7}" cy="55.2" r="0.8" fill="#ffffff"/>
    <path d="M60 54v10q0 2.5-2.5 2.5" fill="none" stroke="${skinShade}" stroke-width="1.6" stroke-linecap="round"/>
    ${beard}${HEADWEAR[headwear]}`;

  const art = headwear === 'simurgh' ? SIMURGH : headwear === 'horse' ? RAKHSH : human;
  const figureMark = FIGURE_MARKS[era]?.[variation];
  const mark = figureMark
    ? `<circle cx="98" cy="99" r="17" fill="${ink}" stroke="url(#gold)" stroke-width="1.2"/><path d="${figureMark}" fill="none" stroke="url(#gold)" stroke-width="1.9" stroke-linejoin="round"/>`
    : '';

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120" color="${gold}">
    <defs>
      <radialGradient id="bg" cx="50%" cy="38%" r="68%">
        <stop offset="0%" stop-color="${robe}" stop-opacity=".55"/>
        <stop offset="65%" stop-color="${ink}"/>
        <stop offset="100%" stop-color="#0a1014"/>
      </radialGradient>
      <radialGradient id="halo" cx="50%" cy="46%" r="44%">
        <stop offset="0%" stop-color="${gold}" stop-opacity=".22"/>
        <stop offset="100%" stop-color="${gold}" stop-opacity="0"/>
      </radialGradient>
      <linearGradient id="skin" x1="30%" y1="10%" x2="70%" y2="95%">
        <stop offset="0%" stop-color="${skinHi}"/>
        <stop offset="55%" stop-color="${skin}"/>
        <stop offset="100%" stop-color="${skinShade}"/>
      </linearGradient>
      <linearGradient id="robe" x1="20%" y1="0%" x2="80%" y2="100%">
        <stop offset="0%" stop-color="${robe}"/>
        <stop offset="100%" stop-color="${ink}"/>
      </linearGradient>
      <linearGradient id="hair" x1="25%" y1="0%" x2="75%" y2="100%">
        <stop offset="0%" stop-color="${hairHi}"/>
        <stop offset="100%" stop-color="${hairDark}"/>
      </linearGradient>
      <linearGradient id="gold" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#fff1c1"/>
        <stop offset="52%" stop-color="${gold}"/>
        <stop offset="100%" stop-color="#9e6d2c"/>
      </linearGradient>
      <linearGradient id="steel" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#dce4ee"/>
        <stop offset="50%" stop-color="#8b9bae"/>
        <stop offset="100%" stop-color="#485666"/>
      </linearGradient>
      <linearGradient id="chestnut" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#ebb07c"/>
        <stop offset="55%" stop-color="#c47c49"/>
        <stop offset="100%" stop-color="#7c4424"/>
      </linearGradient>
    </defs>
    <rect width="120" height="120" fill="${ink}"/>
    <rect width="120" height="120" fill="url(#bg)"/>
    <circle cx="60" cy="56" r="46" fill="url(#halo)"/>
    <path d="${ERA_MARKS[era]}" fill="none" stroke="url(#gold)" opacity=".35" stroke-width="1.3"/>
    ${art}${mark}
    <circle cx="60" cy="60" r="56.5" fill="none" stroke="url(#gold)" opacity=".72" stroke-width="1.6"/>
    <circle cx="60" cy="60" r="53.5" fill="none" stroke="url(#gold)" opacity=".25" stroke-width=".7"/>
  </svg>`;

  const uri = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  CACHE.set(key, uri);
  return uri;
}
