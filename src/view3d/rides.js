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

/** A small ghost train. Its engine has a face on the front, and its wagon has a face on the back. */
function train() {
  const PURPLE = 0x6a35c4, VIOLET = 0x9b6bff, ORANGE = 0xff8a1f, NIGHT = 0x33205a;
  const face = (y, z, size) => [
    ...[-1, 1].flatMap((s) => [
      part(shape.ball(0.13 * size, 1), NIGHT, { at: [s * 0.24 * size, y + 0.08 * size, z], size: [1, 1.35, 0.4] }), part(shape.ball(0.045 * size, 1), 0xffffff, { at: [s * 0.24 * size + 0.03, y + 0.15 * size, z * 1.03] }),
      part(shape.ball(0.09 * size, 1), 0xffa0c0, { at: [s * 0.42 * size, y - 0.12 * size, z], size: [1.2, 0.7, 0.3] }),
    ]),
    part(new THREE.TorusGeometry(0.12 * size, 0.03 * size, 5, 12, Math.PI), NIGHT, { at: [0, y - 0.1 * size, z], turn: [0, 0, Math.PI] }),
  ];
  const body = merge([
    // The wagon.
    part(shape.box(1.5, 0.14, 1.9), NIGHT, { at: [0, 0.46, 0] }),
    ...[-1, 1].flatMap((s) => [part(shape.box(0.12, 0.55, 1.9), PURPLE, { at: [s * 0.72, 0.8, 0] }), part(shape.box(0.18, 0.1, 2), ORANGE, { at: [s * 0.72, 1.1, 0] })]),
    part(shape.box(1.5, 0.62, 0.12), PURPLE, { at: [0, 0.83, 0.92] }), part(shape.box(1.62, 0.1, 0.2), ORANGE, { at: [0, 1.17, 0.92] }), part(shape.box(1.5, 0.45, 0.12), PURPLE, { at: [0, 0.74, -0.92] }),
    part(shape.ball(0.5, 2), 0xffffff, { at: [0, 0.8, 0.97], size: [1.15, 0.62, 0.12] }), ...face(0.8, 1.04, 0.8),
    // The engine.
    part(shape.box(1.1, 0.14, 1.6), NIGHT, { at: [0, 0.46, -1.95] }), part(shape.tube(0.52, 0.52, 1.5, 16), VIOLET, { at: [0, 1.02, -1.9], turn: [HALF, 0, 0] }),
    ...[-1.35, -1.95, -2.55].map((z) => part(shape.tube(0.545, 0.545, 0.1, 16), ORANGE, { at: [0, 1.02, z], turn: [HALF, 0, 0] })),
    part(shape.ball(0.5, 2), 0xffffff, { at: [0, 1.02, -2.66], size: [1, 1, 0.3] }), ...face(1.02, -2.82, 0.85),
    part(shape.tube(0.2, 0.13, 0.5, 10), NIGHT, { at: [0, 1.7, -2.3] }), part(shape.tube(0.27, 0.22, 0.12, 10), ORANGE, { at: [0, 1.96, -2.3] }), part(shape.ball(0.18, 1), GOLD, { at: [0, 1.58, -1.65] }),
    part(shape.cone(0.6, 0.6, 4), ORANGE, { at: [0, 0.32, -2.8], turn: [-HALF * 0.75, 0, 0], size: [1.1, 1, 0.6] }),
  ]);
  const root = withWheels(body, 0.3, wheelShape(0.3, 0.14, ORANGE), [-2.35, -1.55, -0.6, 0.6].flatMap((z) => [[-0.62, 0.3, z], [0.62, 0.3, z]]));
  // The smoke looks like small clouds of magic. It is low, so it does not hide the road.
  const smoke = new THREE.MeshStandardMaterial({ color: 0x9dffc4, emissive: 0x4dff9a, emissiveIntensity: 0.7, flatShading: true });
  const puffs = [0, 1, 2, 3].map(() => { const m = new THREE.Mesh(shape.ball(0.24, 1), smoke); root.add(m); return m; });
  const { roll } = root.userData;
  root.userData.roll = (distance) => {
    roll(distance);
    puffs.forEach((m, i) => {
      const u = (distance * 0.11 + i / 4) % 1;
      m.position.set(Math.sin(u * 5 + i) * 0.25, 2.05 + u * 0.9, -2.3 + u * 1.1);
      m.scale.setScalar(Math.sin(u * Math.PI) * 1.1 + 0.01);
    });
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
  train: { create: train, lift: 0.34, arms: 1.1, legs: 1.35, kick: 0 },
  sleigh: { create: sleigh, lift: -0.12, arms: 0.95, legs: 1.4, kick: 0 },
};
