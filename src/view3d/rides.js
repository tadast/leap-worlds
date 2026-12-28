// The rides of the explorer. The front looks to -z, and the wheels are on the ground.
import * as THREE from 'three';
import { flat, merge, mesh, part, shape } from './kit.js';

const HALF = Math.PI / 2;
const RED = 0xf0384f, GOLD = 0xffc93c, STEEL = 0xcfd8e3, DARK = 0x2d3142, PINK = 0xff5fa2, MINT = 0x35d0b8;
const metal = flat({ roughness: 0.35, metalness: 0.2 });

const wheelShape = (r, w, color) => merge([
  part(shape.tube(r, r, w, 14), DARK, { turn: [0, 0, HALF] }),
  part(shape.tube(r * 0.6, r * 0.6, w + 0.02, 10), color, { turn: [0, 0, HALF] }),
  part(shape.box(w + 0.04, r * 1.1, r * 0.2), 0xffffff),
]);

function withWheels(body, r, wheel, places) {
  const root = new THREE.Group();
  root.add(mesh(body, metal));
  const wheels = places.map((at) => { const m = mesh(wheel, metal); m.position.set(...at); root.add(m); return m; });
  root.userData.roll = (distance) => wheels.forEach((w) => { w.rotation.x = -distance / r; });
  return root;
}

function scooter() {
  const body = merge([
    part(shape.box(0.42, 0.1, 1.5), PINK, { at: [0, 0.3, 0.05] }),
    part(shape.box(0.34, 0.03, 1.1), 0xffffff, { at: [0, 0.36, 0.1] }),
    part(shape.tube(0.055, 0.065, 1.45, 8), STEEL, { at: [0, 0.98, -0.76], turn: [0.1, 0, 0] }),
    part(shape.tube(0.05, 0.05, 0.95, 8), DARK, { at: [0, 1.68, -0.69], turn: [0, 0, HALF] }),
    ...[-1, 1].flatMap((s) => [
      part(shape.tube(0.075, 0.075, 0.22, 8), MINT, { at: [s * 0.42, 1.68, -0.69], turn: [0, 0, HALF] }),
      ...[0, 1, 2].map((i) => part(shape.box(0.03, 0.3, 0.03), [GOLD, PINK, MINT][i], { at: [s * 0.55, 1.54, -0.73 + i * 0.05], turn: [0, 0, s * (0.2 + i * 0.12)] })),
    ]),
    // The basket for the fruit.
    part(shape.box(0.74, 0.42, 0.5), 0xc58d57, { at: [0, 1.22, -1.08] }),
    part(shape.box(0.82, 0.09, 0.58), 0xe2b17a, { at: [0, 1.44, -1.08] }),
    part(shape.ball(0.17, 1), RED, { at: [-0.2, 1.5, -1.08] }), part(shape.ball(0.17, 1), 0xff8c1a, { at: [0.12, 1.52, -1.14] }), part(shape.ball(0.15, 1), 0xb5d63a, { at: [0.24, 1.49, -0.98] }),
  ]);
  return withWheels(body, 0.26, wheelShape(0.26, 0.13, GOLD), [[0, 0.26, -0.86], [0, 0.26, 0.86]]);
}

function cart() {
  const bars = [];
  const W = 0.72, FRONT = -1.05, BACK = 0.75, LOW = 0.55, TOP = 1.22;
  for (let i = 0; i <= 6; i++) for (const s of [-1, 1]) bars.push(part(shape.box(0.045, TOP - LOW, 0.045), STEEL, { at: [s * W, (TOP + LOW) / 2, FRONT + (i / 6) * (BACK - FRONT)] }));
  for (let i = 0; i <= 4; i++) for (const z of [FRONT, BACK]) bars.push(part(shape.box(0.045, TOP - LOW, 0.045), STEEL, { at: [-W + (i / 4) * 2 * W, (TOP + LOW) / 2, z] }));
  for (const [y, color, w] of [[LOW, RED, 0.09], [0.88, STEEL, 0.045], [TOP, RED, 0.1]]) {
    for (const s of [-1, 1]) bars.push(part(shape.box(w, w, BACK - FRONT + 0.1), color, { at: [s * W, y, (FRONT + BACK) / 2] }));
    for (const z of [FRONT, BACK]) bars.push(part(shape.box(2 * W + 0.1, w, w), color, { at: [0, y, z] }));
  }
  const body = merge([
    ...bars,
    part(shape.box(2 * W, 0.06, BACK - FRONT), 0xe8edf4, { at: [0, LOW, (FRONT + BACK) / 2] }),
    part(shape.box(1.1, 0.08, 1.5), 0x8e9aab, { at: [0, 0.34, -0.1] }),
    ...[-1, 1].flatMap((s) => [
      part(shape.box(0.07, 0.6, 0.07), RED, { at: [s * W, 1.4, BACK + 0.15], turn: [0.6, 0, 0] }),
      part(shape.box(0.06, 0.36, 0.06), 0x8e9aab, { at: [s * 0.5, 0.44, 0.5] }), part(shape.box(0.06, 0.36, 0.06), 0x8e9aab, { at: [s * 0.5, 0.44, -0.75] }),
    ]),
    part(shape.tube(0.07, 0.07, 1.6, 8), RED, { at: [0, 1.62, BACK + 0.32], turn: [0, 0, HALF] }),
  ]);
  return withWheels(body, 0.2, wheelShape(0.2, 0.12, GOLD), [[-0.55, 0.2, -0.8], [0.55, 0.2, -0.8], [-0.55, 0.2, 0.55], [0.55, 0.2, 0.55]]);
}

