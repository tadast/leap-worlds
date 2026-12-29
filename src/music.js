// This module makes the full song with Web Audio before the game starts.
// The result is one audio buffer, so the music and the announcements are always exactly on the beat.
import { BAR, BEAT, FINALE, SONG_BARS, SONG_SECONDS, sectionAt } from './song.js';
import { ITEMS, wordOf } from './moves.js';
import { WORLDS } from './worlds.js';
import { CHORDS, SOUNDTRACKS } from './soundtracks.js';
import { BEDS, CALLS, DRUMS, HITS, INSTRUMENTS, block, clap, crash, freq, tone } from './instruments.js';

const VOICE_LEVEL = 1;
const TAIL = 3; // seconds after the last bar, for the end of the last sounds
const SOFT = 0.45; // the volume of the music while an announcement plays
const LOUDNESS = { X: 1.25, x: 1, o: 0.55 };

/** The time from the word to the announcement, so that the two do not mix. */
const signalDelay = (move) => BEAT * (move.item ? 2 : 1.5);

/** Each move has its own announcement, so the child can learn to hear it. */
function announce(c, o, t, { type, item }) {
  if (item) { // the sound must not show the lane
    [79, 84].forEach((m, i) => INSTRUMENTS.bell(c, o, t + i * 0.125, m, { v: 1.2 }));
    return;
  }
  const horn = (dt, midi, pan) => [0, 7].forEach((up) => tone(c, o, t + dt, { type: 'square', from: freq(midi + up), level: 0.17, decay: 0.24, cutoff: 2600, pan }));
  if (type === 'left') [79, 76, 72].forEach((m, i) => horn(i * 0.125, m, -0.85));
  if (type === 'right') [72, 76, 79].forEach((m, i) => horn(i * 0.125, m, 0.85));
  if (type === 'center') [76, 76].forEach((m, i) => horn(i * 0.25, m, 0));
  if (type === 'jump') tone(c, o, t, { type: 'square', from: 260, to: 1300, glide: 0.38, level: 0.2, decay: 0.45, cutoff: 3500, attack: 0.02 });
  if (type === 'duck') tone(c, o, t, { type: 'square', from: 900, to: 130, glide: 0.42, level: 0.24, decay: 0.5, cutoff: 2400, attack: 0.02 });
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
    'left', 'center', 'right', 'jump', 'duck', 'middle', 'ready', 'grape', 'yay1', 'yay2', 'yay3', 'cheer', 'choose', 'level', 'again',
    ...Object.keys(ITEMS), ...WORLDS.map((w) => w.id),
  ].map(load)));
}

/** Calls `play` for each step of a pattern that is not a rest. */
function eachStep(pattern, t, play) {
  const step = BAR / pattern.length;
  [...pattern].forEach((x, i) => { if (x !== '.') play(x, t + i * step, i); });
}

/** Plays the tune of one bar. Each note continues until the next note, but not longer than one beat and a half. */
function playTune(ctx, out, t, notes, part, key, v) {
  notes.forEach((midi, i) => {
    if (!midi) return;
    const next = notes.findIndex((n, j) => j > i && n);
    const steps = Math.min(3, (next < 0 ? notes.length : next) - i);
    INSTRUMENTS[part.lead](ctx, out, t + i * BEAT / 2, midi + key, { v, length: steps * BEAT / 2 });
  });
}

function playBass(ctx, out, t, [instrument, pattern], root) {
  let low = root - 12;
  while (low < 31) low += 12; // small speakers cannot play a lower note
  eachStep(pattern, t, (x, at) => INSTRUMENTS[instrument](ctx, out, at, low + { r: 0, 5: 7, o: 12 }[x]));
}

function playComp(ctx, out, t, [instrument, pattern, v], notes) {
  const play = (n, at, pan) => INSTRUMENTS[instrument](ctx, out, at, notes[n % notes.length] + 12 + 12 * Math.floor(n / notes.length), { v, pan });
  eachStep(pattern, t, (x, at, i) => {
    if (x === '*') notes.forEach((_, n) => play(n, at + n * 0.01, (n - 1) * 0.3));
    else play(Number(x), at, i % 4 < 2 ? -0.35 : 0.35);
  });
}

function playPad(ctx, out, t, [instrument, v], notes, length = BAR) {
  notes.forEach((n, i) => INSTRUMENTS[instrument](ctx, out, t, n + 12, { v, length, pan: (i - 1) * 0.4 }));
}

