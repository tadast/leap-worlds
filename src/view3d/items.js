// The things that the player picks: fruit, balloons, toy animals, treasure, candy, and things for a party. Each one has a radius of about 0.8.
// The front looks to +z, because the player comes from there.
import * as THREE from 'three';
import { ITEMS } from '../moves.js';
import { flat, merge, part, shape } from './kit.js';

const DARK = 0x2a1a22, WHITE = 0xffffff, LEAF = 0x3fae4a, STEM = 0x7a4e2b;
const ball = (r, color, options) => part(shape.ball(r, 2), color, options);
const both = (make) => [-1, 1].flatMap(make);

const leafAndStem = (y) => [
  part(shape.tube(0.05, 0.07, 0.4, 6), STEM, { at: [0, y + 0.12, 0], turn: [0, 0, -0.15] }),
  ball(0.26, LEAF, { at: [0.28, y + 0.18, 0], turn: [0, 0, 0.5], size: [1.2, 0.35, 0.7] }),
];

const FRUIT = {
  apple: (c) => [
    ...both((s) => [ball(0.62, c, { at: [s * 0.2, 0, 0], size: [1, 1.08, 1.05] })]),
    ball(0.13, 0xffb3b0, { at: [-0.42, 0.28, 0.48], size: [0.8, 1.3, 0.5] }), ...leafAndStem(0.6),
  ],
  banana: (c) => [
    ...[0, 1, 2, 3, 4, 5, 6].map((i) => { const a = -0.45 + (i / 6) * 1.9; return ball(0.3 - Math.abs(i - 3) * 0.035, c, { at: [Math.cos(a) * 1 - 0.45, Math.sin(a) * 1 - 0.45, 0], size: [1, 1.15, 1] }); }),
    part(shape.tube(0.08, 0.12, 0.36, 6), 0x8a6a1c, { at: [-0.62, 0.62, 0], turn: [0, 0, 1.1] }),
    ball(0.12, 0x5a4212, { at: [0.5, -0.98, 0] }),
  ],
  orange: (c) => [ball(0.78, c), ball(0.12, 0xffd0a0, { at: [-0.35, 0.36, 0.56], size: [1, 1.2, 0.5] }), part(shape.tube(0.12, 0.12, 0.08, 6), LEAF, { at: [0, 0.77, 0] }), ...leafAndStem(0.72)],
  grapes: (c) => [
    ...[[0.42, 4], [0.1, 3], [-0.22, 3], [-0.54, 2], [-0.84, 1]].flatMap(([y, n]) => Array.from({ length: n }, (_, i) => ball(0.25, i % 2 ? 0x7730e0 : c, { at: [(i - (n - 1) / 2) * 0.4, y, 0.12] }))),
    ...[0.26, -0.06, -0.38].flatMap((y) => both((s) => [ball(0.25, 0x6a26cc, { at: [s * 0.2, y, -0.16] })])),
    ...leafAndStem(0.66),
  ],
  strawberry: (c) => [
    ball(0.7, c, { at: [0, 0.18, 0], size: [1, 0.82, 0.9] }), part(shape.cone(0.62, 1.1, 12), c, { at: [0, -0.42, 0], turn: [Math.PI, 0, 0] }),
    ...[[-0.3, 0.3], [0.3, 0.3], [0, 0.08], [-0.34, -0.1], [0.34, -0.1], [-0.12, -0.32], [0.16, -0.5]].map(([x, y]) => ball(0.055, 0xffe27a, { at: [x, y, 0.62 - Math.max(0, 0.1 - y) * 0.6 - Math.abs(x) * 0.35], size: [0.8, 1.4, 0.6] })),
    ...[0, 1, 2, 3, 4].map((i) => part(shape.cone(0.16, 0.6, 4), LEAF, { at: [Math.sin(i * 1.257) * 0.3, 0.74, Math.cos(i * 1.257) * 0.3], turn: [1.25, i * 1.257, 0], order: 'YXZ' })),
    part(shape.tube(0.05, 0.05, 0.34, 6), LEAF, { at: [0, 0.94, 0] }),
  ],
  pear: (c) => [ball(0.7, c, { at: [0, -0.25, 0] }), ball(0.42, c, { at: [0, 0.42, 0], size: [1, 1.15, 1] }), ball(0.53, c, { at: [0, 0.12, 0] }), ball(0.11, 0xf2ffc0, { at: [-0.32, 0.02, 0.56], size: [0.8, 1.5, 0.5] }), ...leafAndStem(0.8)],
};

