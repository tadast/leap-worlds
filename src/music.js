// This module makes the full song with Web Audio before the game starts.
// The result is one audio buffer, so the music and the announcements are always exactly on the beat.
import { BAR, BEAT, FINALE, SONG_BARS, SONG_SECONDS, sectionAt } from './song.js';
import { ITEMS, wordOf } from './moves.js';
import { WORLDS } from './worlds.js';

const VOICE_LEVEL = 1;
const TAIL = 3; // seconds after the last bar, for the end of the last sounds
const freq = (midi) => 440 * 2 ** ((midi - 69) / 12);

const CHORDS = {
  C: [48, 52, 55], G: [43, 47, 50], Am: [45, 48, 52], F: [41, 45, 48], Em: [40, 43, 47], Db: [49, 53, 56], Fm: [41, 44, 48],
};
// Each phrase has 4 bars. Each bar has 8 notes (MIDI numbers). 0 is a rest. `drums` is the rhythm.
const PARTS = {
  intro: {
    drums: 'light',
    chords: ['C', 'C', 'F', 'G'],
    tune: [[72, 0, 76, 0, 79, 0, 76, 0], [72, 0, 76, 0, 79, 79, 76, 0], [77, 0, 81, 0, 79, 0, 77, 0], [79, 0, 77, 0, 74, 0, 74, 0]],
  },
  river: {
    drums: 'river',
    chords: ['C', 'G', 'Am', 'F'],
    tune: [[76, 0, 79, 0, 76, 74, 72, 0], [74, 0, 74, 76, 74, 0, 71, 0], [72, 0, 76, 0, 81, 79, 76, 0], [77, 0, 76, 74, 72, 0, 74, 0]],
  },
  caves: {
    drums: 'tribal',
    chords: ['Am', 'F', 'C', 'G'],
    tune: [[69, 0, 0, 72, 0, 0, 76, 0], [77, 0, 0, 76, 0, 0, 72, 0], [67, 0, 0, 72, 0, 0, 76, 0], [74, 0, 0, 71, 0, 0, 67, 0]],
  },
  volcano: {
    drums: 'full', fast: true,
    chords: ['Am', 'Em', 'F', 'G'],
    tune: [[81, 0, 81, 79, 76, 0, 72, 74], [76, 0, 76, 74, 71, 0, 67, 71], [77, 0, 77, 76, 72, 0, 69, 72], [74, 76, 79, 0, 83, 0, 79, 0]],
  },
  finale: {
    drums: 'full', fast: true,
    chords: ['C', 'F', 'G', 'C'],
    tune: [[84, 0, 79, 79, 84, 0, 79, 0], [81, 0, 77, 77, 81, 0, 84, 0], [83, 0, 79, 79, 83, 0, 86, 0], [84, 0, 79, 0, 84, 0, 0, 0]],
  },
  // Shopping mall
  hall: {
    drums: 'disco',
    chords: ['C', 'Am', 'F', 'G'],
    tune: [[72, 0, 0, 72, 76, 0, 79, 0], [81, 0, 79, 0, 76, 0, 0, 0], [77, 0, 0, 77, 81, 0, 84, 0], [83, 0, 81, 0, 79, 0, 0, 0]],
  },
  toys: {
    drums: 'light',
    chords: ['F', 'C', 'G', 'C'],
    tune: [[81, 0, 77, 0, 81, 0, 77, 0], [79, 0, 76, 0, 72, 0, 0, 0], [74, 0, 77, 0, 74, 0, 71, 0], [72, 0, 76, 0, 72, 0, 0, 0]],
  },
  sale: {
    drums: 'disco', fast: true,
    chords: ['Am', 'F', 'C', 'G'],
    tune: [[81, 81, 0, 79, 81, 0, 84, 0], [81, 81, 0, 79, 77, 0, 72, 0], [79, 79, 0, 76, 79, 0, 84, 0], [83, 83, 0, 81, 79, 0, 74, 0]],
  },
  // Snow ride
  forest: {
    drums: 'sleigh',
    chords: ['C', 'F', 'G', 'C'],
    tune: [[67, 0, 72, 0, 74, 0, 76, 0], [77, 0, 76, 74, 72, 0, 69, 0], [71, 0, 74, 0, 77, 0, 74, 0], [76, 0, 74, 72, 72, 0, 0, 0]],
  },
  icecave: {
    drums: 'slow',
    chords: ['Am', 'Em', 'F', 'C'],
    tune: [[76, 0, 0, 0, 81, 0, 0, 0], [79, 0, 0, 0, 76, 0, 0, 0], [77, 0, 0, 0, 81, 0, 84, 0], [79, 0, 0, 0, 76, 0, 0, 0]],
  },
  aurora: {
    drums: 'sleigh', fast: true,
    chords: ['Am', 'F', 'C', 'G'],
    tune: [[81, 0, 84, 0, 83, 81, 79, 0], [81, 0, 77, 0, 72, 0, 77, 0], [79, 0, 84, 0, 83, 81, 79, 0], [79, 0, 83, 0, 86, 0, 83, 0]],
  },
  // Ancient Egypt: a scale with a small second step gives the sound of the desert.
  desert: {
    drums: 'tribal',
    chords: ['C', 'Db', 'C', 'Fm'],
    tune: [[72, 0, 73, 76, 77, 0, 76, 0], [77, 0, 76, 73, 73, 0, 0, 0], [76, 0, 77, 79, 80, 0, 79, 0], [77, 0, 76, 73, 72, 0, 0, 0]],
  },
  pyramid: {
    drums: 'tribal',
    chords: ['C', 'C', 'Db', 'C'],
    tune: [[79, 0, 0, 80, 79, 0, 76, 0], [77, 0, 0, 76, 73, 0, 72, 0], [73, 0, 0, 77, 80, 0, 77, 0], [79, 0, 77, 0, 76, 0, 0, 0]],
  },
  nile: {
    drums: 'full', fast: true,
    chords: ['C', 'Db', 'Fm', 'C'],
    tune: [[84, 0, 85, 84, 80, 79, 76, 0], [77, 80, 85, 0, 84, 80, 77, 0], [80, 0, 80, 84, 80, 77, 76, 0], [79, 80, 79, 77, 76, 73, 72, 0]],
  },
  // Fruit garden
  orchard: {
    drums: 'stomp',
    chords: ['C', 'C', 'G', 'C'],
    tune: [[72, 0, 76, 76, 79, 0, 76, 0], [72, 0, 76, 76, 79, 0, 0, 0], [74, 0, 77, 77, 79, 0, 77, 0], [76, 0, 74, 0, 72, 0, 0, 0]],
  },
  balloons: {
    drums: 'light',
    chords: ['F', 'G', 'Em', 'Am'],
    tune: [[72, 0, 77, 0, 81, 0, 84, 0], [83, 0, 0, 81, 79, 0, 0, 0], [71, 0, 76, 0, 79, 0, 83, 0], [81, 0, 0, 79, 76, 0, 0, 0]],
  },
  farm: {
    drums: 'stomp', fast: true,
    chords: ['C', 'F', 'C', 'G'],
    tune: [[79, 76, 79, 76, 79, 0, 84, 0], [81, 77, 81, 77, 81, 0, 84, 0], [79, 76, 79, 76, 72, 0, 76, 0], [74, 76, 77, 76, 74, 0, 79, 0]],
  },
};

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

