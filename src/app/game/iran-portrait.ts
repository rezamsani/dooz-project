export type PortraitEra = 'ancient' | 'epic' | 'medieval' | 'modern';
export type Headwear = keyof typeof HEADWEAR | 'simurgh' | 'horse';

export interface IranPortrait {
  readonly era: PortraitEra;
  readonly headwear: Headwear;
  readonly variation: number;
}

const PALETTES = [
  ['#173d3a', '#3e967f', '#f0d39a'],
  ['#6b2337', '#d06579', '#ffe1a0'],
  ['#232f52', '#506a9e', '#e4ba70'],
  ['#4c311f', '#aa6d39', '#f9d49e'],
  ['#34264d', '#9c79b6', '#ece7d7'],
  ['#22505d', '#68a7b5', '#f9cab0'],
  ['#6b3b24', '#c48259', '#eed79f'],
  ['#344836', '#839c58', '#eddd9f'],
  ['#45242e', '#c84d51', '#eac283'],
  ['#193452', '#3e89b9', '#fdca70'],
] as const;

const ERA_MARKS: Record<PortraitEra, string> = {
  ancient: 'M12 32h96M19 32v57m82-57v57M14 40h10m72 0h10M14 84h10m72 0h10',
  epic: 'M9 29l13-10 13 10-13 10zM85 29l13-10 13 10-13 10zM11 70l9-8 9 8-9 8zM91 70l9-8 9 8-9 8z',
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
  longhair: '<path d="M37 39q6-15 24-15 24 2 28 24l4 44-16-5 5-39q-18-2-26-10-10 12-17 13l4 35-16 7 4-40Z" fill="#392934"/>',
  band: '<path d="M32 40Q60 28 88 40L84 47Q60 37 36 47Z" fill="currentColor"/><path d="m55 39 5-6 5 6-5 5Z" fill="#fff1ce"/>',
  archer: '<path d="M32 42q28-13 56 0l-3 8q-25-10-50 0Z" fill="currentColor"/><path d="M96 45q23 20 0 41Zm0 20h19m-4-4 4 4-4 4" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linejoin="round"/>',
  mason: '<path d="M32 43q28-17 56 0l-2 7q-25-12-52 0Z" fill="#e1bb91"/><path d="m100 69-11 24m4-25 16 7m-17 2 14 6" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"/>',
  smith: '<path d="M30 43q30-12 60 0v7q-30-10-60 0Z" fill="#a84943"/><path d="m91 98 11-27m-9-5 19 8-4 8-19-8Z" stroke="#432b30" stroke-width="2" fill="currentColor"/>',
  helm: '<path d="M29 52V42Q32 24 60 17Q88 24 91 42v10l-12-5H41Z" fill="currentColor"/><path d="M37 39h46M48 42l12-20 12 20M58 44v13" stroke="#573621" stroke-width="3" fill="none"/>',
  shieldhelm: '<path d="M29 49q0-24 31-31 31 7 31 31l-13-5H42Z" fill="currentColor"/><path d="M36 40q24-9 48 0M59 22v18" fill="none" stroke="#744357" stroke-width="2"/><path d="M91 67l15 5v10q0 12-15 17-15-5-15-17V72Z" fill="#932c4d" stroke="currentColor" stroke-width="2"/><path d="m86 82 5-7 5 7-5 7Z" fill="currentColor"/>',
  leopard: '<path d="M30 43l-3-15 17 4q16-10 32 0l17-4-3 15-12 5H42Z" fill="#dca653"/><path d="M36 35h5m8-1 4 2m10-4 5 2m10 1h5M41 43h5m28 0h5" stroke="#512d25" stroke-width="4" stroke-linecap="round"/>',
  feather: '<path d="M32 41q28-14 56 0l-3 8q-25-10-50 0Z" fill="currentColor"/><path d="M66 38q5-23 23-25-1 17-23 25Z" fill="#fff1ca"/><path d="m66 39 16-18" stroke="#835d35" stroke-width="2"/>',
  veil: '<path d="M27 86V55q0-30 33-34 34 4 34 34l5 43-19-9-5-42q-15-12-30 0l-5 44Z" fill="currentColor"/><path d="M32 63q0-29 28-33 24 4 28 26M32 86l8-21m42 1 7 24" fill="none" stroke="#fff1ce" stroke-width="2" opacity=".7"/>',
  diadem: '<path d="M33 42l-2-15 17 9 12-15 12 15 17-9-2 15Z" fill="currentColor"/><path d="m55 37 5-6 5 6-5 5Z" fill="#a94052"/>',
  achaemenid: '<path d="M34 42V23h8v-7h9v7h7v-7h9v7h8v-7h9v26Z" fill="currentColor"/><path d="M34 33h50m-43-6v10m9-10v10m10-10v10m10-10v10m9-10v10" stroke="#795333" stroke-width="2"/>',
  parthian: '<path d="M33 46q-1-24 27-27 28 3 27 27-26-10-54 0Z" fill="currentColor"/><path d="M38 40q22-10 44 0M48 30l-5 15m30-15 5 15" stroke="#67464b" stroke-width="2" fill="none"/>',
  sasanian: '<path d="M30 43l7-21 10 11 8-10h10l8 10 10-11 7 21Z" fill="currentColor"/><circle cx="60" cy="21" r="11" fill="currentColor" stroke="#765633" stroke-width="2"/><path d="M34 42h52" stroke="#765633" stroke-width="3"/>',
  turban: '<path d="M28 43q-2-15 16-19 18-13 39 3 12 5 8 16-31-8-63 0Z" fill="currentColor"/><path d="M32 36q22-12 49 1M45 27q19-7 36 2m-25 7 8-10" fill="none" stroke="#75543c" stroke-width="2"/>',
  safavid: '<path d="m55 36 2-23h6l6 23Z" fill="#ba3348"/><path d="M30 43q-2-14 15-17h30q17 3 15 17-30-8-60 0Z" fill="currentColor"/><path d="m35 36 19-4 29 5" stroke="#795333" fill="none" stroke-width="2"/>',
  qajar: '<path d="M34 44l4-22q18-10 44 0l5 22q-27-7-53 0Z" fill="#382436"/><path d="m56 33 4-9 5 9-5 6Z" fill="currentColor"/>',
  cap: '<path d="M29 41q4-17 30-19 26 1 31 16l-25 6Z" fill="#443431"/><path d="M56 42q22 0 41-4-10 12-41 4Z" fill="currentColor"/>',
  glasses: '<path d="M39 54h17v9H39zm25 0h17v9H64zm-8 3h8" fill="none" stroke="#463337" stroke-width="2.5" stroke-linejoin="round"/>',
};

