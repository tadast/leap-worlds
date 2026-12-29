// A girl with brown hair and a kitty dress.
import { part, shape } from '../kit.js';
import { arm, both, face, leg } from './common.js';

const SKIN = 0xffe4d2, HAIR = 0x7b4a2b, HAIR_LIGHT = 0x935c38;
const PINK = 0xff6fae, SUN = 0xffd23f, MINT = 0x35d0b8, VIOLET = 0x9b6bff;

/** A white kitty face for the dress. `z` is 1 for the back and -1 for the front. */
function kitty(y, distance, z, scale, tilt) {
  const at = (x, up, out) => [x * scale, y + up * scale, z * (distance + out * scale - up * scale * Math.tan(tilt))];
  const DARK = 0x3a2a3a;
  return [
    part(shape.ball(0.3 * scale, 2), 0xffffff, { at: at(0, 0, 0), size: [1.15, 1, 0.3] }),
    ...both((side) => [
      part(shape.cone(0.12 * scale, 0.24 * scale, 4), 0xffffff, { at: at(side * 0.2, 0.3, 0), turn: [0, 0, -side * 0.3], size: [1, 1, 0.5] }),
      part(shape.cone(0.06 * scale, 0.13 * scale, 4), PINK, { at: at(side * 0.2, 0.29, 0.06), turn: [0, 0, -side * 0.3], size: [1, 1, 0.5] }),
      part(shape.ball(0.045 * scale, 1), DARK, { at: at(side * 0.13, 0.03, 0.1), size: [1, 1.3, 0.6] }),
      part(shape.box(0.16 * scale, 0.018 * scale, 0.02), DARK, { at: at(side * 0.3, -0.05, 0.07), turn: [0, 0, side * 0.12] }),
      part(shape.box(0.16 * scale, 0.018 * scale, 0.02), DARK, { at: at(side * 0.3, -0.11, 0.07), turn: [0, 0, -side * 0.12] }),
    ]),
    part(shape.ball(0.04 * scale, 1), PINK, { at: at(0, -0.06, 0.11), size: [1.3, 0.9, 0.6] }),
  ];
}

export const create = () => ({
  // The skirt has rows of color, and it is wide at the bottom.
  torso: [
    part(shape.tube(0.25, 0.3, 0.42, 12), PINK, { at: [0, 1.27, 0] }),
    part(shape.tube(0.16, 0.24, 0.08, 12), 0xffffff, { at: [0, 1.5, 0] }),
    part(shape.tube(0.31, 0.31, 0.07, 12), 0xffffff, { at: [0, 1.08, 0] }),
    part(shape.tube(0.3, 0.44, 0.17, 14), MINT, { at: [0, 0.98, 0] }),
    part(shape.tube(0.45, 0.57, 0.16, 14), SUN, { at: [0, 0.83, 0] }),
    part(shape.tube(0.58, 0.69, 0.15, 14), VIOLET, { at: [0, 0.69, 0] }),
    ...kitty(0.86, 0.5, 1, 0.95, 0.65),
    ...kitty(1.27, 0.28, -1, 0.6, 0),
  ],
  head: [
    ...face({ skin: SKIN, eyes: 0x3b2415, blush: 0xff9f9a, lips: 0xc2455a }),
    // The hair at the sides goes down to the shoulders.
    ...both((side) => [
      part(shape.pill(0.13, 0.42), HAIR, { at: [side * 0.36, -0.2, 0.04], turn: [0, 0, side * 0.08] }),
      part(shape.ball(0.15, 1), HAIR_LIGHT, { at: [side * 0.4, -0.46, 0.05], size: [1, 0.8, 1] }),
      part(shape.ball(0.2, 1), HAIR, { at: [side * 0.17, 0.27, -0.24], size: [1.15, 0.6, 0.75], turn: [0, 0, side * -0.35] }),
    ]),
    part(shape.ball(0.44, 2), HAIR, { at: [0, 0.08, 0.08], size: [1, 0.96, 0.9] }),
  ],
  arm: arm({ skin: SKIN, sleeve: SUN }),
  leg: leg({ skin: SKIN, sock: 0xffffff, shoe: 0xff4f8b }),
  sway: [{
    on: 'head', at: [0, 0.05, 0.25], rest: -0.1, parts: [
      part(shape.ball(0.4, 2), HAIR, { at: [0, -0.2, 0], size: [1, 0.95, 0.5] }),
      ...[-0.27, -0.09, 0.09, 0.27].map((x, i) => part(shape.ball(0.16, 1), i % 2 ? HAIR : HAIR_LIGHT, { at: [x, -0.5, 0.02], size: [0.9, 0.85, 0.9] })),
    ],
  }],
});
