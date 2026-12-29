// This module makes all the sounds with Web Audio. There are no recorded instruments.
// Each sound gets the audio context, the output node, the start time, and its settings.

export const freq = (midi) => 440 * 2 ** ((midi - 69) / 12);

let noiseBuffer;
function noise(ctx) {
  noiseBuffer ??= (() => {
    const b = new AudioBuffer({ length: 44100, sampleRate: 44100 });
    const d = b.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    return b;
  })();
  const n = ctx.createBufferSource();
  n.buffer = noiseBuffer;
  n.loop = true;
  return n;
}

/** The volume goes up during `attack`, stays for `hold`, and goes down during `decay`. */
function envelope(ctx, out, t, level, decay, { attack = 0.004, hold = 0, pan = 0 } = {}) {
  const g = ctx.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(level, t + attack);
  if (hold) g.gain.setValueAtTime(level, t + attack + hold);
  g.gain.exponentialRampToValueAtTime(0.0001, t + attack + hold + decay);
  if (pan) g.connect(new StereoPannerNode(ctx, { pan })).connect(out);
  else g.connect(out);
  return g;
}

/** `vibrato` is in cents. */
export function tone(ctx, out, t, { type = 'sine', from, to = from, glide = 0.1, level, decay, attack = 0.004, hold = 0, pan, cutoff, vibrato }) {
  let dest = envelope(ctx, out, t, level, decay, { attack, hold, pan });
  if (cutoff) {
    const f = new BiquadFilterNode(ctx, { type: 'lowpass', frequency: cutoff });
    f.connect(dest);
    dest = f;
  }
  const end = t + attack + hold + decay + 0.05;
  const o = new OscillatorNode(ctx, { type, frequency: from });
  o.frequency.setValueAtTime(from, t);
  if (to !== from) o.frequency.exponentialRampToValueAtTime(to, t + glide);
  if (vibrato) {
    const wave = new OscillatorNode(ctx, { frequency: 5.5 });
    wave.connect(new GainNode(ctx, { gain: vibrato })).connect(o.detune);
    wave.start(t);
    wave.stop(end);
  }
  o.connect(dest);
  o.start(t);
  o.stop(end);
}

function hiss(ctx, out, t, { filter, frequency, level, decay, attack = 0.004, pan }) {
  const f = new BiquadFilterNode(ctx, { type: filter, frequency, Q: 0.8 });
  f.connect(envelope(ctx, out, t, level, decay, { attack, pan }));
  const n = noise(ctx);
  n.connect(f);
  n.start(t, Math.random() * 0.5);
  n.stop(t + attack + decay + 0.05);
}

// A model of a plucked string (Karplus-Strong). A short noise goes around in a loop, and each turn makes it softer.
// `ring` is the length in seconds. A high `damp` gives a dark sound. `smooth` makes the pluck itself soft.
const STRINGS = {
  ukulele: { ring: 0.9, damp: 0.35, smooth: 3 },
  banjo: { ring: 0.55, damp: 0.12, smooth: 0 },
  oud: { ring: 1.1, damp: 0.3, smooth: 1 },
  pizzicato: { ring: 0.3, damp: 0.4, smooth: 4 },
  harpsichord: { ring: 0.8, damp: 0.08, smooth: 0 },
  upright: { ring: 0.8, damp: 0.5, smooth: 6 },
};
const plucked = new Map(); // the same note always uses the same buffer, so the render is fast
function stringNote(kind, midi) {
  const key = `${kind} ${midi}`;
  if (plucked.has(key)) return plucked.get(key);
  const { ring, damp, smooth } = STRINGS[kind];
  const f = freq(midi);
  const period = Math.round(44100 / f - damp);
  const buffer = new AudioBuffer({ length: Math.ceil(44100 * ring), sampleRate: 44100 });
  const d = buffer.getChannelData(0);
  let pluck = Array.from({ length: period }, () => Math.random() * 2 - 1);
  for (let i = 0; i < smooth; i++) pluck = pluck.map((x, j) => (x + pluck[(j + 1) % period]) / 2);
  const mean = pluck.reduce((a, b) => a + b) / period;
  pluck.forEach((x, i) => { d[i] = x - mean; });
  const loss = 0.001 ** (1 / (f * ring));
  for (let i = period; i < d.length; i++) d[i] = loss * ((1 - damp) * d[i - period] + damp * (d[i - period - 1] ?? 0));
  const peak = d.reduce((a, x) => Math.max(a, Math.abs(x)), 0);
  for (let i = 0; i < d.length; i++) d[i] *= (1 - i / d.length) / peak;
  // The loop has a full number of samples, so the speed of the buffer corrects the pitch.
  const note = { buffer, playbackRate: (f * (period + damp)) / 44100 };
  plucked.set(key, note);
  return note;
}
function pluck(ctx, out, t, kind, midi, level, pan) {
  const s = new AudioBufferSourceNode(ctx, stringNote(kind, midi));
  const g = s.connect(new GainNode(ctx, { gain: level }));
  if (pan) g.connect(new StereoPannerNode(ctx, { pan })).connect(out);
  else g.connect(out);
  s.start(t);
}

