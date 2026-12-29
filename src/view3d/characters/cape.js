// A girl with two black braids, a purple suit, and a cape with a star.
import { part, shape } from '../kit.js';
import { arm, both, face, leg, star } from './common.js';

const SKIN = 0xc98a5c, HAIR = 0x1d1826, HAIR_LIGHT = 0x2e2740;
const SUIT = 0x8a45e6, GOLD = 0xffc629, PINK = 0xff4f9a;

export const create = () => ({
  torso: [
    part(shape.tube(0.25, 0.27, 0.5, 12), SUIT, { at: [0, 1.25, 0] }),
    part(shape.ball(0.29, 2), SUIT, { at: [0, 0.94, 0], size: [1, 0.7, 0.92] }),
    part(shape.tube(0.29, 0.29, 0.08, 12), GOLD, { at: [0, 1.04, 0] }),
    part(shape.tube(0.3, 0.42, 0.13, 14), PINK, { at: [0, 0.95, 0] }),
    part(shape.tube(0.17, 0.27, 0.1, 12), GOLD, { at: [0, 1.51, 0] }),
    part(star(0.15, 0.04), GOLD, { at: [0, 1.29, -0.3] }),
  ],
  head: [
    ...face({ skin: SKIN, eyes: 0x24130c, blush: 0xe07f62, lips: 0xa52c48 }),
    part(shape.ball(0.43, 2), HAIR, { at: [0, 0.08, 0.08], size: [1, 0.96, 0.92] }),
    ...both((side) => [
      part(shape.ball(0.21, 1), HAIR, { at: [side * 0.18, 0.27, -0.21], size: [1.1, 0.6, 0.8], turn: [0, 0, side * -0.5] }),
      part(shape.box(0.11, 0.028, 0.03), HAIR, { at: [side * 0.15, 0.14, -0.36], turn: [0, 0, side * -0.05] }),
      part(shape.ball(0.035, 1), GOLD, { at: [side * 0.37, -0.15, -0.08] }),
    ]),
    // The hair band.
    ...[-3, -2, -1, 0, 1, 2, 3].map((i) => part(shape.ball(0.065, 1), i % 2 ? GOLD : PINK, { at: [Math.sin(i * 0.36) * 0.43, 0.1 + Math.cos(i * 0.36) * 0.4, 0.02] })),
  ],
  arm: arm({ skin: SKIN, sleeve: SUIT, long: true }),
  leg: leg({ skin: SUIT, sock: GOLD, shoe: PINK, sole: 0xffffff }),
  sway: [
    ...both((side) => ({
      on: 'head', at: [side * 0.36, -0.1, 0.12], rest: -0.1, parts: [
        ...[0, 1, 2, 3, 4].map((i) => part(shape.ball(0.115 - i * 0.008, 1), i % 2 ? HAIR_LIGHT : HAIR, { at: [side * (0.05 + i * 0.022), -0.08 - i * 0.125, 0], size: [1, 0.85, 1] })),
        part(shape.ball(0.08, 1), PINK, { at: [side * 0.15, -0.67, 0], size: [1.1, 0.7, 1.1] }),
        part(shape.cone(0.08, 0.17, 6), HAIR, { at: [side * 0.155, -0.78, 0], turn: [Math.PI, 0, 0] }),
      ],
    })),
    {
      on: 'torso', at: [0, 1.47, 0.24], rest: -0.12, sit: -0.3, parts: [
        part(shape.tube(0.26, 0.52, 0.82, 10), GOLD, { at: [0, -0.4, 0.02], size: [1, 1, 0.14] }),
        part(shape.tube(0.51, 0.54, 0.07, 10), PINK, { at: [0, -0.83, 0.02], size: [1, 1, 0.16] }),
        part(star(0.24, 0.04), PINK, { at: [0, -0.44, 0.06] }),
      ],
    },
  ],
});
