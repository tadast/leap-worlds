// A fox with a blue scarf and a big tail.
import { part, shape } from '../kit.js';
import { belly, both, smile } from './common.js';

const FUR = 0xf47a20, WHITE = 0xfff4e6, DARK = 0x4a2a20, SCARF = 0x1fa7d8, SCARF_LIGHT = 0xffffff;

export const create = () => ({
  torso: [
    part(shape.pill(0.32, 0.36), FUR, { at: [0, 1.1, 0], size: [1, 1, 0.9] }),
    belly(WHITE, 1.12, [0.21, 0.33]),
    part(shape.tube(0.25, 0.31, 0.15, 12), SCARF, { at: [0, 1.5, 0] }),
    part(shape.box(0.16, 0.34, 0.06), SCARF, { at: [0.13, 1.3, -0.345], turn: [0.1, 0, 0.12] }),
    part(shape.box(0.17, 0.06, 0.07), SCARF_LIGHT, { at: [0.145, 1.18, -0.345], turn: [0.1, 0, 0.12] }),
  ],
  head: [
    part(shape.ball(0.4, 2), FUR, { size: [1.08, 0.95, 0.95] }),
    part(shape.cone(0.2, 0.38, 8), WHITE, { at: [0, -0.1, -0.42], turn: [-Math.PI / 2, 0, 0], size: [1.05, 0.8, 1] }),
    part(shape.ball(0.065, 1), 0x1e1414, { at: [0, -0.08, -0.6], size: [1.2, 0.9, 0.9] }),
    ...both((side) => [
      part(shape.ball(0.2, 1), WHITE, { at: [side * 0.22, -0.12, -0.22], size: [1, 0.75, 0.75] }),
      part(shape.ball(0.062, 1), 0x1e1414, { at: [side * 0.16, 0.07, -0.345], size: [1, 1.3, 0.7] }),
      part(shape.ball(0.021, 0), 0xffffff, { at: [side * 0.16 + 0.02, 0.1, -0.392] }),
      part(shape.cone(0.17, 0.4, 4), FUR, { at: [side * 0.25, 0.43, 0.02], turn: [0, 0, side * -0.25], size: [1, 1, 0.6] }),
      part(shape.cone(0.095, 0.24, 4), WHITE, { at: [side * 0.245, 0.4, -0.06], turn: [0, 0, side * -0.25], size: [1, 1, 0.5] }),
      part(shape.cone(0.075, 0.175, 4), DARK, { at: [side * 0.278, 0.55, 0.02], turn: [0, 0, side * -0.25], size: [1.05, 1, 0.7] }),
    ]),
    smile(DARK, { at: [0, -0.18, -0.5], size: 0.07 }),
  ],
  arm: () => [
    part(shape.ball(0.14, 1), FUR, { at: [0, -0.02, 0] }),
    part(shape.pill(0.095, 0.3), FUR, { at: [0, -0.22, 0] }),
    part(shape.tube(0.1, 0.1, 0.2, 8), DARK, { at: [0, -0.46, 0] }),
    part(shape.ball(0.125, 1), DARK, { at: [0, -0.6, 0] }),
  ],
  leg: () => [
    part(shape.pill(0.12, 0.3), FUR, { at: [0, -0.22, 0] }),
    part(shape.tube(0.115, 0.115, 0.24, 8), DARK, { at: [0, -0.52, 0] }),
    part(shape.ball(0.17, 1), DARK, { at: [0, -0.68, -0.06], size: [0.85, 0.6, 1.25] }),
  ],
  // The tail goes up behind the back, so it does not touch the rides.
  sway: [{
    on: 'torso', at: [0, 0.86, 0.24], rest: 0.1, sit: 0.1, parts: [
      part(shape.pill(0.09, 0.2), FUR, { at: [0, 0.05, 0.12], turn: [1.1, 0, 0] }),
      part(shape.ball(0.2, 1), FUR, { at: [0, 0.2, 0.3], size: [0.95, 1.1, 0.95] }),
      part(shape.ball(0.24, 1), FUR, { at: [0, 0.43, 0.4], size: [0.95, 1.15, 0.95] }),
      part(shape.ball(0.2, 1), WHITE, { at: [0, 0.66, 0.42], size: [0.95, 1, 0.95] }),
      part(shape.cone(0.165, 0.3, 7), WHITE, { at: [0, 0.86, 0.4], turn: [-0.15, 0, 0] }),
    ],
  }],
});
