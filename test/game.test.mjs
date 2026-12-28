import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { createMoves, SONG_BARS, SONG_SECONDS, BAR, FINALE, PICK_LEAD, sectionAt } from '../src/song.js';
import { WORLDS, worldOf } from '../src/worlds.js';
import { createJudge } from '../src/judge.js';
import { createSelector } from '../src/selector.js';
import { ITEMS, LANES, isLane, wordOf } from '../src/moves.js';
import { createTrack, obstacleDistance, PUSH_GAP } from '../src/view3d/track.js';

// A small random generator with a fixed seed keeps the tests repeatable.
const seeded = (seed) => () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const JUNGLE = worldOf('jungle');
const MOVES = createMoves(JUNGLE, seeded(11));
const gamesOf = (world) => Array.from({ length: 300 }, (_, i) => createMoves(world, seeded(i * 97 + 1)));
const GAMES = gamesOf(JUNGLE);

const play = (player, step = 1 / 60) => {
  const results = [];
  const judge = createJudge(MOVES, (r) => results.push(r));
  for (let t = 0; t <= SONG_SECONDS; t += step) judge.update(t, player(t));
  return { judge, results };
};
const still = () => ({ lane: 'center', action: 'none' });

test('in each world, the sections fill the song without gaps', () => {
  for (const world of WORLDS) {
    let bar = 0;
    for (const s of world.sections) { assert.equal(s.start, bar, `${world.id} ${s.id}`); bar += s.bars; }
    assert.equal(bar, SONG_BARS);
    assert.equal(world.sections.at(-1).start * BAR, FINALE);
  }
});

test('in each world, a move comes after its announcement, and the next announcement is not before the hit', () => {
  for (const world of WORLDS) {
    const moves = createMoves(world, seeded(5));
    assert.equal(moves.length, { jungle: 24, mall: 24, snow: 24, garden: 20, egypt: 26 }[world.id]);
    moves.forEach((m, i) => {
      assert.equal(m.hitAt - m.cueAt, m.item ? PICK_LEAD : BAR);
      assert.ok(m.hitAt <= FINALE);
      if (i) assert.ok(m.cueAt >= moves[i - 1].hitAt);
    });
  }
});

test('in 300 random games of each world, each lane move changes the lane', () => {
  for (const world of WORLDS) for (const game of gamesOf(world)) {
    let lane = 'center';
    for (const m of game.filter((x) => isLane(x.type))) {
      assert.notEqual(m.type, lane);
      lane = m.type;
    }
  }
});

test('in 300 random games, each pick shows three different things of one set, and one is correct', () => {
  for (const id of ['mall', 'garden', 'egypt']) for (const game of gamesOf(worldOf(id))) {
    const picks = game.filter((m) => m.item);
    assert.equal(picks.length, { mall: 6, garden: 16, egypt: 4 }[id]);
    picks.forEach((m, i) => {
      const names = LANES.map((lane) => m.items[lane]);
      assert.equal(new Set(names).size, 3);
      assert.equal(new Set(names.map((n) => ITEMS[n].set)).size, 1);
      assert.equal(m.items[m.type], m.item);
      if (i) assert.notEqual(m.item, picks[i - 1].item);
    });
  }
});

test('each word and each world has a voice file', () => {
  const words = [...WORLDS.flatMap((w) => [w.id, ...createMoves(w).map(wordOf)]), ...Object.keys(ITEMS), 'choose', 'again', 'middle', 'ready', 'grape'];
  for (const w of words) assert.ok(existsSync(new URL(`../audio/voice/${w}.wav`, import.meta.url)), w);
});

test('the level menu moves one step for each side step, and a jump chooses', () => {
  const s = createSelector();
  const at = (t, lane, action = 'none') => s.update(t, { lane, action });
  assert.equal(at(0, 'center', 'jump'), 0, 'a jump that started before the menu does not count');
  assert.equal(at(0.5, 'center'), 0);
  assert.equal(at(1, 'right'), 1);
  assert.equal(at(1.5, 'right'), 0);
  assert.equal(at(1.8, 'center'), 0);
  assert.equal(at(2, 'left'), -1);
  assert.equal(at(3.5, 'left'), -1, 'a player who stays at one side continues');
  assert.equal(at(3.6, 'left', 'jump'), 'choose');
  assert.equal(at(3.7, 'left', 'jump'), 0, 'one jump chooses one time');
});

