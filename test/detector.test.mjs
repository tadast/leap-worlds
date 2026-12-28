import test from 'node:test';
import assert from 'node:assert/strict';
import { createDetector } from '../src/detector.js';

const ASPECT = 16 / 9;
const FRAME = 1000 / 30;

// A small random generator with a fixed seed keeps the tests repeatable.
function noise(seed) {
  let s = seed;
  return () => ((s = (s * 16807) % 2147483647) / 2147483647 - 0.5) * 2;
}

// `side`, `up`, and `hipUp` use the torso length as the unit. Positive `side` is the right of the child.
function pose({ side = 0, up = 0, hipUp = up, scale = 1, hipVisible = true }, torso, rnd) {
  const lm = Array.from({ length: 33 }, () => ({ x: 0, y: 0, visibility: 0 }));
  const j = () => rnd() * 0.02 * torso;
  const T = torso * scale;
  const cx = 0.5 * ASPECT - side * torso; // the raw camera image is not mirrored
  const put = (i, x, y, v = 1) => { lm[i] = { x: (x + j()) / ASPECT, y: y + j(), visibility: v }; };
  const shoulderY = 0.5 - 0.5 * T - up * torso;
  const hipY = 0.5 + 0.5 * T - hipUp * torso;
  put(11, cx + 0.3 * T, shoulderY); put(12, cx - 0.3 * T, shoulderY);
  put(23, cx + 0.2 * T, hipY, hipVisible ? 1 : 0.1); put(24, cx - 0.2 * T, hipY, hipVisible ? 1 : 0.1);
  return lm;
}

function run(motion, seconds, { torso = 0.2, seed = 7 } = {}) {
  const rnd = noise(seed);
  const moves = [];
  const d = createDetector({ onMove: (m) => moves.push(m.type) });
  d.calibrate();
  let t = 0, last;
  for (; t < 3300; t += FRAME) last = d.update(pose({}, torso, rnd), t, ASPECT);
  assert.equal(last.phase, 'ready');
  assert.deepEqual(moves, []);
  for (let s = 0; s < seconds; s += FRAME / 1000, t += FRAME) {
    const p = motion(s);
    last = d.update(p && pose(p, torso, rnd), t, ASPECT);
  }
  return { moves, last };
}

const ramp = (s, from, to, a, b) => a + (b - a) * Math.min(1, Math.max(0, (s - from) / (to - from)));
const hop = (s, at, height, dur = 0.5) => {
  const u = (s - at) / dur;
  return u > 0 && u < 1 ? 4 * height * u * (1 - u) : 0;
};

test('small and large children: left, center, right', () => {
  for (const torso of [0.1, 0.2, 0.3]) {
    const { moves } = run((s) => ({
      side: s < 2 ? ramp(s, 0.5, 1, 0, -1.4) : s < 4 ? ramp(s, 2, 2.5, -1.4, 0) : ramp(s, 4, 4.5, 0, 1.4),
    }), 6, { torso });
    assert.deepEqual(moves, ['left', 'center', 'right'], `torso ${torso}`);
  }
});

test('a fast run from left to right does not report center', () => {
  const { moves } = run((s) => ({ side: s < 2 ? ramp(s, 0, 0.5, 0, -1.4) : ramp(s, 2, 2.5, -1.4, 1.4) }), 4);
  assert.deepEqual(moves, ['left', 'right']);
});

test('one jump gives one jump, also with bent knees before and after', () => {
  const { moves } = run((s) => {
    const crouch = -(hop(s, 0.7, 0.35, 0.3) + hop(s, 1.5, 0.55, 0.35));
    const up = hop(s, 1, 0.45) + crouch;
    return { up, hipUp: up };
  }, 3);
  assert.deepEqual(moves, ['jump']);
});

test('three jumps in sequence give three jumps', () => {
  const { moves } = run((s) => ({ up: hop(s, 0.5, 0.4) + hop(s, 1.2, 0.4) + hop(s, 1.9, 0.4) }), 3);
  assert.deepEqual(moves, ['jump', 'jump', 'jump']);
});

test('a duck gives one duck, and the return to standing is not a jump', () => {
  const { moves, last } = run((s) => {
    const up = s < 2 ? ramp(s, 0.5, 0.8, 0, -0.9) : ramp(s, 2, 2.2, -0.9, 0);
    return { up, hipUp: up * 0.8 };
  }, 4);
  assert.deepEqual(moves, ['duck']);
  assert.equal(last.action, 'none');
});

test('a jump in a side lane keeps the lane', () => {
  const { moves, last } = run((s) => ({ side: ramp(s, 0, 0.5, 0, 1.4), up: hop(s, 1.5, 0.4) }), 3);
  assert.deepEqual(moves, ['right', 'jump']);
  assert.equal(last.lane, 'right');
});

test('a small dance bounce and lifted arms give no move', () => {
  const { moves } = run((s) => ({
    side: 0.3 * Math.sin(s * 3),
    up: 0.08 * Math.sin(s * 12) + ramp(s, 2, 2.2, 0, 0.18),
    hipUp: 0.08 * Math.sin(s * 12),
  }), 6);
  assert.deepEqual(moves, []);
});

test('a slow walk to the camera gives no move', () => {
  const { moves } = run((s) => ({ scale: ramp(s, 0, 6, 1, 1.5) }), 8);
  assert.deepEqual(moves, []);
});

test('lost frames during a jump do not stop the detection', () => {
  let n = 0;
  const { moves } = run((s) => (n++ % 3 === 0 ? null : { up: hop(s, 1, 0.45) }), 3);
  assert.deepEqual(moves, ['jump']);
});

test('a jump works when the camera does not see the hips', () => {
  const { moves } = run((s) => ({ up: hop(s, 1, 0.5), hipVisible: s < 0.5 }), 3);
  assert.deepEqual(moves, ['jump']);
});

test('calibration waits until it sees the body', () => {
  const d = createDetector();
  d.calibrate();
  let r;
  for (let t = 0; t < 6000; t += FRAME) r = d.update(null, t, ASPECT);
  assert.equal(r.phase, 'calibrating');
  assert.equal(r.progress, 0);
});