const balloon = (c) => [
  ball(0.82, c, { at: [0, 0.1, 0], size: [1, 1.18, 1] }), part(shape.cone(0.14, 0.2, 6), c, { at: [0, -0.92, 0] }),
  ball(0.15, WHITE, { at: [-0.34, 0.5, 0.62], size: [0.8, 1.4, 0.5] }), part(shape.box(0.03, 1.1, 0.03), WHITE, { at: [0, -1.5, 0] }),
];

const eyes = (y, x = 0.27, z = 0.68) => both((s) => [ball(0.1, DARK, { at: [s * x, y, z], size: [1, 1.25, 0.6] }), ball(0.035, WHITE, { at: [s * x + 0.03, y + 0.05, z + 0.06] })]);
const snout = (color, y = -0.2, nose = DARK) => [ball(0.3, color, { at: [0, y, 0.62], size: [1.15, 0.8, 0.7] }), ball(0.09, nose, { at: [0, y + 0.1, 0.84], size: [1.3, 0.9, 0.7] })];
const head = (c) => ball(0.78, c, { size: [1.05, 0.95, 0.95] });
const ANIMAL = {
  cat: (c) => [head(c), ...eyes(0.1), ...snout(0xfff1dc, -0.2, 0xff7f9f),
    ...both((s) => [
      part(shape.cone(0.3, 0.6, 4), c, { at: [s * 0.5, 0.78, 0], turn: [0, 0, -s * 0.3] }), part(shape.cone(0.16, 0.36, 4), 0xff9fb5, { at: [s * 0.5, 0.75, 0.14], turn: [0, 0, -s * 0.3] }),
      ...[0, 1].map((i) => part(shape.box(0.5, 0.035, 0.035), DARK, { at: [s * 0.66, -0.12 - i * 0.13, 0.62], turn: [0, 0, s * (0.14 - i * 0.25)] })),
    ])],
  dog: (c) => [head(c), ...eyes(0.12), ...snout(0xfff1dc),
    ...both((s) => [ball(0.34, 0x7d4e28, { at: [s * 0.78, 0.12, 0], size: [0.55, 1.5, 0.8], turn: [0, 0, s * 0.25] })]),
    ball(0.13, 0xff6f86, { at: [0, -0.5, 0.72], size: [1, 1.3, 0.4] })],
  bunny: (c) => [head(c), ...eyes(0.08), ...snout(WHITE, -0.2, 0xff7f9f),
    ...both((s) => [ball(0.26, c, { at: [s * 0.3, 1.15, 0], size: [0.85, 2.4, 0.6], turn: [0, 0, -s * 0.12] }), ball(0.16, 0xffa9bf, { at: [s * 0.3, 1.13, 0.1], size: [0.8, 2.5, 0.6], turn: [0, 0, -s * 0.12] })]),
    part(shape.box(0.2, 0.18, 0.05), WHITE, { at: [0, -0.47, 0.74] })],
  frog: (c) => [head(c),
    ...both((s) => [ball(0.3, c, { at: [s * 0.42, 0.68, 0.2] }), ball(0.21, WHITE, { at: [s * 0.42, 0.72, 0.38] }), ball(0.11, DARK, { at: [s * 0.42, 0.73, 0.55] }), ball(0.11, 0xff9fa8, { at: [s * 0.55, -0.12, 0.58], size: [1, 0.7, 0.5] })]),
    part(new THREE.TorusGeometry(0.36, 0.045, 6, 14, Math.PI), 0x1f5c22, { at: [0, -0.08, 0.68], turn: [0.25, 0, Math.PI] })],
  pig: (c) => [head(c), ...eyes(0.16, 0.32),
    part(shape.tube(0.3, 0.32, 0.24, 14), 0xff7fa3, { at: [0, -0.12, 0.76], turn: [Math.PI / 2, 0, 0], size: [1.2, 1, 0.9] }),
    ...both((s) => [ball(0.075, 0x9c3a58, { at: [s * 0.13, -0.12, 0.89], size: [0.8, 1.3, 0.4] }), part(shape.cone(0.26, 0.46, 4), 0xff7fa3, { at: [s * 0.52, 0.68, 0.15], turn: [0.5, 0, -s * 0.6] })])],
  bear: (c) => [head(c), ...eyes(0.12), ...snout(0xe2bd92),
    ...both((s) => [ball(0.3, c, { at: [s * 0.6, 0.62, 0] }), ball(0.18, 0xe2bd92, { at: [s * 0.6, 0.62, 0.16] })])],
};