function sleigh() {
  const curl = (s) => [0, 1, 2, 3, 4].map((i) => { const a = i * 0.42; return part(shape.box(0.11, 0.09, 0.34), GOLD, { at: [s * 0.55, 0.06 + (1 - Math.cos(a)) * 0.55, -1.15 - Math.sin(a) * 0.55], turn: [a, 0, 0] }); });
  const body = merge([
    ...[-1, 1].flatMap((s) => [
      part(shape.box(0.11, 0.09, 2.2), GOLD, { at: [s * 0.55, 0.06, -0.05] }), ...curl(s),
      ...[-0.7, 0, 0.7].map((z) => part(shape.box(0.07, 0.34, 0.07), GOLD, { at: [s * 0.52, 0.23, z] })),
      part(shape.box(0.09, 0.3, 1.9), RED, { at: [s * 0.68, 0.56, -0.1] }), part(shape.box(0.12, 0.06, 1.95), GOLD, { at: [s * 0.68, 0.73, -0.1] }),
      part(shape.ball(0.09, 1), GOLD, { at: [s * 0.7, 0.56, 0.93] }),
    ]),
    part(shape.box(1.35, 0.1, 1.95), 0xb8243a, { at: [0, 0.42, -0.1] }),
    part(shape.box(1.35, 0.55, 0.1), RED, { at: [0, 0.68, -1.1], turn: [0.35, 0, 0] }), part(shape.box(1.42, 0.08, 0.13), GOLD, { at: [0, 0.94, -1.2] }),
    part(shape.box(1.0, 0.12, 0.8), 0xfff4e4, { at: [0, 0.5, 0.35] }),
  ]);
  const root = new THREE.Group();
  root.add(mesh(body, metal));
  root.userData.roll = () => {};
  return root;
}

function camel() {
  const FUR = 0xe0a860, LIGHT = 0xf4cf96, RUG = 0xe0355a, TEAL = 0x18b0a8;
  const root = new THREE.Group();
  root.add(mesh(merge([
    part(shape.ball(0.62, 2), FUR, { at: [0, 1.02, 0.05], size: [0.85, 0.72, 1.3] }), part(shape.ball(0.3, 1), FUR, { at: [0, 1.22, 0.56], size: [0.95, 0.8, 0.9] }),
    part(shape.box(1.14, 0.06, 0.86), RUG, { at: [0, 1.43, -0.02] }), ...[-1, 1].flatMap((s) => [
      part(shape.box(0.06, 0.56, 0.86), RUG, { at: [s * 0.56, 1.18, -0.02] }), part(shape.box(0.08, 0.1, 0.88), GOLD, { at: [s * 0.565, 0.94, -0.02] }), part(shape.box(0.08, 0.1, 0.88), TEAL, { at: [s * 0.565, 1.2, -0.02] }),
      ...[-0.3, -0.02, 0.26].map((z) => part(shape.ball(0.07, 1), GOLD, { at: [s * 0.57, 0.85, z] })),
    ]),
    part(shape.ball(0.1, 1), 0x8a5a2c, { at: [0, 0.75, 0.98], size: [0.7, 2.2, 0.7] }),
  ])));
  const neck = new THREE.Group();
  neck.position.set(0, 1.05, -0.65);
  neck.add(mesh(merge([
    part(shape.pill(0.2, 0.75), FUR, { at: [0, 0.34, -0.32], turn: [-0.75, 0, 0] }), part(shape.ball(0.3, 2), FUR, { at: [0, 0.82, -0.74], size: [0.85, 0.85, 1] }), part(shape.ball(0.24, 1), LIGHT, { at: [0, 0.72, -1.02], size: [0.95, 0.75, 1] }),
    ...[-1, 1].flatMap((s) => [part(shape.ball(0.1, 1), FUR, { at: [s * 0.25, 1.05, -0.6], size: [1, 1.2, 0.6] }), part(shape.ball(0.07, 1), 0x181818, { at: [s * 0.2, 0.92, -0.95] })]),
    part(shape.box(0.56, 0.07, 0.5), RED, { at: [0, 0.82, -0.82], turn: [0.2, 0, 0] }), part(shape.ball(0.1, 1), GOLD, { at: [0, 0.35, -0.62] }),
  ])));
  root.add(neck);
  const legShape = merge([part(shape.tube(0.13, 0.09, 0.8, 7), FUR, { at: [0, -0.4, 0] }), part(shape.ball(0.14, 1), 0xb87c3c, { at: [0, -0.8, -0.04], size: [1, 0.5, 1.3] })]);
  const legs = [[-0.32, -0.5], [0.32, -0.5], [-0.32, 0.58], [0.32, 0.58]].map(([x, z]) => { const m = mesh(legShape); m.position.set(x, 0.87, z); root.add(m); return m; });
  root.userData.roll = (distance) => {
    const step = distance * 0.9;
    legs.forEach((m, i) => { m.rotation.x = Math.sin(step + (i === 0 || i === 3 ? 0 : Math.PI)) * 0.55; });
    neck.rotation.x = Math.sin(step * 2) * 0.08;
  };
  return root;
}

/**
 * The pose of the explorer on each ride. `lift` is the height of the body. `arms` and `legs` are
 * angles, and a positive angle goes to the front. `kick` moves one leg to push the ride.
 */
export const RIDES = {
  run: null,
  scooter: { create: scooter, lift: 0.36, arms: 1.2, legs: 0, kick: 0.8 },
  cart: { create: cart, lift: 0.42, arms: 1.1, legs: 1.35, kick: 0 },
  camel: { create: camel, lift: 0.72, arms: 0.8, legs: 1.05, kick: 0 },
  sleigh: { create: sleigh, lift: -0.12, arms: 0.95, legs: 1.4, kick: 0 },
};