// Each instrument gets the audio context, the output node, the start time, and its settings.
function envelope(ctx, out, t, level, decay, { attack = 0.004, pan = 0 } = {}) {
  const g = ctx.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(level, t + attack);
  g.gain.exponentialRampToValueAtTime(0.0001, t + attack + decay);
  if (pan) g.connect(new StereoPannerNode(ctx, { pan })).connect(out);
  else g.connect(out);
  return g;
}

function tone(ctx, out, t, { type = 'sine', from, to = from, glide = 0.1, level, decay, attack, pan, cutoff }) {
  let dest = envelope(ctx, out, t, level, decay, { attack, pan });
  if (cutoff) {
    const f = new BiquadFilterNode(ctx, { type: 'lowpass', frequency: cutoff });
    f.connect(dest);
    dest = f;
  }
  const o = new OscillatorNode(ctx, { type, frequency: from });
  o.frequency.setValueAtTime(from, t);
  if (to !== from) o.frequency.exponentialRampToValueAtTime(to, t + glide);
  o.connect(dest);
  o.start(t);
  o.stop(t + (attack ?? 0) + decay + 0.05);
}

function hiss(ctx, out, t, { filter, frequency, level, decay, attack, pan }) {
  const f = new BiquadFilterNode(ctx, { type: filter, frequency, Q: 0.8 });
  f.connect(envelope(ctx, out, t, level, decay, { attack, pan }));
  const n = noise(ctx);
  n.connect(f);
  n.start(t, Math.random() * 0.5);
  n.stop(t + (attack ?? 0) + decay + 0.05);
}

