// A boy with straight black hair, a green jacket, and a red guitar on his back.
import { part, shape } from '../kit.js';
import { arm, belly, both, face, leg, star } from './common.js';

const SKIN = 0xc98a5c, HAIR = 0x1d1826, HAIR_LIGHT = 0x2e2740;
const JACKET = 0x2fae4e, SHIRT = 0xfff4e0, GOLD = 0xffc629, JEANS = 0x3d4a78, RED = 0xe8303f, WOOD = 0x8a5a34;

const TILT = 0.6;
/** A place on the guitar. `up` goes along the neck. */
const along = (up, z) => [Math.sin(TILT) * up, Math.cos(TILT) * up, z];
const disk = (r, depth, color, up, z) => part(shape.tube(r, r, depth, 14), color, { at: along(up, z), turn: [Math.PI / 2, 0, 0] });
const board = (w, h, depth, color, up, z) => part(shape.box(w, h, depth), color, { at: along(up, z), turn: [0, 0, -TILT] });

export const create = () => ({
  torso: [
    part(shape.tube(0.25, 0.29, 0.5, 12), JACKET, { at: [0, 1.25, 0] }),
    belly(SHIRT, 1.25, [0.14, 0.25], -0.22),
    part(star(0.09, 0.03), RED, { at: [0, 1.3, -0.33] }),
    part(shape.tube(0.17, 0.26, 0.1, 12), GOLD, { at: [0, 1.51, 0] }),
    part(shape.ball(0.3, 2), JEANS, { at: [0, 0.92, 0], size: [1, 0.7, 0.92] }),
    part(shape.tube(0.3, 0.3, 0.07, 12), GOLD, { at: [0, 1.01, 0] }),
  ],
  head: [
    ...face({ skin: SKIN, eyes: 0x24130c, blush: 0xe07f62, lips: 0x9a3040 }),
    part(shape.ball(0.42, 2), HAIR, { at: [0, 0.08, 0.08], size: [1, 0.95, 0.9] }),
    // The hair at the front goes up and to one side.
    ...[[-0.24, 0.29, 0.15], [-0.08, 0.36, 0.17], [0.1, 0.38, 0.17], [0.25, 0.31, 0.14]].map(([x, y, r], i) =>
      part(shape.ball(r, 1), i % 2 ? HAIR_LIGHT : HAIR, { at: [x, y, -0.2], turn: [0, 0, -0.4], size: [1.25, 0.85, 1] })),
    ...both((side) => [
      part(shape.ball(0.08, 1), SKIN, { at: [side * 0.38, -0.03, -0.02], size: [0.6, 1, 0.9] }),
      part(shape.box(0.12, 0.03, 0.03), HAIR, { at: [side * 0.15, 0.15, -0.355], turn: [0, 0, side * -0.05] }),
    ]),
  ],
  arm: arm({ skin: SKIN, sleeve: JACKET, long: true }),
  leg: leg({ skin: JEANS, sock: SHIRT, shoe: 0xff8a1f, sole: 0xffffff }),
  sway: [{
    on: 'torso', at: [0, 1.2, 0.3], rest: -0.05, sit: -0.1, parts: [
      disk(0.24, 0.1, RED, -0.2, 0.06), disk(0.18, 0.1, RED, 0.06, 0.06),
      disk(0.2, 0.02, 0xff6a5a, -0.2, 0.12), disk(0.075, 0.02, 0x2a1414, -0.04, 0.13),
      board(0.16, 0.04, 0.03, WOOD, -0.27, 0.135),
      board(0.075, 0.62, 0.05, WOOD, 0.42, 0.09), board(0.13, 0.17, 0.05, GOLD, 0.78, 0.09),
      ...[-1, 1].map((i) => part(shape.box(0.012, 0.95, 0.01), 0xffffff, { at: [along(0.22, 0.14)[0] + i * 0.018, along(0.22, 0)[1], 0.14], turn: [0, 0, -TILT] })),
    ],
  }],
});
