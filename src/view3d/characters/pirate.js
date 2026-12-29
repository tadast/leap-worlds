// A boy with blond hair, a red bandana, and a shirt with stripes.
import { part, shape } from '../kit.js';
import { arm, both, face, leg } from './common.js';

const SKIN = 0xffdcc2, HAIR = 0xe2a93b, RED = 0xe8344a, WHITE = 0xffffff, TROUSERS = 0x34466e, BELT = 0x7a4a28, GOLD = 0xffc629;

export const create = () => ({
  torso: [
    ...[0, 1, 2, 3, 4].map((i) => part(shape.tube(0.245 + i * 0.01, 0.255 + i * 0.01, 0.1, 12), i % 2 ? WHITE : RED, { at: [0, 1.46 - i * 0.1, 0] })),
    part(shape.tube(0.16, 0.23, 0.06, 12), WHITE, { at: [0, 1.53, 0] }),
    part(shape.ball(0.3, 2), TROUSERS, { at: [0, 0.92, 0], size: [1, 0.7, 0.92] }),
    part(shape.tube(0.3, 0.3, 0.09, 12), BELT, { at: [0, 1.0, 0] }),
    part(shape.box(0.14, 0.12, 0.04), GOLD, { at: [0, 1.0, -0.3] }),
  ],
  head: [
    ...face({ skin: SKIN, eyes: 0x2f5f9e, blush: 0xff9f8a, lips: 0xc2455a }),
    part(shape.ball(0.42, 2), HAIR, { at: [0, 0.03, 0.08], size: [1, 0.96, 0.9] }),
    ...[-0.24, -0.08, 0.08, 0.24].map((x) => part(shape.ball(0.1, 1), HAIR, { at: [x, -0.31, 0.27] })),
    // The bandana with white dots.
    part(shape.ball(0.43, 2), RED, { at: [0, 0.17, 0.03], size: [1.02, 0.78, 0.96] }),
    ...[[0, 0.3, -0.33], [-0.22, 0.33, -0.22], [0.22, 0.33, -0.22], [-0.38, 0.27, 0.04], [0.38, 0.27, 0.04], [0, 0.49, 0], [-0.2, 0.38, 0.28], [0.2, 0.38, 0.28], [0, 0.22, 0.43]]
      .map((at) => part(shape.ball(0.04, 1), WHITE, { at })),
    ...both((side) => part(shape.box(0.11, 0.03, 0.03), 0xb98222, { at: [side * 0.15, 0.13, -0.365], turn: [0, 0, side * -0.05] })),
  ],
  arm: arm({ skin: SKIN, sleeve: WHITE }),
  leg: leg({ skin: TROUSERS, sock: WHITE, shoe: BELT }),
  // The knot and the two ends of the bandana.
  sway: [{
    on: 'head', at: [0, 0.08, 0.42], rest: -0.25, parts: [
      part(shape.ball(0.09, 1), RED),
      ...both((side) => part(shape.cone(0.11, 0.42, 4), RED, { at: [side * 0.12, -0.2, 0.03], turn: [0, 0, side * 0.45], size: [1, 1, 0.35] })),
    ],
  }],
});
