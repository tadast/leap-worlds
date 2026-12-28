import test from 'node:test';
import assert from 'node:assert/strict';
import { WORLDS } from '../src/worlds.js';
import { CHORDS, SOUNDTRACKS } from '../src/soundtracks.js';
import { BEDS, CALLS, DRUMS, INSTRUMENTS } from '../src/instruments.js';

const PARTS = WORLDS.flatMap((w) => w.sections.map((s) => ({ name: `${w.id} ${s.id}`, bars: s.bars, part: SOUNDTRACKS[w.id].parts[s.id] })));
const hits = (pattern, step) => pattern[step] !== '.';

test('each part of each world has music that uses only known instruments, drums, and chords', () => {
  for (const { name, bars, part } of PARTS) {
    assert.ok(part, name);
    for (const x of [part.lead, part.bass?.[0], part.comp?.[0], part.pad?.[0]]) if (x) assert.ok(INSTRUMENTS[x], `${name}: ${x}`);
    for (const x of Object.keys(part.drums)) assert.ok(DRUMS[x], `${name}: ${x}`);
    for (const x of part.chords) assert.ok(CHORDS[x], `${name}: ${x}`);
    if (part.bed) assert.ok(BEDS[part.bed], name);
    if (part.call) assert.ok(CALLS[part.call], name);
    assert.ok(part.tune.length <= bars, name);
  }
  for (const [id, { fill }] of Object.entries(SOUNDTRACKS)) for (const x of fill) assert.ok(DRUMS[x], `${id}: ${x}`);
});

test('each tune has 8 notes in a bar, and each pattern fits on the beat', () => {
  for (const { name, part } of PARTS) {
    for (const bar of part.tune) assert.equal(bar.length, 8, name);
    for (const pattern of Object.values(part.drums)) assert.match(pattern, /^[Xxo.]{16}$/, name);
    if (part.bass) assert.match(part.bass[1], /^[r5o.]{8}$/, name);
    if (part.comp) assert.match(part.comp[1], /^[\d*.]{16}$/, name);
    assert.equal(part.tune.length % part.chords.length, 0, `${name}: the chords and the tune repeat together`);
  }
});

test('in each part, the player hears a drum on each beat, and a low drum on beats 1 and 3', () => {
  for (const { name, part } of PARTS) {
    const all = Object.values(part.drums);
    const low = ['kick', 'taiko', 'dum'].map((d) => part.drums[d]).filter(Boolean);
    for (const step of [0, 4, 8, 12]) assert.ok(all.some((p) => hits(p, step)), `${name}: step ${step}`);
    for (const step of [0, 8]) assert.ok(low.some((p) => hits(p, step)), `${name}: step ${step}`);
  }
});

test('no two worlds share a tune or a lead instrument', () => {
  const leads = Object.values(SOUNDTRACKS).map(({ parts }) => new Set(Object.values(parts).map((p) => p.lead)));
  leads.forEach((a, i) => leads.slice(i + 1).forEach((b) => assert.ok([...a].every((x) => !b.has(x)))));
  assert.equal(new Set(PARTS.map(({ part }) => JSON.stringify(part.tune))).size, PARTS.length);
});

test('the first note of each bar belongs to the chord', () => {
  for (const { name, part } of PARTS) part.tune.forEach((bar, i) => {
    const first = bar.find(Boolean) % 12;
    const chord = part.chords[i % part.chords.length].replace('C5', 'C'); // the open chord leaves its third for the tune
    assert.ok(CHORDS[chord].some((n) => n % 12 === first), `${name}, bar ${i + 1}`);
  });
});