const kick = (c, o, t, v = 1) => tone(c, o, t, { from: 150, to: 45, glide: 0.09, level: 0.8 * v, decay: 0.28 });
const clap = (c, o, t, v = 1) => [0, 0.012, 0.024].forEach((d) => hiss(c, o, t + d, { filter: 'bandpass', frequency: 1600, level: 0.3 * v, decay: 0.12 }));
const shaker = (c, o, t, v = 1) => hiss(c, o, t, { filter: 'highpass', frequency: 7000, level: 0.12 * v, decay: 0.05, pan: 0.3 });
const conga = (c, o, t, high, v = 1) => tone(c, o, t, { from: high ? 330 : 220, to: high ? 260 : 165, glide: 0.06, level: 0.3 * v, decay: 0.18, pan: high ? -0.35 : 0.35 });
const crash = (c, o, t, v = 1) => hiss(c, o, t, { filter: 'highpass', frequency: 4500, level: 0.25 * v, decay: 1.4 });
const block = (c, o, t, midi, v = 1) => tone(c, o, t, { type: 'triangle', from: freq(midi), level: 0.3 * v, decay: 0.09 });
const bass = (c, o, t, midi, length, v = 1) => tone(c, o, t, { type: 'sawtooth', from: freq(midi), level: 0.34 * v, decay: length, cutoff: 480 });
function marimba(c, o, t, midi, v = 1) {
  tone(c, o, t, { from: freq(midi), level: 0.26 * v, decay: 0.35 });
  tone(c, o, t, { from: freq(midi) * 4, level: 0.07 * v, decay: 0.08 });
}
function chord(c, o, t, notes, length, v = 1) {
  notes.forEach((n, i) => tone(c, o, t, { type: 'sawtooth', from: freq(n + 12), level: 0.055 * v, decay: length, attack: 0.03, cutoff: 1100, pan: (i - 1) * 0.4 }));
}

const jingle = (c, o, t, v = 1) => [5200, 7400].forEach((f) => hiss(c, o, t, { filter: 'bandpass', frequency: f, level: 0.16 * v, decay: 0.09, pan: -0.25 }));

/** The instruments for the tune. Each world has its own. */
const LEADS = {
  marimba,
  organ(c, o, t, midi, v = 1) {
    tone(c, o, t, { type: 'square', from: freq(midi), level: 0.1 * v, decay: 0.26, cutoff: 2400 });
    tone(c, o, t, { from: freq(midi) * 2, level: 0.1 * v, decay: 0.2 });
  },
  bell(c, o, t, midi, v = 1) {
    tone(c, o, t, { from: freq(midi), level: 0.2 * v, decay: 0.9 });
    tone(c, o, t, { from: freq(midi) * 2.76, level: 0.07 * v, decay: 0.5 });
    tone(c, o, t, { from: freq(midi) * 5.4, level: 0.03 * v, decay: 0.2 });
  },
  reed(c, o, t, midi, v = 1) {
    tone(c, o, t, { type: 'sawtooth', from: freq(midi - 0.4), to: freq(midi), glide: 0.05, level: 0.16 * v, decay: 0.3, attack: 0.02, cutoff: 1900 });
    tone(c, o, t, { type: 'square', from: freq(midi), level: 0.05 * v, decay: 0.26, attack: 0.02, cutoff: 2600 });
  },
  pluck(c, o, t, midi, v = 1) {
    tone(c, o, t, { type: 'sawtooth', from: freq(midi), level: 0.15 * v, decay: 0.24, cutoff: 2800 });
    tone(c, o, t, { type: 'triangle', from: freq(midi - 12), level: 0.14 * v, decay: 0.3 });
  },
};

