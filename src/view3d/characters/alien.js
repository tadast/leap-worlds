// A small green alien with one big eye, two antennae, and a jet pack.
import { part, shape } from '../kit.js';
import { belly, both, smile } from './common.js';

const GREEN = 0x6fdc4a, LIGHT = 0xc9f79a, SPOT = 0x2fae5e, PINK = 0xff5fc0;
const STEEL = 0xd5dde8, RED = 0xf0384f, GOLD = 0xffc93c;

export const create = () => ({
  torso: [
    part(shape.ball(0.4, 2), GREEN, { at: [0, 1.12, 0], size: [0.95, 1.12, 0.88] }),
    belly(LIGHT, 1.2, [0.22, 0.2], -0.31),
    part(shape.tube(0.39, 0.39, 0.09, 12), STEEL, { at: [0, 0.94, 0], size: [0.96, 1, 0.9] }),
    part(shape.ball(0.08, 1), GOLD, { at: [0, 0.94, -0.36], size: [1, 1, 0.5] }),
    // The jet pack.
    part(shape.box(0.34, 0.34, 0.12), STEEL, { at: [0, 1.22, 0.36] }),
    part(shape.ball(0.07, 1), GOLD, { at: [0, 1.24, 0.43] }),
    ...both((side) => [
      part(shape.tube(0.1, 0.1, 0.42, 10), RED, { at: [side * 0.17, 1.2, 0.42] }),
      part(shape.cone(0.1, 0.16, 10), 0xffffff, { at: [side * 0.17, 1.49, 0.42] }),
      part(shape.tube(0.07, 0.11, 0.1, 10), 0x5b6675, { at: [side * 0.17, 0.95, 0.42] }),
    ]),
  ],
  head: [
    part(shape.ball(0.44, 2), GREEN, { size: [1.12, 0.94, 0.96] }),
    // The eye.
    part(shape.ball(0.215, 2), 0xffffff, { at: [0, 0.09, -0.3], size: [1, 1, 0.75] }),
    part(shape.ball(0.125, 2), 0x7a3fd6, { at: [0, 0.085, -0.415], size: [1, 1, 0.5] }),
    part(shape.ball(0.075, 1), 0x161020, { at: [0, 0.085, -0.455], size: [1, 1, 0.5] }),
    part(shape.ball(0.03, 1), 0xffffff, { at: [0.045, 0.135, -0.485] }),
    ...both((side) => [
      part(shape.ball(0.07, 1), PINK, { at: [side * 0.3, -0.1, -0.29], size: [1.1, 0.7, 0.4] }),
      part(shape.cone(0.1, 0.3, 6), GREEN, { at: [side * 0.55, 0.06, 0], turn: [0, 0, side * -1.25], size: [1, 1, 0.6] }),
    ]),
    smile(0x2b6b2b, { at: [0, -0.15, -0.39], size: 0.12 }),
    part(shape.box(0.055, 0.06, 0.03), 0xffffff, { at: [0.045, -0.225, -0.385] }),
    ...[[0.18, 0.24, 0.3, 0.1], [-0.2, 0.1, 0.37, 0.12], [0.08, -0.14, 0.41, 0.08]].map(([x, y, z, r]) => part(shape.ball(r, 1), SPOT, { at: [x, y, z], size: [1, 1, 0.5] })),
  ],
  arm: () => [
    part(shape.pill(0.09, 0.42), GREEN, { at: [0, -0.26, 0] }),
    part(shape.ball(0.12, 1), GREEN, { at: [0, -0.58, 0] }),
    ...[-1, 0, 1].map((i) => part(shape.ball(0.055, 1), LIGHT, { at: [0, -0.69 + Math.abs(i) * 0.03, i * 0.09] })),
  ],
  leg: () => [
    part(shape.pill(0.11, 0.36), GREEN, { at: [0, -0.28, 0] }),
    part(shape.tube(0.14, 0.13, 0.16, 8), STEEL, { at: [0, -0.54, 0] }),
    part(shape.ball(0.17, 1), RED, { at: [0, -0.68, -0.06], size: [0.85, 0.6, 1.3] }),
  ],
  sway: both((side) => ({
    on: 'head', at: [side * 0.17, 0.34, 0], rest: 0, parts: [
      part(shape.tube(0.025, 0.035, 0.32, 6), SPOT, { at: [side * 0.05, 0.15, 0], turn: [0, 0, side * -0.3] }),
      part(shape.ball(0.095, 1), side < 0 ? PINK : GOLD, { at: [side * 0.1, 0.33, 0] }),
    ],
  })),
});