test('in 300 random games, each level has the correct moves and enough variation', () => {
  for (const game of GAMES) {
    const level = (id) => game.filter((m) => m.section === id).map((m) => m.type);
    const [river, caves, volcano] = ['river', 'caves', 'volcano'].map(level);
    assert.deepEqual([river.length, caves.length, volcano.length], [6, 6, 12]);
    assert.deepEqual([...new Set(river)].sort(), ['center', 'left', 'right']);
    assert.deepEqual([...new Set(caves)].sort(), ['duck', 'jump']);
    assert.equal(new Set(volcano).size, 5);
    caves.forEach((x, i) => assert.ok(!(x === caves[i - 1] && x === caves[i - 2])));
    volcano.forEach((x, i) => assert.notEqual(x, volcano[i - 1]));
  }
});

test('the games are different', () => {
  const keys = new Set(GAMES.map((g) => g.map((m) => m.type).join()));
  assert.ok(keys.size > 295, `${keys.size} different games of 300`);
});

test('sectionAt gives the correct section at the borders', () => {
  assert.equal(sectionAt(JUNGLE, -1).id, 'intro');
  assert.equal(sectionAt(JUNGLE, 8).id, 'river');
  assert.equal(sectionAt(JUNGLE, 31.99).id, 'river');
  assert.equal(sectionAt(JUNGLE, 80).id, 'finale');
});

test('a perfect player gets 24 hits and 2400 points', () => {
  const { judge } = play((t) => {
    const lane = MOVES.findLast((m) => isLane(m.type) && t >= m.hitAt - 0.4)?.type ?? 'center';
    const action = MOVES.find((m) => !isLane(m.type) && t >= m.hitAt - 0.2 && t < m.hitAt + 0.2)?.type ?? 'none';
    return { lane, action };
  });
  assert.equal(judge.hits, 24);
  assert.equal(judge.score, 2400);
});

test('a player who stands still gets points for each move, but fewer', () => {
  const { judge, results } = play(still);
  assert.equal(results.length, 24);
  assert.ok(judge.score >= 24 * 25);
  assert.ok(judge.hits < 12);
});

test('the time window accepts 0.45 s and rejects 0.6 s, early and late', () => {
  for (const [shift, hit] of [[-0.6, false], [-0.45, true], [0.45, true], [0.6, false]]) {
    const move = [{ type: 'jump', cueAt: 0, hitAt: 2 }];
    const out = [];
    const judge = createJudge(move, (r) => out.push(r.hit));
    for (let t = 0; t < 4; t += 0.01) {
      judge.update(t, { lane: 'center', action: Math.abs(t - 2 - shift) < 0.02 ? 'jump' : 'none' });
    }
    assert.deepEqual(out, [hit], `shift ${shift}`);
  }
});

test('a duck that starts early and continues to the beat is a hit', () => {
  const out = [];
  const judge = createJudge([{ type: 'duck', cueAt: 0, hitAt: 2 }], (r) => out.push(r.hit));
  for (let t = 0; t < 4; t += 0.05) judge.update(t, { lane: 'center', action: t > 0.8 && t < 2.1 ? 'duck' : 'none' });
  assert.deepEqual(out, [true]);
});

test('a long pause between frames still gives one result for each move', () => {
  const { results } = play(still, 7);
  const judge = createJudge(MOVES, (r) => results.push(r));
  results.length = 0;
  judge.update(0, still());
  judge.update(SONG_SECONDS, still());
  assert.equal(results.length, 24);
});

test('in each world, the explorer meets each obstacle on the beat, and stops on the stage', () => {
  for (const world of WORLDS) {
    const track = createTrack(world.speed);
    for (const m of createMoves(world)) assert.ok(Math.abs(track.distanceAt(m.hitAt) - m.hitAt * world.speed) < 1e-9);
    assert.equal(track.distanceAt(-1), 0);
    assert.equal(track.distanceAt(SONG_SECONDS), track.stage);
    for (let t = 0; t < SONG_SECONDS; t += 0.1) assert.ok(track.distanceAt(t + 0.1) >= track.distanceAt(t));
  }
});

test('the explorer pushes an obstacle until the result, then goes past it', () => {
  assert.equal(obstacleDistance(100, 50, null), 100);
  assert.equal(obstacleDistance(100, 103, null), 103 + PUSH_GAP);
  assert.equal(obstacleDistance(100, 110, 104), 104);
});