/** The instruments with a pitch. `v` is the volume, and `length` is the time to the next note, in seconds. */
export const INSTRUMENTS = {
  // Jungle
  marimba(c, o, t, midi, { v = 1, pan } = {}) {
    tone(c, o, t, { from: freq(midi), level: 0.26 * v, decay: 0.35, pan });
    tone(c, o, t, { from: freq(midi) * 4, level: 0.07 * v, decay: 0.08, pan });
  },
  kalimba(c, o, t, midi, { v = 1, pan } = {}) {
    tone(c, o, t, { from: freq(midi), level: 0.2 * v, decay: 0.6, pan });
    tone(c, o, t, { from: freq(midi) * 6.3, level: 0.04 * v, decay: 0.05, pan });
  },
  panflute(c, o, t, midi, { v = 1, length = 0.25, pan } = {}) {
    const hold = Math.max(0, length - 0.2);
    tone(c, o, t, { type: 'triangle', from: freq(midi - 0.3), to: freq(midi), glide: 0.06, level: 0.16 * v, attack: 0.03, hold, decay: 0.2, vibrato: 12, pan });
    hiss(c, o, t, { filter: 'bandpass', frequency: freq(midi) * 2, level: 0.09 * v, decay: 0.12, attack: 0.01, pan });
  },
  logdrum(c, o, t, midi, { v = 1 } = {}) {
    tone(c, o, t, { from: freq(midi) * 1.5, to: freq(midi), glide: 0.03, level: 0.42 * v, decay: 0.3 });
    tone(c, o, t, { type: 'triangle', from: freq(midi) * 2, level: 0.16 * v, decay: 0.12 });
  },
  // Mall
  organ(c, o, t, midi, { v = 1, pan } = {}) {
    tone(c, o, t, { type: 'square', from: freq(midi), level: 0.1 * v, decay: 0.26, cutoff: 2400, pan });
    tone(c, o, t, { from: freq(midi) * 2, level: 0.1 * v, decay: 0.2, pan });
  },
  epiano(c, o, t, midi, { v = 1, pan } = {}) {
    tone(c, o, t, { type: 'triangle', from: freq(midi), level: 0.17 * v, decay: 0.5, pan });
    tone(c, o, t, { from: freq(midi) * 7, level: 0.025 * v, decay: 0.07, pan });
  },
  brass(c, o, t, midi, { v = 1, length = 0.25, pan } = {}) {
    const hold = Math.min(0.2, Math.max(0, length - 0.2));
    for (const cents of [-0.07, 0.07]) tone(c, o, t, { type: 'sawtooth', from: freq(midi + cents), level: 0.09 * v, attack: 0.015, hold, decay: 0.16, cutoff: 3200, pan });
  },
  toypiano(c, o, t, midi, { v = 1, pan } = {}) {
    tone(c, o, t, { type: 'triangle', from: freq(midi), level: 0.24 * v, decay: 0.22, pan });
    tone(c, o, t, { type: 'square', from: freq(midi) * 3, level: 0.025 * v, decay: 0.06, pan });
  },
  funkbass(c, o, t, midi, { v = 1 } = {}) {
    tone(c, o, t, { type: 'sawtooth', from: freq(midi), level: 0.36 * v, decay: 0.2, cutoff: 750 });
  },
  // Snow
  bell(c, o, t, midi, { v = 1, pan } = {}) {
    tone(c, o, t, { from: freq(midi), level: 0.2 * v, decay: 0.9, pan });
    tone(c, o, t, { from: freq(midi) * 2.76, level: 0.07 * v, decay: 0.5, pan });
    tone(c, o, t, { from: freq(midi) * 5.4, level: 0.03 * v, decay: 0.2, pan });
  },
  celesta(c, o, t, midi, { v = 1, pan } = {}) {
    tone(c, o, t, { from: freq(midi), level: 0.15 * v, decay: 0.4, pan });
    tone(c, o, t, { from: freq(midi) * 4, level: 0.04 * v, decay: 0.15, pan });
  },
  pizzicato: (c, o, t, midi, { v = 1, pan } = {}) => pluck(c, o, t, 'pizzicato', midi, 0.4 * v, pan),
  softbass(c, o, t, midi, { v = 1, length = 0.25 } = {}) {
    tone(c, o, t, { type: 'triangle', from: freq(midi), level: 0.22 * v, attack: 0.01, hold: Math.max(0, length - 0.25), decay: 0.25, cutoff: 600 });
  },
  // Garden
  whistle(c, o, t, midi, { v = 1, length = 0.25, pan } = {}) {
    const hold = Math.max(0, length - 0.16);
    tone(c, o, t, { from: freq(midi - 0.8), to: freq(midi), glide: 0.05, level: 0.125 * v, attack: 0.025, hold, decay: 0.12, vibrato: 18, pan });
    hiss(c, o, t, { filter: 'bandpass', frequency: freq(midi), level: 0.05 * v, decay: 0.15, attack: 0.01, pan });
  },
  melodica(c, o, t, midi, { v = 1, length = 0.25, pan } = {}) {
    tone(c, o, t, { type: 'square', from: freq(midi), level: 0.1 * v, attack: 0.03, hold: Math.max(0, length - 0.17), decay: 0.12, cutoff: 1900, vibrato: 8, pan });
  },
  fiddle(c, o, t, midi, { v = 1, length = 0.25, pan } = {}) {
    tone(c, o, t, { type: 'sawtooth', from: freq(midi - 0.5), to: freq(midi), glide: 0.04, level: 0.14 * v, attack: 0.025, hold: Math.max(0, length - 0.14), decay: 0.1, cutoff: 3000, vibrato: 14, pan });
  },
  ukulele: (c, o, t, midi, { v = 1, pan } = {}) => pluck(c, o, t, 'ukulele', midi, 0.42 * v, pan),
  banjo: (c, o, t, midi, { v = 1, pan } = {}) => pluck(c, o, t, 'banjo', midi, 0.34 * v, pan),
  upright: (c, o, t, midi, { v = 1 } = {}) => pluck(c, o, t, 'upright', midi, 0.5 * v),
  // Egypt
  oud(c, o, t, midi, { v = 1, pan } = {}) { // the oud has pairs of strings
    pluck(c, o, t, 'oud', midi, 0.32 * v, pan);
    pluck(c, o, t + 0.014, 'oud', midi - 12, 0.2 * v, pan);
  },
  ney(c, o, t, midi, { v = 1, length = 0.25, pan } = {}) {
    const hold = Math.max(0, length - 0.24);
    tone(c, o, t, { from: freq(midi - 1), to: freq(midi), glide: 0.09, level: 0.14 * v, attack: 0.05, hold, decay: 0.2, vibrato: 25, pan });
    tone(c, o, t, { type: 'triangle', from: freq(midi) * 2, level: 0.04 * v, attack: 0.05, hold, decay: 0.15, pan });
    hiss(c, o, t, { filter: 'bandpass', frequency: freq(midi) * 1.5, level: 0.09 * v, decay: 0.3, attack: 0.03, pan });
  },
  reed(c, o, t, midi, { v = 1, pan } = {}) {
    tone(c, o, t, { type: 'sawtooth', from: freq(midi - 0.4), to: freq(midi), glide: 0.05, level: 0.2 * v, decay: 0.3, attack: 0.02, cutoff: 1900, pan });
    tone(c, o, t, { type: 'square', from: freq(midi), level: 0.05 * v, decay: 0.26, attack: 0.02, cutoff: 2600, pan });
  },
  // Halloween
  theremin(c, o, t, midi, { v = 1, length = 0.25, pan } = {}) { // the note slides up, and it always trembles
    const hold = Math.max(0, length - 0.2);
    tone(c, o, t, { from: freq(midi - 2.5), to: freq(midi), glide: 0.14, level: 0.1 * v, attack: 0.06, hold, decay: 0.25, vibrato: 45, pan });
    tone(c, o, t, { type: 'triangle', from: freq(midi + 9.5), to: freq(midi + 12), glide: 0.14, level: 0.02 * v, attack: 0.06, hold, decay: 0.2, vibrato: 45, pan });
  },
  bones(c, o, t, midi, { v = 1, pan } = {}) {
    tone(c, o, t, { type: 'triangle', from: freq(midi), level: 0.27 * v, decay: 0.16, pan });
    tone(c, o, t, { from: freq(midi) * 3, level: 0.11 * v, decay: 0.07, pan });
    tone(c, o, t, { from: freq(midi) * 6.8, level: 0.05 * v, decay: 0.03, pan });
  },
  harpsichord(c, o, t, midi, { v = 1, pan } = {}) {
    pluck(c, o, t, 'harpsichord', midi, 0.26 * v, pan);
    pluck(c, o, t + 0.006, 'harpsichord', midi + 12, 0.1 * v, pan);
  },
  pipeorgan(c, o, t, midi, { v = 1, length = 0.25, pan } = {}) {
    const hold = Math.max(0, length - 0.13);
    for (const [part, level] of [[0.5, 0.05], [1, 0.1], [2, 0.06], [3, 0.03], [4, 0.025]]) tone(c, o, t, { type: part === 1 ? 'triangle' : 'sine', from: freq(midi) * part, level: level * v, attack: 0.015, hold, decay: 0.14, pan });
  },
  // Birthday
  musicbox(c, o, t, midi, { v = 1, pan } = {}) {
    tone(c, o, t, { from: freq(midi + 12), level: 0.17 * v, decay: 0.7, pan });
    tone(c, o, t, { type: 'triangle', from: freq(midi), level: 0.09 * v, decay: 0.3, pan });
    tone(c, o, t, { from: freq(midi + 12) * 5.2, level: 0.025 * v, decay: 0.06, pan });
  },
  accordion(c, o, t, midi, { v = 1, length = 0.25, pan } = {}) { // two reeds that are not in tune with each other
    const hold = Math.max(0, length - 0.16);
    for (const cents of [-0.09, 0.09]) tone(c, o, t, { type: 'sawtooth', from: freq(midi + cents), level: 0.075 * v, attack: 0.03, hold, decay: 0.12, cutoff: 2800, pan });
    tone(c, o, t, { type: 'square', from: freq(midi - 12), level: 0.03 * v, attack: 0.03, hold, decay: 0.12, cutoff: 1500, pan });
  },
  kazoo(c, o, t, midi, { v = 1, length = 0.25, pan } = {}) {
    const hold = Math.max(0, length - 0.14);
    tone(c, o, t, { type: 'sawtooth', from: freq(midi - 1), to: freq(midi), glide: 0.05, level: 0.13 * v, attack: 0.02, hold, decay: 0.1, cutoff: 2600, vibrato: 30, pan });
    tone(c, o, t, { type: 'square', from: freq(midi - 1), to: freq(midi), glide: 0.05, level: 0.05 * v, attack: 0.02, hold, decay: 0.1, cutoff: 4200, vibrato: 30, pan });
  },
  // Long, soft sounds for the harmony
  strings(c, o, t, midi, { v = 1, length = 1, pan } = {}) {
    tone(c, o, t, { type: 'sawtooth', from: freq(midi), level: 0.055 * v, decay: length, attack: 0.03, cutoff: 1100, pan });
  },
  choir(c, o, t, midi, { v = 1, length = 1, pan } = {}) {
    for (const cents of [-0.08, 0.08]) tone(c, o, t, { type: 'triangle', from: freq(midi + cents), level: 0.05 * v, attack: 0.25, hold: Math.max(0, length - 0.6), decay: 0.4, cutoff: 1500, vibrato: 10, pan });
  },
  glass(c, o, t, midi, { v = 1, length = 1, pan } = {}) {
    const hold = Math.max(0, length - 0.8);
    tone(c, o, t, { from: freq(midi), level: 0.07 * v, attack: 0.3, hold, decay: 0.6, pan });
    tone(c, o, t, { from: freq(midi + 12.06), level: 0.03 * v, attack: 0.4, hold, decay: 0.5, pan });
  },
  drone(c, o, t, midi, { v = 1, length = 1, pan } = {}) {
    tone(c, o, t, { type: 'sawtooth', from: freq(midi - 12), level: 0.06 * v, attack: 0.08, hold: Math.max(0, length - 0.3), decay: 0.25, cutoff: 520, pan });
  },
};

