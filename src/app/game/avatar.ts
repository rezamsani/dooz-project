import { LEGACY_PACK_IDS } from './avatar-pack-100';

const PORTRAIT_NAMES = {
  mint: 'آراد',
  rose: 'رها',
  lilac: 'مانی',
  peach: 'مهسا',
  svg_rookie: 'نیما',
  violet: 'آوا',
  sunny: 'فرناز',
  sky: 'ترانه',
  sage: 'آرمین',
  svg_sketch: 'شایان',
  svg_pixel: 'نیکا',
  svg_neon: 'یلدا',
  svg_samurai: 'کامران',
  svg_frostflame: 'سامان',
  svg_cosmos: 'تارا',
  svg_falcon: 'کیان',
} as const;

export type CartoonAvatar = keyof typeof PORTRAIT_NAMES;

export const STARTER_AVATARS = [
  'mint', 'rose', 'lilac', 'peach', 'svg_rookie', 'violet', 'sunny', 'sky', 'sage',
] as const satisfies readonly CartoonAvatar[];

export const RETIRED_AVATAR_ITEM_IDS = new Set(LEGACY_PACK_IDS.map((id) => `avatar:${id}`));
const REPLACEMENT_AVATARS = new Map<string, CartoonAvatar>(
  LEGACY_PACK_IDS.map((id, index) => [id, STARTER_AVATARS[index % STARTER_AVATARS.length]]),
);

export function builtInAvatarDetails(id: CartoonAvatar): { name: string; themeName: string } {
  return { name: PORTRAIT_NAMES[id], themeName: 'پرتره‌های کارتونی' };
}

function resolveCartoonAvatar(id: unknown): CartoonAvatar {
  if (typeof id !== 'string') return 'mint';
  return Object.hasOwn(PORTRAIT_NAMES, id) ? id as CartoonAvatar : REPLACEMENT_AVATARS.get(id) ?? 'mint';
}

export function cartoonAvatarUrl(id: string): string {
  return `avatars/portraits/${resolveCartoonAvatar(id)}.jpg`;
}

export interface PlayerAvatar {
  cartoon: CartoonAvatar;
  gravatarHash: string | null;
}

export function normalizeAvatar(raw: unknown): PlayerAvatar {
  const value = raw && typeof raw === 'object' ? raw as Record<string, unknown> : {};
  return {
    cartoon: resolveCartoonAvatar(value['cartoon']),
    gravatarHash: typeof value['gravatarHash'] === 'string' && /^[a-f0-9]{64}$/.test(value['gravatarHash']) ? value['gravatarHash'] : null,
  };
}

export function gravatarUrl(hash: string | null): string | null {
  return hash && /^[a-f0-9]{64}$/.test(hash) ? `https://www.gravatar.com/avatar/${hash}?s=256&d=404&r=g` : null;
}

export const MAX_CUSTOM_AVATAR_BYTES = 180_000;

export function isSafeCustomAvatarDataUrl(raw: unknown): raw is string {
  return (
    typeof raw === 'string' &&
    raw.length > 0 &&
    raw.length <= MAX_CUSTOM_AVATAR_BYTES &&
    /^data:image\/(?:jpeg|jpg|png|webp);base64,[A-Za-z0-9+/=]+$/i.test(raw)
  );
}

// SHA-256 also works on HTTP LAN previews where Web Crypto is unavailable.
// This identifier is only for avatar lookup, never for password storage.
export function hashGravatarEmail(email: string): string {
  const data = new TextEncoder().encode(email.trim().toLowerCase());
  const block = new Uint8Array(Math.ceil((data.length + 9) / 64) * 64);
  block.set(data); block[data.length] = 0x80;
  const view = new DataView(block.buffer);
  view.setUint32(block.length - 4, data.length * 8);
  const initial = [0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a, 0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19];
  const constants = [
    0x428a2f98,0x71374491,0xb5c0fbcf,0xe9b5dba5,0x3956c25b,0x59f111f1,0x923f82a4,0xab1c5ed5,
    0xd807aa98,0x12835b01,0x243185be,0x550c7dc3,0x72be5d74,0x80deb1fe,0x9bdc06a7,0xc19bf174,
    0xe49b69c1,0xefbe4786,0x0fc19dc6,0x240ca1cc,0x2de92c6f,0x4a7484aa,0x5cb0a9dc,0x76f988da,
    0x983e5152,0xa831c66d,0xb00327c8,0xbf597fc7,0xc6e00bf3,0xd5a79147,0x06ca6351,0x14292967,
    0x27b70a85,0x2e1b2138,0x4d2c6dfc,0x53380d13,0x650a7354,0x766a0abb,0x81c2c92e,0x92722c85,
    0xa2bfe8a1,0xa81a664b,0xc24b8b70,0xc76c51a3,0xd192e819,0xd6990624,0xf40e3585,0x106aa070,
    0x19a4c116,0x1e376c08,0x2748774c,0x34b0bcb5,0x391c0cb3,0x4ed8aa4a,0x5b9cca4f,0x682e6ff3,
    0x748f82ee,0x78a5636f,0x84c87814,0x8cc70208,0x90befffa,0xa4506ceb,0xbef9a3f7,0xc67178f2,
  ];
  const rotate = (x: number, n: number) => (x >>> n) | (x << (32 - n));
  const words = new Int32Array(64);
  for (let offset = 0; offset < block.length; offset += 64) {
    for (let i = 0; i < 16; i++) words[i] = view.getInt32(offset + i * 4);
    for (let i = 16; i < 64; i++) {
      const x = words[i-15], y = words[i-2];
      words[i] = words[i-16] + (rotate(x,7)^rotate(x,18)^(x>>>3)) + words[i-7] + (rotate(y,17)^rotate(y,19)^(y>>>10));
    }
    let [a,b,c,d,e,f,g,h] = initial;
    for (let i = 0; i < 64; i++) {
      const t1 = (h + (rotate(e,6)^rotate(e,11)^rotate(e,25)) + ((e&f)^(~e&g)) + constants[i] + words[i]) | 0;
      const t2 = ((rotate(a,2)^rotate(a,13)^rotate(a,22)) + ((a&b)^(a&c)^(b&c))) | 0;
      h=g; g=f; f=e; e=(d+t1)|0; d=c; c=b; b=a; a=(t1+t2)|0;
    }
    [a,b,c,d,e,f,g,h].forEach((n,i) => { initial[i] = (initial[i]+n)|0; });
  }
  return initial.map(n => (n>>>0).toString(16).padStart(8,'0')).join('');
}