const SIMURGH = '<path d="M53 74C27 70 15 50 12 30c17 16 26 12 41 30-8-18-11-25-10-38 12 16 17 29 18 42 13-27 24-36 45-39-5 19-15 36-35 47l20 12-20-4 11 16-19-10-6 15-6-22Z" fill="currentColor"/><path d="M55 73q-7-16 4-24 8-5 16 2l9 1-9 5q-5 16-20 24Z" fill="#d66049"/><path d="M21 42q12 19 34 30m46-38Q85 61 66 72" fill="none" stroke="#8c4a26" stroke-width="2.5"/><circle cx="70" cy="53" r="2" fill="#382436"/>';
const RAKHSH = '<path d="M40 104l1-29-12-9 5-12 14-9 6-22 7 12L73 21l4 15q14 6 16 21l5 47Z" fill="#d79562"/><path d="M65 39l11-8q17 8 18 23l7 51H82L72 68Z" fill="#412b30"/><path d="M48 72q14 2 28-11l7 9q-13 12-35 11Z" fill="currentColor"/><circle cx="60" cy="51" r="2.5" fill="#382436"/>';
const CACHE = new Map<string, string>();

export function iranPortraitUrl({ era, headwear, variation }: IranPortrait): string {
  const key = `${era}:${headwear}:${variation}`;
  const cached = CACHE.get(key);
  if (cached) return cached;

  const [ink, robe, gold] = PALETTES[variation % PALETTES.length];
  const skin = ['#dba078', '#bb7b55', '#efbe97', '#ca8c6b'][variation % 4];
  const hair = headwear === 'feather' ? '#e5ddd3' : ['#3d292d', '#563637', '#2f2530'][variation % 3];
  const eyeGap = 47 + variation % 4;
  const beard = headwear !== 'veil' && headwear !== 'glasses' && headwear !== 'longhair'
    && (era === 'ancient' || era === 'medieval' || (era === 'epic' && variation !== 0 && variation % 3 === 0))
    ? `<path d="M39 62q6 15 14 10l7-5 7 5q8 5 14-10v10q-8 17-21 19-13-2-21-19Z" fill="${hair}"/>`
    : '<path d="M54 72q6 3 12 0" fill="none" stroke="#8b4946" stroke-width="2" stroke-linecap="round"/>';
  const human = headwear === 'simurgh' || headwear === 'horse' ? '' : `
    <path d="M14 120q7-29 38-35h16q31 6 38 35Z" fill="${robe}"/>
    <path d="m40 91 20 24 20-24m-55 17 13 12m57-12-13 12" fill="none" stroke="${gold}" stroke-width="3"/>
    <path d="M31 70V48q0-24 29-24t29 24v24Z" fill="${hair}"/>
    <path d="M38 45q0-14 22-14t22 14v15q0 17-22 25-22-8-22-25Z" fill="${skin}"/>
    <path d="M37 49V42q2-12 15-14l26 7 6 11q-15-2-23-9-8 10-24 12Z" fill="${hair}"/>
    <path d="M${eyeGap - 4} 51h8m${112 - 2 * eyeGap} 0h8M60 56l-2 9h4" fill="none" stroke="${hair}" stroke-width="1.7" stroke-linecap="round"/>
    <circle cx="${eyeGap}" cy="56" r="2.1" fill="#36252a"/><circle cx="${120 - eyeGap}" cy="56" r="2.1" fill="#36252a"/>
    ${beard}${HEADWEAR[headwear]}`;
  const art = headwear === 'simurgh' ? SIMURGH : headwear === 'horse' ? RAKHSH : human;
  const figureMark = FIGURE_MARKS[era]?.[variation];
  const mark = figureMark
    ? `<circle cx="98" cy="99" r="17" fill="${ink}"/><path d="${figureMark}" fill="none" stroke="${gold}" stroke-width="2" stroke-linejoin="round"/>`
    : '';
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120" color="${gold}">
    <rect width="120" height="120" fill="${ink}"/>
    <circle cx="60" cy="59" r="49" fill="${robe}" opacity=".28"/>
    <path d="${ERA_MARKS[era]}" fill="none" stroke="${gold}" opacity=".4" stroke-width="1.5"/>
    ${art}${mark}
    <circle cx="60" cy="60" r="55" fill="none" stroke="${gold}" opacity=".62" stroke-width="1.4"/>
  </svg>`;
  const uri = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  CACHE.set(key, uri);
  return uri;
}
