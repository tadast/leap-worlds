// A boy with short black curls and a blue dinosaur suit.
import { part, random, shape } from '../kit.js';
import { arm, belly, both, face, leg } from './common.js';

const SKIN = 0x8a5434, HAIR = 0x2a1c18, HAIR_LIGHT = 0x3b2922;
const SUIT = 0x2f8bff, BELLY = 0xbfe4ff, SPIKE = 0xff9a1f;

/** Small balls on the top and the back of the head. */
function curls() {
  const r = random(77), list = [];
  for (let i = 0; i < 46; i++) {
    const y = 1 - (i / 46) * 1.35, a = i * 2.4, w = Math.sqrt(Math.max(0, 1 - y * y));
    const at = [Math.cos(a) * w * 0.4, y * 0.4 + 0.07, Math.sin(a) * w * 0.38 + 0.06];
    if (at[2] < -0.12 && at[1] < 0.24) continue; // the face is free
    list.push(part(shape.ball(r(0.1, 0.13), 1), i % 3 ? HAIR : HAIR_LIGHT, { at }));
  }
  return list;
}

const spike = (size, at, turn) => part(shape.cone(size, size * 2, 4), SPIKE, { at, turn: [turn, 0, 0], size: [0.8, 1, 1] });

export const create = () => ({
  torso: [
    part(shape.pill(0.33, 0.36), SUIT, { at: [0, 1.12, 0], size: [1, 1, 0.9] }),
    belly(BELLY, 1.13, [0.22, 0.31]),
    ...[1.3, 1.14, 0.98].map((y) => part(shape.box(0.26, 0.028, 0.03), 0x6fb2ee, { at: [0, y, -0.325] })),
    // The hood is down, behind the neck.
    part(shape.ball(0.27, 1), SUIT, { at: [0, 1.5, 0.14], size: [1.15, 0.55, 0.9] }),
    ...both((side) => part(shape.ball(0.055, 1), 0xffffff, { at: [side * 0.18, 1.62, 0.27] })),
    spike(0.15, [0, 1.44, 0.4], 1.2), spike(0.16, [0, 1.21, 0.38], 1.45),
  ],
  head: [
    ...face({ skin: SKIN, eyes: 0x1c100b, blush: 0xb8604a, lips: 0x7c2434 }),
    part(shape.ball(0.4, 2), HAIR, { at: [0, 0.09, 0.07], size: [1, 0.95, 0.9] }),
    ...curls(),
    ...both((side) => [
      part(shape.ball(0.08, 1), SKIN, { at: [side * 0.38, -0.03, -0.02], size: [0.6, 1, 0.9] }),
      part(shape.box(0.12, 0.03, 0.03), HAIR, { at: [side * 0.15, 0.15, -0.355], turn: [0, 0, side * -0.05] }),
    ]),
  ],
  arm: arm({ skin: SKIN, sleeve: SUIT, long: true }),
  leg: leg({ skin: SUIT, sock: SPIKE, shoe: 0xf0384f, sole: 0xffffff }),
  sway: [{
    on: 'torso', at: [0, 0.86, 0.22], rest: -0.1, sit: -0.6, parts: [
      part(shape.cone(0.19, 0.75, 8), SUIT, { at: [0, -0.02, 0.32], turn: [1.75, 0, 0] }),
      spike(0.14, [0, 0.18, 0.14], 0.5), spike(0.12, [0, 0.12, 0.36], 0.4), spike(0.09, [0, 0.04, 0.55], 0.5),
    ],
  }],
});