export const clap = (c, o, t, v = 1) => [0, 0.012, 0.024].forEach((d) => hiss(c, o, t + d, { filter: 'bandpass', frequency: 1600, level: 0.3 * v, decay: 0.12 }));
export const crash = (c, o, t, v = 1) => hiss(c, o, t, { filter: 'highpass', frequency: 4500, level: 0.25 * v, decay: 1.4 });
export const block = (c, o, t, midi, v = 1) => tone(c, o, t, { type: 'triangle', from: freq(midi), level: 0.3 * v, decay: 0.09 });
const conga = (high) => (c, o, t, v = 1) => tone(c, o, t, { from: high ? 330 : 220, to: high ? 260 : 165, glide: 0.06, level: 0.3 * v, decay: 0.18, pan: high ? -0.35 : 0.35 });

/** The drums. `v` is the volume. */
export const DRUMS = {
  kick: (c, o, t, v = 1) => tone(c, o, t, { from: 150, to: 45, glide: 0.09, level: 0.8 * v, decay: 0.28 }),
  clap,
  shaker: (c, o, t, v = 1) => hiss(c, o, t, { filter: 'highpass', frequency: 7000, level: 0.12 * v, decay: 0.05, pan: 0.3 }),
  highConga: conga(true),
  lowConga: conga(false),
  taiko(c, o, t, v = 1) {
    tone(c, o, t, { from: 110, to: 62, glide: 0.12, level: 0.45 * v, decay: 0.45 });
    hiss(c, o, t, { filter: 'lowpass', frequency: 500, level: 0.35 * v, decay: 0.07 });
  },
  snare(c, o, t, v = 1) {
    tone(c, o, t, { type: 'triangle', from: 230, to: 170, glide: 0.04, level: 0.22 * v, decay: 0.09 });
    hiss(c, o, t, { filter: 'highpass', frequency: 2200, level: 0.24 * v, decay: 0.15 });
  },
  brush: (c, o, t, v = 1) => hiss(c, o, t, { filter: 'bandpass', frequency: 3200, level: 0.2 * v, decay: 0.12, attack: 0.02 }),
  openHat: (c, o, t, v = 1) => hiss(c, o, t, { filter: 'highpass', frequency: 6000, level: 0.2 * v, decay: 0.16 }),
  jingle: (c, o, t, v = 1) => [5200, 7400].forEach((f) => hiss(c, o, t, { filter: 'bandpass', frequency: f, level: 0.17 * v, decay: 0.09, pan: -0.25 })),
  // The darbuka is the hand drum of Egypt. It has a low sound (dum) and a sharp sound (tek).
  dum: (c, o, t, v = 1) => tone(c, o, t, { from: 170, to: 82, glide: 0.05, level: 0.6 * v, decay: 0.3 }),
  tek(c, o, t, v = 1) {
    tone(c, o, t, { type: 'triangle', from: 620, to: 480, glide: 0.02, level: 0.14 * v, decay: 0.06, pan: 0.2 });
    hiss(c, o, t, { filter: 'bandpass', frequency: 3800, level: 0.24 * v, decay: 0.05, pan: 0.2 });
  },
  // A clock in an old house, and loose bones.
  tock: (c, o, t, v = 1) => tone(c, o, t, { type: 'triangle', from: v < 0.8 ? 780 : 1040, level: 0.22 * v, decay: 0.05, pan: -0.2 }),
  rattle: (c, o, t, v = 1) => [0, 0.018, 0.041].forEach((d, i) => tone(c, o, t + d, { type: 'triangle', from: [1900, 2500, 2150][i], level: 0.1 * v, decay: 0.03, pan: 0.35 })),
  zill: (c, o, t, v = 1) => [6100, 8700].forEach((f) => tone(c, o, t, { type: 'square', from: f, level: 0.018 * v, decay: 0.2, pan: -0.4 })),
};

