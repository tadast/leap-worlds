// A girl with two black hair puffs, a teal and orange dress, and butterfly wings.
import { part, random, shape } from '../kit.js';
import { arm, both, face, leg } from './common.js';

const SKIN = 0x7d4a2e, HAIR = 0x2a1c18, HAIR_LIGHT = 0x3b2922;
const TEAL = 0x12b8a8, ORANGE = 0xff8a3c, PEACH = 0xffc08a, PINK = 0xff5fae, SUN = 0xffd23f;

/** A ball of small curls. */
function puff(side) {
  const r = random(31 + side), center = [side * 0.36, 0.34, 0.1];
  return [part(shape.ball(0.2, 1), HAIR, { at: center }), ...Array.from({ length: 16 }, (_, i) => {
    const y = 1 - (i / 15) * 2, a = i * 2.4, w = Math.sqrt(1 - y * y);
    return part(shape.ball(r(0.075, 0.1), 1), i % 3 ? HAIR : HAIR_LIGHT, { at: [center[0] + Math.cos(a) * w * 0.17, center[1] + y * 0.17, center[2] + Math.sin(a) * w * 0.17] });
  })];
}

export const create = () => ({
  torso: [
    part(shape.tube(0.24, 0.28, 0.44, 12), TEAL, { at: [0, 1.27, 0] }),
    part(shape.tube(0.16, 0.23, 0.07, 12), SUN, { at: [0, 1.51, 0] }),
    part(shape.tube(0.29, 0.29, 0.07, 12), SUN, { at: [0, 1.05, 0] }),
    part(shape.tube(0.29, 0.5, 0.18, 9), ORANGE, { at: [0, 0.94, 0] }),
    part(shape.tube(0.42, 0.6, 0.16, 9), PEACH, { at: [0, 0.82, 0], turn: [0, 0.35, 0] }),
    // A flower on the front.
    ...[0, 1, 2, 3, 4].map((i) => part(shape.ball(0.055, 1), PINK, { at: [Math.sin(i * 1.257) * 0.075, 1.3 + Math.cos(i * 1.257) * 0.075, -0.27], size: [1, 1, 0.5] })),
    part(shape.ball(0.045, 1), SUN, { at: [0, 1.3, -0.29] }),
  ],
  head: [
    ...face({ skin: SKIN, eyes: 0x1c100b, blush: 0xb8604a, lips: 0x9a2c48 }),
    part(shape.ball(0.41, 2), HAIR, { at: [0, 0.08, 0.07], size: [1, 0.96, 0.92] }),
    ...both((side) => [
      ...puff(side),
      part(shape.ball(0.1, 1), SUN, { at: [side * 0.27, 0.24, 0.07] }),
      part(shape.ball(0.19, 1), HAIR, { at: [side * 0.17, 0.26, -0.2], size: [1.15, 0.55, 0.8], turn: [0, 0, side * -0.4] }),
      part(shape.box(0.11, 0.028, 0.03), HAIR, { at: [side * 0.15, 0.14, -0.36], turn: [0, 0, side * -0.05] }),
      part(shape.ball(0.035, 1), SUN, { at: [side * 0.37, -0.13, -0.04] }),
    ]),
  ],
  arm: arm({ skin: SKIN, sleeve: ORANGE }),
  leg: leg({ skin: SKIN, sock: SUN, shoe: TEAL, sole: 0xffffff }),
  sway: [{
    on: 'torso', at: [0, 1.25, 0.27], rest: -0.05, sit: -0.1, parts: [
      part(shape.pill(0.05, 0.4), 0x5a3a7a, { at: [0, 0, 0.03] }),
      ...both((side) => [
        part(shape.ball(0.34, 2), PINK, { at: [side * 0.36, 0.2, 0.06], turn: [0, 0, side * -0.6], size: [0.85, 1.15, 0.1] }),
        part(shape.ball(0.25, 2), ORANGE, { at: [side * 0.28, -0.2, 0.06], turn: [0, 0, side * 0.7], size: [0.85, 1.1, 0.1] }),
        part(shape.ball(0.13, 1), SUN, { at: [side * 0.43, 0.26, 0.085], size: [1, 1, 0.2] }),
        part(shape.ball(0.08, 1), 0xffffff, { at: [side * 0.31, -0.23, 0.08], size: [1, 1, 0.2] }),
      ]),
    ],
  }],
});
