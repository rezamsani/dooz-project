import { mkdirSync, writeFileSync } from 'node:fs';

const sampleRate = 24_000;
const output = new URL('../public/audio/', import.meta.url);
mkdirSync(output, { recursive: true });

const tracks = [
  {
    name: 'courtyard',
    beat: 0.62,
    root: 220,
    bars: [
      [[0, 0], [1, 2], [1.5, 3.5], [2.5, 5], [3, 3.5]],
      [[0, 2], [1, 0], [2, -2.5], [3, 0]],
      [[0, 0], [0.75, 2], [1.5, 5], [2, 7], [3, 5]],
      [[0, 3.5], [1, 2], [2.25, 0], [3.25, -2.5]],
      [[0, 0], [1, 5], [1.5, 7], [2.5, 8.5], [3, 7]],
      [[0, 5], [1.5, 3.5], [2.5, 2], [3, 3.5]],
      [[0, 5], [0.75, 3.5], [1.5, 2], [2.5, 0]],
      [[0, -2.5], [1, 2], [2.25, 0]],
    ],
    drum: [[0, .35], [1.5, .15], [2, .24], [3.5, .14]],
  },
  {
    name: 'night-garden',
    beat: 0.84,
    root: 196,
    bars: [
      [[0, 0], [1.5, 3], [3, 5]],
      [[0, 7], [1.5, 5], [3, 3]],
      [[0, 2], [2, 0], [3.25, -2]],
      [[0, 0], [2, 3]],
      [[0, 5], [1.5, 7], [3, 10]],
      [[0, 7], [2, 5]],
      [[0, 3], [1.5, 2], [3, 0]],
      [[0, -2], [1.75, 0]],
    ],
    drum: [[0, .18], [2.75, .09]],
  },
];

function render({ name, beat, root, bars, drum }) {
  const length = Math.round(bars.length * 4 * beat * sampleRate);
  const mix = new Float64Array(length);
  let seed = 5392;
  const noise = () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 0x80000000 - 1;
  };
  const place = (at, duration, waveform) => {
    const start = Math.round(at * sampleRate);
    for (let i = 0; i < duration * sampleRate; i++) {
      const sample = waveform(i / sampleRate);
      mix[(start + i) % length] += sample;
      mix[(start + i + 741) % length] += .092 * sample;
      mix[(start + i + 1769) % length] += .037 * sample;
    }
  };
  const string = (at, frequency, volume, low = false) => {
    const strike = noise() * 1.2;
    place(at, low ? 1.9 : 1.55, t => {
      const angle = 2 * Math.PI * frequency * t;
      const body = .44 * Math.sin(angle) + .27 * Math.sin(angle * 1.0016 + strike)
        + .19 * Math.sin(angle * 2.003) * Math.exp(-3.2 * t)
        + .11 * Math.sin(angle * 3.017 + strike) * Math.exp(-6 * t);
      const contact = noise() * Math.exp(-65 * t) * (low ? .045 : .095);
      return (body + contact) * (1 - Math.exp(-670 * t)) * Math.exp((low ? -3.4 : -5.0) * t) * volume;
    });
  };
  bars.forEach((notes, bar) => {
    const start = bar * 4 * beat;
    const bass = [0, -5, 0, -2, 0, -5, -2, 0][bar];
    string(start, root * 2 ** (bass / 12) / 2, .19, true);
    string(start + 2.5 * beat, root * 2 ** ((bass + 7) / 12) / 2, .12, true);
    notes.forEach(([offset, pitch], index) => {
      string(start + offset * beat, root * 2 ** (pitch / 12) * 2, index === 0 ? .25 : .19);
    });
    drum.forEach(([offset, strength]) => {
      let body = 0;
      place(start + offset * beat, .27, t => {
        const air = noise();
        body += .3 * (air - body);
        const membrane = Math.sin(2 * Math.PI * (112 * t + .8 * (1 - Math.exp(-33 * t))));
        return strength * (1 - Math.exp(-700 * t))
          * (.48 * membrane * Math.exp(-26 * t) + .36 * body * Math.exp(-44 * t));
      });
    });
  });

  const content = Buffer.alloc(44 + 2 * length);
  content.write('RIFF', 0);
  content.writeUInt32LE(content.length - 8, 4);
  content.write('WAVEfmt ', 8);
  content.writeUInt32LE(16, 16);
  content.writeUInt16LE(1, 20);
  content.writeUInt16LE(1, 22);
  content.writeUInt32LE(sampleRate, 24);
  content.writeUInt32LE(sampleRate * 2, 28);
  content.writeUInt16LE(2, 32);
  content.writeUInt16LE(16, 34);
  content.write('data', 36);
  content.writeUInt32LE(length * 2, 40);
  const peak = mix.reduce((max, value) => Math.max(max, Math.abs(value)), 0);
  const scale = 0.83 * 32767 / peak;
  for (let i = 0; i < length; i++) content.writeInt16LE(Math.round(mix[i] * scale), 44 + i * 2);
  writeFileSync(new URL(`${name}.wav`, output), content);
}

for (const track of tracks) render(track);