/** Each move has its own announcement, so the child can learn to hear it. */
function announce(c, o, t, { type, item }) {
  if (item) { // the sound must not show the lane
    [79, 84].forEach((m, i) => LEADS.bell(c, o, t + i * 0.125, m, 1.2));
    return;
  }
  const horn = (dt, midi, pan) => [0, 7].forEach((up) => tone(c, o, t + dt, { type: 'square', from: freq(midi + up), level: 0.17, decay: 0.24, cutoff: 2600, pan }));
  if (type === 'left') [79, 76, 72].forEach((m, i) => horn(i * 0.125, m, -0.85));
  if (type === 'right') [72, 76, 79].forEach((m, i) => horn(i * 0.125, m, 0.85));
  if (type === 'center') [76, 76].forEach((m, i) => horn(i * 0.25, m, 0));
  if (type === 'jump') tone(c, o, t, { type: 'square', from: 260, to: 1300, glide: 0.38, level: 0.2, decay: 0.45, cutoff: 3500, attack: 0.02 });
  if (type === 'duck') tone(c, o, t, { type: 'square', from: 900, to: 130, glide: 0.42, level: 0.24, decay: 0.5, cutoff: 2400, attack: 0.02 });
}

function drums(c, o, style, t, barInSection, last) {
  for (let beat = 0; beat < 4; beat++) {
    const b = t + beat * BEAT;
    const half = b + BEAT / 2;
    if (style === 'sleigh' || style === 'slow') {
      if (beat % 2 === 0) kick(c, o, b, 0.9);
      if (beat % 2 === 1) clap(c, o, b, style === 'slow' ? 0.35 : 0.7);
      for (let h = 0; h < (style === 'slow' ? 1 : 2); h++) jingle(c, o, b + h * BEAT / 2, h ? 0.7 : 1.1);
      continue;
    }
    if (style === 'stomp') {
      if (beat % 2 === 0) kick(c, o, b); else clap(c, o, b);
      shaker(c, o, half, 1.1);
      block(c, o, half, 84, 0.35);
      continue;
    }
    if (style === 'tribal') {
      if (beat % 2 === 0) kick(c, o, b);
      conga(c, o, b, beat % 2 === 1); conga(c, o, half, true, 0.7);
      if (beat === 3) { conga(c, o, b + BEAT / 4, false, 0.7); clap(c, o, b, 0.7); }
      shaker(c, o, half, 0.7);
      continue;
    }
    kick(c, o, b);
    if (beat % 2 === 1 && (style !== 'light' || barInSection > 1)) clap(c, o, b);
    shaker(c, o, half);
    if (style === 'disco') hiss(c, o, half, { filter: 'highpass', frequency: 6000, level: 0.2, decay: 0.16 });
    if (style === 'river') conga(c, o, half, beat % 2 === 0, 0.6);
    if (style === 'full') {
      for (let q = 0; q < 4; q++) shaker(c, o, b + q * BEAT / 4, q % 2 ? 0.8 : 1.2);
      conga(c, o, b + BEAT * 0.75, beat % 2 === 0, 0.8);
    }
  }
  if (last) for (let i = 0; i < 8; i++) conga(c, o, t + 2 * BEAT + i * BEAT / 4, i % 3 !== 0, 0.6 + i * 0.09);
}