const DISC = { turn: [Math.PI / 2, 0, 0] };
const TREASURE = {
  star: (c) => [
    part(shape.tube(0.42, 0.42, 0.3, 5), c, { ...DISC }),
    ...[0, 1, 2, 3, 4].map((i) => { const a = i * 1.2566; return part(shape.cone(0.3, 0.6, 4), c, { at: [Math.sin(a) * 0.62, Math.cos(a) * 0.62, 0], turn: [0, 0, -a], size: [1, 1, 0.6] }); }), ...eyes(0.06, 0.16, 0.17),
  ],
  heart: (c) => [...both((s) => [ball(0.44, c, { at: [s * 0.33, 0.28, 0], size: [1, 1, 0.65] })]), part(shape.cone(0.73, 1, 18), c, { at: [0, -0.42, 0], turn: [Math.PI, 0, 0], size: [1, 1, 0.42] }), ball(0.1, WHITE, { at: [-0.42, 0.42, 0.26], size: [1, 1.4, 0.4] })],
  moon: (c) => Array.from({ length: 13 }, (_, i) => { const a = 0.85 + (i / 12) * 4.6; return ball(0.09 + 0.27 * Math.sin((i / 12) * Math.PI), c, { at: [Math.cos(a) * 0.62 + 0.12, Math.sin(a) * 0.72, 0], size: [1, 1, 0.8] }); }),
  key: (c) => [
    part(new THREE.TorusGeometry(0.34, 0.12, 8, 18), c, { at: [0, 0.5, 0] }), part(shape.box(0.2, 1.1, 0.2), c, { at: [0, -0.35, 0] }), part(shape.box(0.4, 0.16, 0.18), c, { at: [0.24, -0.8, 0] }), part(shape.box(0.3, 0.16, 0.18), c, { at: [0.2, -0.48, 0] }), part(shape.gem(0.15), 0xe03050, { at: [0, 0.5, 0] }),
  ],
  crown: (c) => [
    part(shape.tube(0.72, 0.62, 0.45, 16), c, { at: [0, -0.35, 0] }), part(shape.tube(0.68, 0.68, 0.12, 16), 0xe8a010, { at: [0, -0.56, 0] }),
    ...Array.from({ length: 7 }, (_, i) => { const a = (i / 7) * Math.PI * 2; return [part(shape.cone(0.26, 0.75, 4), c, { at: [Math.sin(a) * 0.58, 0.15, Math.cos(a) * 0.58] }), ball(0.11, [0xf02846, 0x3cc8ff, 0x22c070][i % 3], { at: [Math.sin(a) * 0.58, 0.56, Math.cos(a) * 0.58] }), ball(0.09, [0x3cc8ff, 0xf02846, 0x22c070][i % 3], { at: [Math.sin(a) * 0.7, -0.33, Math.cos(a) * 0.7] })]; }).flat(),
  ],
  diamond: (c) => [part(shape.cone(0.85, 1, 8), c, { at: [0, -0.4, 0], turn: [Math.PI, 0, 0] }), part(shape.tube(0.5, 0.85, 0.36, 8), 0x9ae6ff, { at: [0, 0.28, 0] }), ball(0.09, WHITE, { at: [-0.4, 0.3, 0.55] })],
};

