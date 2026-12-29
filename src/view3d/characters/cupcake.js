// A birthday cupcake that winks. It has a smile like a "W" and a party hat.
import * as THREE from 'three';
import { part, shape } from '../kit.js';
import { both } from './common.js';

const FROSTING = 0xffa9d6, CREAM = 0xffd3ea, WRAPPER = 0x2fc4d6, WHITE = 0xffffff, DARK = 0x4a1f3d, BLUSH = 0xff5f9e;
const PURPLE = 0x8a4fe8, YELLOW = 0xffd23f, SPONGE = 0xf2c27e;
const SPRINKLES = [YELLOW, PURPLE, 0x35d0b8, 0xff5a4f, WHITE];
const HAT = { at: [0.07, 0.92, 0.02], lean: -0.14 };

/** A round line. It is the lower half of a circle, or the upper half when `up` is true. */
const curve = (size, thick, { at, turn: [x, y], up = false }) => part(new THREE.TorusGeometry(size, thick, 6, 14, Math.PI), DARK, { at, turn: [x, y, up ? 0 : Math.PI] });

/** Puts parts around the cup or the frosting. `place(angle, i)` gives one part. */
const around = (n, place) => Array.from({ length: n }, (_, i) => place((i / n) * Math.PI * 2, i));

/** The place of a point on the hat. `u` is 0 at the bottom and 1 at the top. */
const onHat = (u, angle) => {
  const r = 0.27 * (1 - u) + 0.01, y = (u - 0.5) * 0.62, x = Math.sin(angle) * r;
  const [c, s] = [Math.cos(HAT.lean), Math.sin(HAT.lean)];
  return [HAT.at[0] + x * c - y * s, HAT.at[1] + x * s + y * c, HAT.at[2] + Math.cos(angle) * r];
};

export const create = () => ({
  // The paper cup. It is wide at the top, and it has folds.
  torso: [
    part(shape.tube(0.5, 0.35, 0.84, 20), WRAPPER, { at: [0, 1.02, 0] }),
    ...around(14, (a) => part(shape.box(0.09, 0.86, 0.05), WHITE, { at: [Math.sin(a) * 0.425, 1.02, Math.cos(a) * 0.425], turn: [0.177, a, 0], order: 'YXZ' })),
    part(shape.tube(0.48, 0.5, 0.1, 20), SPONGE, { at: [0, 1.47, 0] }),
  ],
  head: [
    // The frosting: a round layer with the face, a soft edge, and two smaller layers.
    part(shape.ball(0.52, 3), FROSTING, { at: [0, 0.02, 0], size: [1.08, 0.88, 1.02] }),
    ...around(11, (a, i) => part(shape.ball(0.16, 1), i % 2 ? FROSTING : CREAM, { at: [Math.sin(a) * 0.45, -0.31 - (i % 2) * 0.04, Math.cos(a) * 0.43] })),
    part(shape.ball(0.4, 2), CREAM, { at: [0, 0.36, 0.02], size: [1, 0.55, 1] }),
    part(shape.ball(0.28, 2), FROSTING, { at: [0.03, 0.53, 0.02], size: [1, 0.55, 1] }),
    // The face has one open eye, and the other eye winks.
    part(shape.ball(0.1, 2), DARK, { at: [0.21, 0.09, -0.465], size: [1, 1.3, 0.5], turn: [0, -0.4, 0] }),
    part(shape.ball(0.036, 1), WHITE, { at: [0.24, 0.145, -0.515] }),
    part(shape.ball(0.018, 1), WHITE, { at: [0.19, 0.045, -0.525] }),
    curve(0.1, 0.028, { at: [-0.21, 0.05, -0.49], turn: [0.1, 0.4], up: true }),
    ...both((side) => [
      part(shape.ball(0.085, 1), BLUSH, { at: [side * 0.38, -0.05, -0.365], size: [1.1, 0.65, 0.4], turn: [0, -side * 0.75, 0] }),
      // The two halves of the "W" meet in the middle.
      curve(0.1, 0.025, { at: [side * 0.1, -0.06, -0.52], turn: [-0.15, -side * 0.18] }),
      part(shape.ball(0.03, 1), DARK, { at: [side * 0.198, -0.055, -0.5] }),
    ]),
    part(shape.ball(0.027, 1), DARK, { at: [0, -0.058, -0.54] }),
    // Sprinkles on the sides and on the back. The face stays clean.
    ...around(17, (a, i) => {
      const angle = -2.1 + (i / 16) * 4.2, y = [0.2, -0.04, 0.12][i % 3], r = Math.sqrt(1 - ((y - 0.02) / 0.458) ** 2);
      return part(shape.pill(0.022, 0.07), SPRINKLES[i % 5], { at: [Math.sin(angle) * 0.565 * r, y, Math.cos(angle) * 0.535 * r], turn: [0, angle, 0.6 + i * 1.3], order: 'YXZ' });
    }),
    // The party hat.
    part(shape.cone(0.27, 0.62, 18), PURPLE, { at: HAT.at, turn: [0, 0, HAT.lean] }),
    part(shape.tube(0.275, 0.29, 0.06, 18), YELLOW, { at: onHat(0.03, 0).map((v, i) => (i === 2 ? HAT.at[2] : v)), turn: [0, 0, HAT.lean] }),
    ...around(15, (a, i) => part(shape.ball(0.042, 1), SPRINKLES[[0, 2, 4][i % 3]], { at: onHat(0.17 + (i % 3) * 0.2, i * 2.4) })),
  ],
  arm: (side) => [
    part(shape.pill(0.095, 0.56), CREAM, { at: [0, -0.36, 0] }),
    part(shape.ball(0.14, 1), WHITE, { at: [0, -0.74, 0] }),
    part(shape.ball(0.055, 1), WHITE, { at: [side * -0.12, -0.68, -0.04] }), // the thumb
  ],
  leg: () => [
    part(shape.pill(0.09, 0.36), CREAM, { at: [0, -0.32, 0] }),
    part(shape.tube(0.12, 0.115, 0.1, 9), WHITE, { at: [0, -0.54, 0] }),
    part(shape.ball(0.17, 1), PURPLE, { at: [0, -0.68, -0.06], size: [0.85, 0.6, 1.3] }),
  ],
  sway: [
    { on: 'head', at: onHat(1, 0), rest: 0, parts: [ // the soft ball on the hat, with paper ribbons
      part(shape.ball(0.095, 1), YELLOW, { at: [0, 0.04, 0] }),
      ...around(6, (a, i) => part(shape.box(0.035, 0.2, 0.012), SPRINKLES[i % 5], { at: [Math.sin(a) * 0.12, 0.0, Math.cos(a) * 0.12], turn: [-0.75, a, 0], order: 'YXZ' })),
    ] },
  ],
});
