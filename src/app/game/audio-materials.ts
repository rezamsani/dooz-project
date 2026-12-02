export const PIECE_SOUNDS = {
  wood: 'چوبی',
  soft: 'آرام',
  santur: 'طنین سنتور',
  stone: 'سنگ صیقلی',
  ceramic: 'سفال لعاب‌دار',
  metal: 'فلز چکش‌خورده',
  bone: 'استخوان و عاج',
} as const;

export type PieceSound = keyof typeof PIECE_SOUNDS;

interface ImpactProfile {
  readonly contact: number;
  readonly resonance: number;
  readonly bounce: number;
  readonly modes: readonly (readonly [frequency: number, level: number, decay: number])[];
}

const IMPACTS: Record<PieceSound, ImpactProfile> = {
  wood: { contact: .28, resonance: 1650, bounce: .19, modes: [[198, .59, .048], [493, .21, .033], [1030, .13, .021]] },
  soft: { contact: .08, resonance: 550, bounce: .07, modes: [[167, .46, .025], [338, .16, .018]] },
  santur: { contact: .13, resonance: 2500, bounce: .13, modes: [[220, .43, .14], [221, .17, .15], [442, .20, .09], [893, .09, .044]] },
  stone: { contact: .42, resonance: 1950, bounce: .24, modes: [[288, .38, .032], [692, .27, .025], [1535, .15, .014]] },
  ceramic: { contact: .31, resonance: 2950, bounce: .27, modes: [[375, .32, .073], [1248, .26, .086], [2012, .14, .035]] },
  metal: { contact: .24, resonance: 3400, bounce: .16, modes: [[440, .24, .12], [1027, .27, .15], [1582, .16, .10], [2510, .07, .06]] },
  bone: { contact: .37, resonance: 2400, bounce: .21, modes: [[266, .37, .037], [729, .22, .029], [1636, .16, .023]] },
};

const sampleRate = 24_000;

/** Render the contact, resonant body, and a lighter rebound into one reusable sample. */
export function renderImpact(context: AudioContext, style: PieceSound, variation: number): AudioBuffer {
  const { contact, resonance, bounce, modes } = IMPACTS[style];
  const duration = Math.max(...modes.map(([, , decay]) => decay)) * 4.5;
  const buffer = context.createBuffer(1, Math.ceil(duration * sampleRate), sampleRate);
  const data = buffer.getChannelData(0);
  const modal = modes.map(([frequency, level, decay]) => ({
    angle: 2 * Math.PI * frequency * (1 + (variation - 1) * .023) / sampleRate,
    level,
    decay: Math.exp(-1 / (decay * sampleRate)),
  }));
  const filter = 1 - Math.exp(-2 * Math.PI * resonance / sampleRate);
  const reboundStart = Math.round((.019 + variation * .007) * sampleRate);
  let seed = 2279 + variation * 859;
  let noise = 0;
  let body = 0;
  for (let i = 0; i < data.length; i++) {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    const raw = seed / 0x80000000 - 1;
    noise += filter * (raw - noise);
    body += filter * .18 * (noise - body);
    const t = i / sampleRate;
    let impact = (noise - body) * contact * Math.exp(-t * 235);
    for (const mode of modal) {
      impact += Math.sin(i * mode.angle) * mode.level;
      mode.level *= mode.decay;
    }
    if (i >= reboundStart) {
      const rebound = (i - reboundStart) / sampleRate;
      impact += (noise * .48 + Math.sin(rebound * 2 * Math.PI * 270) * .28) * bounce * Math.exp(-rebound * 180);
    }
    data[i] = impact * Math.min(1, i / 19, (data.length - i) / 140);
  }
  return buffer;
}