const SPRINKLES = [0xff4f8b, 0xffd23f, 0x35d0b8, 0x2f9bff, WHITE];
const CANDY = {
  candy: (c) => [ // the ends of the paper look like two fans
    ball(0.58, c), ...[-0.32, 0, 0.32].map((x) => part(shape.tube(Math.sqrt(0.62 ** 2 - x * x), Math.sqrt(0.62 ** 2 - x * x), 0.12, 16), WHITE, { at: [x, 0, 0], turn: [0, 0, Math.PI / 2] })),
    ...both((s) => [part(shape.cone(0.42, 0.56, 8), c, { at: [s * 0.78, 0, 0], turn: [0, 0, s * Math.PI / 2], size: [1, 1, 0.5] }), part(shape.cone(0.3, 0.58, 8), WHITE, { at: [s * 0.79, 0, 0.05], turn: [0, 0, s * Math.PI / 2], size: [1, 1, 0.55] })]),
  ],
  lollipop: (c) => [
    part(shape.tube(0.06, 0.06, 1.2, 8), WHITE, { at: [0, -0.75, 0] }), part(shape.tube(0.72, 0.72, 0.26, 24), c, { at: [0, 0.28, 0], turn: [Math.PI / 2, 0, 0] }),
    ...Array.from({ length: 26 }, (_, i) => ball(0.075, i % 2 ? WHITE : 0xffe14d, { at: [Math.cos(i * 0.52) * (0.06 + i * 0.023), 0.28 + Math.sin(i * 0.52) * (0.06 + i * 0.023), 0.14], size: [1.2, 1.2, 0.5] })),
    ...both((s) => [ball(0.16, 0x35d0b8, { at: [s * 0.17, -0.52, 0.1], size: [1.3, 0.8, 0.5], turn: [0, 0, s * 0.4] })]),
  ],
  cookie: (c) => [
    part(shape.tube(0.78, 0.78, 0.24, 20), c, { turn: [Math.PI / 2, 0, 0] }), ball(0.72, 0xe6b47c, { at: [0, 0, 0.08], size: [1, 1, 0.25] }),
    ...[[-0.38, 0.3], [0.1, 0.45], [0.45, 0.1], [-0.05, 0.02], [-0.45, -0.18], [0.3, -0.35], [-0.1, -0.5]].map(([x, y]) => ball(0.12, 0x4a2814, { at: [x, y, 0.24], size: [1, 1, 0.6] })),
  ],
  cupcake: (c) => [
    part(shape.tube(0.6, 0.42, 0.62, 12), 0x35c0d0, { at: [0, -0.5, 0] }), ...Array.from({ length: 12 }, (_, i) => part(shape.box(0.07, 0.64, 0.05), WHITE, { at: [Math.sin(i * 0.5236) * 0.52, -0.5, Math.cos(i * 0.5236) * 0.52], turn: [-0.27, i * 0.5236, 0], order: 'YXZ' })),
    ball(0.66, c, { at: [0, -0.1, 0], size: [1.05, 0.5, 1.05] }), ball(0.5, c, { at: [0, 0.2, 0], size: [1, 0.55, 1] }), ball(0.32, c, { at: [0, 0.46, 0], size: [1, 0.7, 1] }), ball(0.17, 0xe8303a, { at: [0, 0.74, 0] }),
    ...Array.from({ length: 11 }, (_, i) => part(shape.box(0.13, 0.045, 0.045), SPRINKLES[i % 5], { at: [Math.sin(i * 2.4) * (0.64 - (i % 3) * 0.12), (i % 3) * 0.19, Math.cos(i * 2.4) * (0.64 - (i % 3) * 0.12)], turn: [0, i, 0.5] })),
  ],
  donut: (c) => [
    part(new THREE.TorusGeometry(0.5, 0.3, 10, 22), 0xe0a860), part(new THREE.TorusGeometry(0.5, 0.29, 10, 22), c, { at: [0, 0, 0.08], size: [1.02, 1.02, 0.95] }),
    ...Array.from({ length: 16 }, (_, i) => part(shape.box(0.15, 0.05, 0.05), SPRINKLES[i % 5], { at: [Math.cos(i * 2.4) * (0.42 + (i % 3) * 0.09), Math.sin(i * 2.4) * (0.42 + (i % 3) * 0.09), 0.36], turn: [0, 0, i * 1.7] })),
  ],
  chocolate: (c) => [ // a bar with an open wrapper
    part(shape.box(1.1, 1.5, 0.18), 0x5e3219, { at: [0, 0.1, 0] }), ...[-0.35, 0, 0.35].flatMap((x) => [-0.1, 0.27, 0.64].map((y) => part(shape.box(0.3, 0.32, 0.14), c, { at: [x, y, 0.1] }))),
    part(shape.box(1.2, 0.75, 0.28), 0xf0384f, { at: [0, -0.5, 0] }), part(shape.box(1.22, 0.16, 0.3), 0xffd23f, { at: [0, -0.5, 0] }), ...[-0.45, -0.15, 0.15, 0.45].map((x) => part(shape.cone(0.15, 0.2, 4), WHITE, { at: [x, -0.08, 0.06], size: [1, 1, 0.5] })),
  ],
};