/** Loads the recorded words. To use your own voice, replace the files in audio/voice. */
export async function loadVoices() {
  const ctx = new OfflineAudioContext(1, 1, 44100);
  const load = async (name) => {
    const response = await fetch(`audio/voice/${name}.wav`);
    if (!response.ok) throw new Error(`The file audio/voice/${name}.wav is missing.`);
    return [name, await ctx.decodeAudioData(await response.arrayBuffer())];
  };
  return Object.fromEntries(await Promise.all([
    'left', 'center', 'right', 'jump', 'duck', 'middle', 'ready', 'grape', 'yay1', 'yay2', 'yay3', 'cheer', 'choose', 'again',
    ...Object.keys(ITEMS), ...WORLDS.map((w) => w.id),
  ].map(load)));
}

/** Schedules all the sounds that start in one bar. */
function scheduleBar(ctx, { tonal: out, beat }, world, moves, bar) {
  const t = bar * BAR;
  const lead = LEADS[world.lead];
  if (bar === SONG_BARS) { // the final chord
    crash(ctx, beat, t);
    kick(ctx, beat, t);
    chord(ctx, out, t, CHORDS.C.map((n) => n + world.key), 2, 1.6);
    [72, 76, 79, 84].forEach((m) => lead(ctx, out, t, m + world.key));
    return;
  }
  const s = sectionAt(world, t);
  const i = bar - s.start;
  const part = PARTS[s.id];
  const notes = CHORDS[part.chords[i % 4]].map((n) => n + world.key);
  const cue = moves.find((m) => m.cueAt === t);
  const fast = part.fast;

  if (i === 0) crash(ctx, beat, t);
  drums(ctx, beat, part.drums, t, i, i === s.bars - 1 && s.id !== 'finale');
  chord(ctx, out, t, notes, BAR * 0.95);
  for (let e = 0; e < 8; e++) {
    if (fast || [0, 3, 4, 6].includes(e)) bass(ctx, out, t + e * BEAT / 2, notes[0] - 12 + (e % 4 === 3 ? 12 : 0), 0.22);
  }
  // The tune is softer in a bar with an announcement.
  part.tune[i % 4].forEach((m, e) => m && lead(ctx, out, t + e * BEAT / 2, m + world.key, cue ? 0.55 : 1));
  if (cue) {
    announce(ctx, out, t + BEAT * (cue.item ? 2 : 1.5), cue); // after the word, so that the two do not mix
    // Three knocks count down to the hit. A part with a move in each bar has no free beats for them.
    if (!moves.some((m) => m.cueAt === cue.hitAt)) [1, 2, 3].forEach((b) => block(ctx, beat, cue.hitAt - (4 - b) * BEAT, 76 + b * 3));
  }
}

/** Renders the song with the announcements for the given moves. */
export async function renderSong(voices, world, moves) {
  const ctx = new OfflineAudioContext(2, (SONG_SECONDS + TAIL) * 44100, 44100);
  const master = new GainNode(ctx, { gain: 0.8 });
  // The curve makes the song louder and rounds the highest peaks.
  const curve = Float32Array.from({ length: 2049 }, (_, i) => 0.9 * Math.tanh(2.2 * (i / 1024 - 1)));
  master.connect(new DynamicsCompressorNode(ctx, { threshold: -18, ratio: 5, attack: 0.004, release: 0.16 }))
    .connect(new WaveShaperNode(ctx, { curve })).connect(ctx.destination);

  const tonal = new GainNode(ctx);
  const beat = new GainNode(ctx);
  tonal.connect(master);
  beat.connect(master);

  // The music becomes soft for each word, and the voice does not go through the music effects.
  const voice = new GainNode(ctx, { gain: VOICE_LEVEL });
  voice.connect(ctx.destination);
  for (const m of moves) {
    const buffer = voices[wordOf(m)];
    const source = new AudioBufferSourceNode(ctx, { buffer });
    source.connect(voice);
    source.start(m.cueAt);
    for (const [bus, low] of [[tonal, 0.1], [beat, 0.22]]) {
      bus.gain.setTargetAtTime(low, Math.max(0, m.cueAt - 0.06), 0.015);
      bus.gain.setTargetAtTime(1, m.cueAt + buffer.duration - 0.03, 0.04);
    }
  }

  // The browser is slow when it holds the sounds of the full song at one time.
  // Thus the render stops before each bar and adds only the sounds of that bar.
  scheduleBar(ctx, { tonal, beat }, world, moves, 0);
  for (let bar = 1; bar <= SONG_BARS; bar++) {
    if (ctx.suspend) {
      ctx.suspend(bar * BAR - 0.05).then(() => { scheduleBar(ctx, { tonal, beat }, world, moves, bar); ctx.resume(); });
    } else {
      scheduleBar(ctx, { tonal, beat }, world, moves, bar);
    }
  }
  return ctx.startRendering();
}