/** Schedules all the sounds that start in one bar. */
function scheduleBar(ctx, { tonal: out, beat, tune, echo, signals }, world, moves, bar) {
  const t = bar * BAR;
  const { key, fill, parts } = SOUNDTRACKS[world.id];
  if (bar === SONG_BARS) { // the final chord
    crash(ctx, beat, t);
    DRUMS.kick(ctx, beat, t);
    playPad(ctx, out, t, [parts.finale.pad?.[0] ?? 'strings', 1.6], CHORDS.C.map((n) => n + key), 2);
    [72, 76, 79, 84].forEach((m) => INSTRUMENTS[parts.finale.lead](ctx, tune, t, m + key, { v: 0.8, length: 1 }));
    return;
  }
  const s = sectionAt(world, t);
  const i = bar - s.start;
  const part = parts[s.id];
  const notes = CHORDS[part.chords[i % part.chords.length]].map((n) => n + key);
  const cue = moves.find((m) => m.cueAt === t);

  if (i === 0) {
    crash(ctx, beat, t);
    echo.gain.setValueAtTime(part.echo ?? 0, t);
  }
  for (const [drum, pattern] of Object.entries(part.drums)) eachStep(pattern, t, (x, at) => DRUMS[drum](ctx, beat, at, LOUDNESS[x]));
  // The last bar of a part has a drum roll that becomes louder.
  if (i === s.bars - 1 && s.id !== 'finale') {
    for (let n = 0; n < 8; n++) DRUMS[fill[n % 3 ? 1 : 0]](ctx, beat, t + 2 * BEAT + n * BEAT / 4, 0.6 + n * 0.09);
  }
  if (part.bed) BEDS[part.bed](ctx, out, t);
  if (part.call && !cue && i % 2) CALLS[part.call](ctx, out, t + 3 * BEAT);
  if (part.pad) playPad(ctx, out, t, part.pad, notes);
  if (part.bass) playBass(ctx, out, t, part.bass, notes[0]);
  // The tune and the chords are softer in a bar with an announcement.
  if (part.comp) {
    const [instrument, pattern, v] = part.comp;
    playComp(ctx, out, t, [instrument, pattern, cue ? v * 0.7 : v], notes);
  }
  playTune(ctx, tune, t, part.tune[i % part.tune.length], part, key, cue ? 0.55 : 1);
  if (cue) {
    announce(ctx, signals, t + signalDelay(cue), cue);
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
  const signals = new GainNode(ctx);
  signals.connect(master);
  tonal.connect(master);
  beat.connect(master);

  // The tune goes directly to the output, and also through an echo that is on the beat.
  const tune = new GainNode(ctx);
  const echo = new GainNode(ctx, { gain: 0 });
  const delay = new DelayNode(ctx, { delayTime: BEAT * 0.75, maxDelayTime: 1 });
  tune.connect(tonal);
  tune.connect(echo).connect(new BiquadFilterNode(ctx, { type: 'lowpass', frequency: 2600 })).connect(delay).connect(tonal);
  delay.connect(new GainNode(ctx, { gain: 0.35 })).connect(delay);

  // The music becomes soft for each word and its announcement, and the voice does not go through the music effects.
  const voice = new GainNode(ctx, { gain: VOICE_LEVEL });
  voice.connect(ctx.destination);
  for (const m of moves) {
    const buffer = voices[wordOf(m)];
    const source = new AudioBufferSourceNode(ctx, { buffer });
    source.connect(voice);
    source.start(m.cueAt);
    for (const [bus, low, after] of [[tonal, 0.1, SOFT], [signals, 0.1, 1], [beat, 0.22, 0.8]]) {
      bus.gain.setTargetAtTime(low, Math.max(0, m.cueAt - 0.06), 0.015);
      bus.gain.setTargetAtTime(after, m.cueAt + buffer.duration - 0.03, 0.04);
    }
    const signalEnd = m.cueAt + signalDelay(m) + 0.5;
    for (const bus of [tonal, beat]) bus.gain.setTargetAtTime(1, signalEnd, 0.08);
  }

  // The browser is slow when it holds the sounds of the full song at one time.
  // Thus the render stops before each bar and adds only the sounds of that bar.
  const buses = { tonal, beat, tune, echo, signals };
  scheduleBar(ctx, buses, world, moves, 0);
  for (let bar = 1; bar <= SONG_BARS; bar++) {
    if (ctx.suspend) {
      ctx.suspend(bar * BAR - 0.05).then(() => { scheduleBar(ctx, buses, world, moves, bar); ctx.resume(); });
    } else {
      scheduleBar(ctx, buses, world, moves, bar);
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
    /** A short sound for a step in a menu. */
    tick() {
      effects.gain.value = 0.9;
      tone(ctx, effects, ctx.currentTime, { type: 'triangle', from: 520, to: 780, glide: 0.06, level: 0.3, decay: 0.14 });
    },
    /** `quiet` keeps the sound below a word that the voice speaks at the same time. `target` is a name from HITS. */
    hit(quiet, target) {
      const t = ctx.currentTime;
      effects.gain.value = quiet ? 0.25 : 0.9;
      [84, 88, 91, 96].forEach((m, i) => tone(ctx, effects, t + i * 0.055, { type: 'triangle', from: freq(m), level: 0.32, decay: 0.3 }));
      if (target) HITS[target](ctx, effects, t); else clap(ctx, effects, t, 1.2);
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