const flame = (x, y, size = 1) => [ball(0.15 * size, 0xff9a1f, { at: [x, y, 0], size: [1, 1.7, 1] }), ball(0.09 * size, 0xfff0a0, { at: [x, y - 0.03, 0.09 * size], size: [1, 1.6, 0.8] })];
const PARTY = {
  present: (c) => [
    part(shape.box(1.25, 1.05, 1.1), c, { at: [0, -0.25, 0] }), part(shape.box(1.4, 0.3, 1.24), 0xff6478, { at: [0, 0.36, 0] }),
    part(shape.box(0.28, 1.4, 1.27), 0xffd84d, { at: [0, -0.1, 0] }), part(shape.box(1.43, 1.36, 0.26), 0xffd84d, { at: [0, -0.09, 0] }),
    ...both((s) => [part(new THREE.TorusGeometry(0.24, 0.09, 6, 14), 0xffe680, { at: [s * 0.3, 0.72, 0], turn: [0, 0, s * 0.5], size: [1.2, 0.8, 1] })]), ball(0.16, 0xffc62e, { at: [0, 0.62, 0] }),
  ],
  cake: (c) => [
    part(shape.tube(0.95, 0.95, 0.1, 24), 0xdfe8f4, { at: [0, -0.82, 0] }), part(shape.tube(0.82, 0.82, 0.62, 24), c, { at: [0, -0.47, 0] }), part(shape.tube(0.56, 0.56, 0.5, 20), WHITE, { at: [0, 0.08, 0] }),
    ...Array.from({ length: 12 }, (_, i) => ball(0.16, WHITE, { at: [Math.sin(i * 0.5236) * 0.76, -0.2 - (i % 2) * 0.09, Math.cos(i * 0.5236) * 0.76] })), ...Array.from({ length: 9 }, (_, i) => ball(0.12, c, { at: [Math.sin(i * 0.698) * 0.5, 0.32, Math.cos(i * 0.698) * 0.5] })),
    ...[-0.28, 0, 0.28].flatMap((x, i) => [part(shape.tube(0.06, 0.06, 0.42, 8), [0x2f9bff, 0xf0384f, 0x35d0b8][i], { at: [x, 0.52, 0] }), ...flame(x, 0.84, 0.8)]),
  ],
  candle: (c) => [
    part(shape.tube(0.32, 0.32, 1.35, 18), WHITE, { at: [0, -0.28, 0] }), ...[-0.72, -0.36, 0, 0.32].map((y) => part(shape.tube(0.34, 0.34, 0.15, 18), 0xff5fa2, { at: [0, y - 0.05, 0], turn: [0, 0, 0.32] })),
    part(shape.tube(0.03, 0.03, 0.2, 6), DARK, { at: [0, 0.46, 0] }), ball(0.26, 0xff9a1f, { at: [0, 0.78, 0], size: [1, 1.5, 1] }), ball(0.16, 0xfff0a0, { at: [0, 0.7, 0.14], size: [1, 1.5, 0.8] }), part(shape.tube(0.6, 0.5, 0.14, 18), c, { at: [0, -0.95, 0] }),
  ],
  drum: (c) => [
    part(shape.tube(0.78, 0.78, 0.8, 24), c, { at: [0, -0.3, 0] }), ...[-0.7, 0.12].map((y) => part(shape.tube(0.84, 0.84, 0.14, 24), 0xffd23f, { at: [0, y, 0] })), part(shape.tube(0.74, 0.74, 0.06, 24), 0xfff6e4, { at: [0, 0.2, 0] }),
    ...Array.from({ length: 12 }, (_, i) => part(shape.box(0.06, 0.78, 0.05), WHITE, { at: [Math.sin(i * 0.5236) * 0.79, -0.29, Math.cos(i * 0.5236) * 0.79], turn: [0, i * 0.5236, i % 2 ? 0.42 : -0.42], order: 'YXZ' })),
    ...both((s) => [part(shape.tube(0.05, 0.05, 1.1, 8), 0xc98f55, { at: [s * 0.3, 0.62, 0.1], turn: [0, 0, s * 0.75] }), ball(0.13, 0xf0384f, { at: [s * -0.08, 0.28, 0.1] })]),
  ],
  trumpet: (c) => [
    part(shape.tube(0.09, 0.09, 1.5, 10), c, { at: [-0.1, 0.22, 0], turn: [0, 0, Math.PI / 2] }), part(shape.tube(0.09, 0.56, 0.6, 18), c, { at: [0.82, 0.22, 0], turn: [0, 0, Math.PI / 2] }), part(shape.tube(0.46, 0.5, 0.05, 18), 0xb87408, { at: [1.1, 0.22, 0], turn: [0, 0, Math.PI / 2] }),
    part(shape.tube(0.17, 0.08, 0.16, 10), 0xffe08a, { at: [-0.9, 0.22, 0], turn: [0, 0, Math.PI / 2] }), part(new THREE.TorusGeometry(0.27, 0.08, 8, 18), c, { at: [-0.3, -0.08, 0] }), part(new THREE.TorusGeometry(0.27, 0.08, 8, 18), c, { at: [0.2, -0.08, 0] }), part(shape.box(0.5, 0.15, 0.15), c, { at: [-0.05, -0.35, 0] }),
    ...[-0.3, -0.05, 0.2].flatMap((x) => [part(shape.tube(0.08, 0.08, 0.6, 8), 0xffe08a, { at: [x, 0.25, 0.04] }), ball(0.1, 0xf0384f, { at: [x, 0.6, 0.04], size: [1, 0.6, 1] })]),
  ],
  balloon,
};

const material = flat({ roughness: 0.5, flatShading: false });
const cache = new Map();

/** Makes the 3D shape for the name of a thing in ITEMS. */
export function createItem(name) {
  if (!cache.has(name)) {
    const { set, color } = ITEMS[name];
    const parts = set === 'color' ? balloon(color) : (FRUIT[name] ?? ANIMAL[name] ?? TREASURE[name] ?? CANDY[name] ?? PARTY[name])(color);
    // The dark disc makes the gold easy to see in front of the gold walls.
    if (set === 'treasure') parts.push(part(shape.tube(1.02, 1.02, 0.1, 28), 0x1c3a9e, { at: [0, 0, -0.42], ...DISC }), part(shape.tube(1.12, 1.12, 0.08, 28), WHITE, { at: [0, 0, -0.5], ...DISC }));
    cache.set(name, merge(parts));
  }
  const m = new THREE.Mesh(cache.get(name), material);
  m.castShadow = true;
  return m;
}
