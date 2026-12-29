// A small ghost with a purple hat and orange boots.
import { part, shape } from '../kit.js';
import { both, smile } from './common.js';

const WHITE = 0xffffff, SHADE = 0xe4defa, DARK = 0x2a1c3c, PINK = 0xffa0c0, PURPLE = 0x7a3fd6, VIOLET = 0x9b6bff, ORANGE = 0xff8a1f;

export const create = () => ({
  // The body is one soft shape from the head to the waves at the bottom.
  torso: [
    part(shape.tube(0.36, 0.42, 0.5, 14), WHITE, { at: [0, 1.36, 0] }),
    part(shape.tube(0.42, 0.52, 0.5, 14), WHITE, { at: [0, 0.87, 0] }),
    ...Array.from({ length: 9 }, (_, i) => part(shape.ball(0.17, 1), i % 2 ? WHITE : SHADE, { at: [Math.sin(i * 0.698) * 0.41, 0.62 - (i % 2) * 0.05, Math.cos(i * 0.698) * 0.41], size: [1, 1.15, 1] })),
  ],
  head: [
    part(shape.ball(0.46, 2), WHITE, { size: [1, 1, 0.96] }),
    ...both((side) => [
      part(shape.ball(0.095, 1), DARK, { at: [side * 0.16, 0.0, -0.41], size: [1, 1.4, 0.55] }),
      part(shape.ball(0.034, 1), WHITE, { at: [side * 0.16 + 0.025, 0.055, -0.465] }),
      part(shape.ball(0.07, 1), PINK, { at: [side * 0.29, -0.12, -0.34], size: [1.2, 0.75, 0.4] }),
    ]),
    smile(DARK, { at: [0, -0.13, -0.44], size: 0.085 }),
    // The hat sits a little to one side.
    part(shape.tube(0.5, 0.52, 0.05, 16), PURPLE, { at: [0.05, 0.31, 0.03], turn: [0, 0, -0.16] }),
    part(shape.tube(0.29, 0.33, 0.13, 14), ORANGE, { at: [0.065, 0.39, 0.03], turn: [0, 0, -0.16] }),
    part(shape.tube(0.17, 0.29, 0.28, 14), PURPLE, { at: [0.1, 0.58, 0.03], turn: [0, 0, -0.16] }),
  ],
  arm: (side) => [
    part(shape.pill(0.12, 0.24), WHITE, { at: [side * 0.02, -0.18, 0] }),
    part(shape.ball(0.14, 1), WHITE, { at: [side * 0.02, -0.4, 0], size: [0.95, 1.1, 0.95] }),
  ],
  leg: () => [
    part(shape.pill(0.09, 0.3), SHADE, { at: [0, -0.35, 0] }),
    part(shape.tube(0.125, 0.12, 0.2, 9), ORANGE, { at: [0, -0.56, 0] }),
    part(shape.ball(0.17, 1), ORANGE, { at: [0, -0.68, -0.06], size: [0.85, 0.6, 1.3] }),
  ],
  sway: [
    { on: 'head', at: [0.125, 0.71, 0.03], rest: 0.25, parts: [ // the soft end of the hat
      part(shape.tube(0.09, 0.17, 0.22, 12), PURPLE, { at: [0.03, 0.08, 0], turn: [0, 0, -0.35] }),
      part(shape.cone(0.09, 0.24, 12), PURPLE, { at: [0.14, 0.24, 0], turn: [0, 0, -0.85] }),
      part(shape.ball(0.075, 1), 0xffd23f, { at: [0.25, 0.32, 0] }),
    ] },
    { on: 'torso', at: [0, 0.72, 0.42], rest: 0, sit: 0.5, parts: [ // a small tail
      part(shape.ball(0.17, 1), WHITE, { at: [0, 0, 0.04] }), part(shape.ball(0.125, 1), WHITE, { at: [0, 0.05, 0.2] }), part(shape.ball(0.08, 1), SHADE, { at: [0, 0.15, 0.31] }),
    ] },
    { on: 'torso', at: [0, 1.46, -0.38], rest: 0, parts: both((side) => [ // the bow at the neck
      part(shape.cone(0.1, 0.17, 6), VIOLET, { at: [side * 0.1, 0, 0], turn: [0, 0, side * Math.PI / 2], size: [1, 1, 0.6] }),
    ]).concat(part(shape.ball(0.055, 1), ORANGE, { at: [0, 0, -0.03] })) },
  ],
});