/** Plays the song and the sounds of the game. `time()` is the song time that the player hears now. */
export function createPlayer(ctx, voices) {
  const music = new GainNode(ctx);
  music.connect(ctx.destination);
  const effects = new GainNode(ctx, { gain: 0.9 });
  effects.connect(ctx.destination);
  let song, source, party, speech, startAt = 0;

  function sample(name, at = ctx.currentTime, gain = 1) {
    const s = new AudioBufferSourceNode(ctx, { buffer: voices[name] });
    s.connect(new GainNode(ctx, { gain })).connect(ctx.destination);
    s.start(at);
    return s;
  }

  return {
    start(buffer) {
      song = buffer;
      source = new AudioBufferSourceNode(ctx, { buffer });
      source.connect(music);
      startAt = ctx.currentTime + 0.1;
      source.start(startAt);
    },
    time: () => ctx.currentTime - (ctx.outputLatency || ctx.baseLatency || 0) - startAt,
    pause: () => ctx.suspend(),
    resume: () => ctx.resume(),
    /** The length of a word, in seconds. */
    length: (name) => voices[name].duration,
    /** Speaks a recorded sentence when the song does not play. A new sentence stops the old one. */
    say(name) {
      speech?.stop();
      speech = sample(name);
    },
    /** A short sound for a step in the level menu. */
    tick() {
      effects.gain.value = 0.9;
      tone(ctx, effects, ctx.currentTime, { type: 'triangle', from: 520, to: 780, glide: 0.06, level: 0.3, decay: 0.14 });
    },
    /** `quiet` keeps the sound below a word that the voice speaks at the same time. */
    hit(quiet) {
      const t = ctx.currentTime;
      effects.gain.value = quiet ? 0.25 : 0.9;
      [84, 88, 91, 96].forEach((m, i) => tone(ctx, effects, t + i * 0.055, { type: 'triangle', from: freq(m), level: 0.32, decay: 0.3 }));
      clap(ctx, effects, t, 1.2);
      if (!quiet) sample(`yay${1 + Math.floor(Math.random() * 3)}`, t + 0.05, 0.55);
    },
    miss(quiet) {
      effects.gain.value = quiet ? 0.25 : 0.9;
      tone(ctx, effects, ctx.currentTime, { type: 'sine', from: 300, to: 420, glide: 0.16, level: 0.22, decay: 0.24, attack: 0.02 });
    },
    /** A bell for each star. The tone goes up. */
    star(i) {
      effects.gain.value = 0.9;
      [0, 12].forEach((up) => tone(ctx, effects, ctx.currentTime, { type: 'triangle', from: freq([72, 76, 79, 84, 88][i] + up), level: 0.3, decay: 0.6 }));
    },
    /** The end of the game: first the sentence, then the crowd. The finale continues softly for the dance. */
    celebrate() {
      const t = ctx.currentTime;
      sample('grape', t + 0.1);
      sample('cheer', t + 0.2 + voices.grape.duration, 0.9);
      party = new AudioBufferSourceNode(ctx, { buffer: song, loop: true, loopStart: FINALE, loopEnd: SONG_SECONDS });
      const soft = new GainNode(ctx, { gain: 0 });
      party.connect(soft).connect(ctx.destination);
      const from = startAt + SONG_SECONDS + 2 * BAR; // on the first beat of a bar
      soft.gain.setTargetAtTime(0.3, from, 0.4);
      party.start(from, FINALE + 2 * BAR);
    },
    stop() {
      speech?.stop();
      speech = null;
      party?.stop();
      party = null;
      source?.stop();
      source = null;
    },
  };
}