const near = (x, part) => x * (1 + (Math.random() * 2 - 1) * part);
const anySide = () => Math.random() * 1.2 - 0.6;

/** The sounds of the place. They are soft, and one sound fills one bar. */
export const BEDS = {
  wind: (c, o, t) => hiss(c, o, t, { filter: 'bandpass', frequency: near(650, 0.3), level: 0.16, attack: 0.9, decay: 1.8, pan: anySide() }),
  water: (c, o, t) => hiss(c, o, t, { filter: 'bandpass', frequency: near(1100, 0.2), level: 0.1, attack: 0.7, decay: 1.8 }),
  ooh(c, o, t) { // a small ghost sings
    const [from, pan] = [near(520, 0.12), anySide()];
    tone(c, o, t, { from, to: from * 1.5, glide: 0.7, level: 0.035, attack: 0.3, hold: 0.3, decay: 0.9, vibrato: 35, pan });
  },
  rumble: (c, o, t) => hiss(c, o, t, { filter: 'lowpass', frequency: 120, level: 0.4, attack: 0.5, decay: 1.8 }),
};

/** Short sounds of the place. Each one is shorter than a beat, and very high, so it is not like an announcement. */
export const CALLS = {
  parrot: (c, o, t) => [0, 0.13, 0.22].forEach((d) => tone(c, o, t + d, { type: 'sawtooth', from: near(2300, 0.1), to: 3100, glide: 0.05, level: 0.035, decay: 0.07, pan: -0.7 })),
  songbird: (c, o, t) => [0, 0.09, 0.18, 0.3].forEach((d) => tone(c, o, t + d, { from: near(4200, 0.12), to: 3400, glide: 0.05, level: 0.06, decay: 0.06, pan: 0.7 })),
  till(c, o, t) { // the drawer of a cash register
    hiss(c, o, t, { filter: 'bandpass', frequency: 2500, level: 0.2, decay: 0.05, pan: 0.6 });
    [2637, 3520].forEach((f) => tone(c, o, t + 0.1, { from: f, level: 0.06, decay: 0.35, pan: 0.6 }));
  },
  bat: (c, o, t) => [0, 0.07, 0.2, 0.26].forEach((d) => tone(c, o, t + d, { from: near(4300, 0.1), to: 5600, glide: 0.04, level: 0.03, decay: 0.045, pan: -0.6 })),
  toot: (c, o, t) => [0, 0.2].forEach((d, i) => [1480, 1760, 2093].forEach((f) => tone(c, o, t + d, { type: 'triangle', from: f * 0.96, to: f, glide: 0.05, level: 0.028, attack: 0.02, hold: i ? 0.12 : 0.02, decay: 0.12, vibrato: 25, pan: 0.4 }))),
  blower: (c, o, t) => [2100, 2640].forEach((f) => tone(c, o, t, { type: 'sawtooth', from: f, to: f * 1.18, glide: 0.22, level: 0.02, attack: 0.02, hold: 0.12, decay: 0.12, vibrato: 60, pan: 0.6 })), // a paper horn
  icicle: (c, o, t) => [0, 0.08, 0.2].forEach((d) => tone(c, o, t + d, { from: near(4600, 0.25), level: 0.03, decay: 0.25, pan: anySide() })),
};

/** The sounds of a target: balloons, candles, and a piñata full of candy. */
export const HITS = {
  pop: (c, o, t) => [0, 0.05, 0.1].forEach((d, i) => {
    hiss(c, o, t + d, { filter: 'highpass', frequency: 1400, level: 0.5, decay: 0.05, pan: (i - 1) * 0.5 });
    tone(c, o, t + d, { from: 620 - i * 70, to: 140, glide: 0.04, level: 0.4, decay: 0.07 });
  }),
  blow: (c, o, t) => hiss(c, o, t, { filter: 'bandpass', frequency: 1500, level: 0.6, attack: 0.07, decay: 0.38 }),
  smash(c, o, t) {
    tone(c, o, t, { type: 'triangle', from: 260, to: 90, glide: 0.05, level: 0.5, decay: 0.14 });
    hiss(c, o, t, { filter: 'bandpass', frequency: 1900, level: 0.5, decay: 0.12 });
    for (let i = 0; i < 7; i++) tone(c, o, t + 0.12 + i * 0.045, { type: 'triangle', from: near(2300, 0.3), level: 0.07, decay: 0.04, pan: anySide() }); // the candy falls
  },
};
