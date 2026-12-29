// Birthday Party: a town where the houses are presents and cakes, the way out of a giant cake, and a party in a meadow.
import * as THREE from 'three';
import { dancing, flat, glow, merge, mesh, part, scatter, shape } from '../kit.js';
import { critter, HALF, sign } from './common.js';

const WHITE = 0xffffff, PINK = 0xff6fae, ROSE = 0xffb3d1, RED = 0xf0384f, GOLD = 0xffc93c, MINT = 0x35d0b8, BLUE = 0x3d9bff, VIOLET = 0x9b6bff, CREAM = 0xfff4e0, SPONGE = 0xffecc0, WAFER = 0xd99a55, CHOCOLATE = 0x7a4526, DARK = 0x3a1c2c;
const BRIGHT = [PINK, GOLD, MINT, BLUE, VIOLET, 0xff8a3d];
const PASTEL = [0xffc2dc, 0xc4f2e6, 0xfff0ac, 0xcfe2ff, 0xe4d2ff, 0xffd8b8];

const MORNING = { top: 0x8fd4ff, low: 0xffe3f0, fog: 0xffe0ee, near: 48, far: 130, hemi: [0xffffff, 0xd8b8c8, 2], sun: [0xfff3dc, 2.2], lamp: 0, air: [0xffffff, 0.3, 70] };
export const sky = {
  intro: MORNING,
  town: MORNING,
  cake: { top: 0xffd9a8, low: 0xfff0d8, fog: 0xffdcb8, near: 34, far: 110, hemi: [0xfff2e4, 0xe0a088, 2], sun: [0xfff0dc, 1.2], lamp: 14, air: [0xfff2c0, 0.4, 100] },
  meadow: { top: 0x8ad2ff, low: 0xfff0cc, fog: 0xffeed0, near: 50, far: 135, hemi: [0xffffff, 0xb8c890, 2], sun: [0xfff0c8, 2.4], lamp: 0, air: [0xffe27a, 0.5, 90] },
  finale: { top: 0xa4a4ff, low: 0xffccd8, fog: 0xffc4cc, near: 50, far: 140, hemi: [0xfff4f6, 0xc090b8, 2], sun: [0xffe6c4, 2.3], lamp: 0, air: [0xffe27a, 0.8, 140] },
};

const both = (make) => [-1, 1].flatMap(make);
const circle = (n, r, make, start = 0) => Array.from({ length: n }, (_, i) => { const a = start + (i / n) * Math.PI * 2; return make(Math.sin(a) * r, Math.cos(a) * r, a, i); }).flat();
const cream = (x, y, z, r, color = WHITE) => part(shape.ball(r, 1), color, { at: [x, y, z], size: [1, 0.85, 1] });
/** A friendly face. It looks to +z, and it is at the depth z. */
const face = (y, z, s = 1) => [
  ...both((k) => [
    part(shape.ball(0.1 * s, 1), DARK, { at: [k * 0.24 * s, y + 0.08 * s, z], size: [1, 1.35, 0.5] }), part(shape.ball(0.036 * s, 0), WHITE, { at: [k * 0.24 * s + 0.03 * s, y + 0.14 * s, z + 0.05 * s] }),
    part(shape.ball(0.09 * s, 1), 0xff7f9f, { at: [k * 0.42 * s, y - 0.09 * s, z - 0.03 * s], size: [1.2, 0.7, 0.4] }),
  ]),
  part(new THREE.TorusGeometry(0.13 * s, 0.03 * s, 5, 12, Math.PI), DARK, { at: [0, y - 0.05 * s, z + 0.02 * s], turn: [0, 0, Math.PI] }),
];
const limbs = (y, x) => both((k) => [part(shape.pill(0.11, 0.42), WHITE, { at: [k * x, y, 0.05], turn: [0, 0, -k * 0.7] }), part(shape.ball(0.2, 1), DARK, { at: [k * 0.3, 0.12, 0.1], size: [1, 0.65, 1.3] })]);
const bow = (y, s = 1, color = GOLD) => [...both((k) => [part(shape.ball(0.3 * s, 1), color, { at: [k * 0.3 * s, y, 0], size: [1.2, 0.75, 0.6], turn: [0, 0, k * 0.45] })]), part(shape.ball(0.15 * s, 1), color, { at: [0, y - 0.03, 0.05] })];

/** The guests at the end. A white part gets the color of the guest. */
const cupcakeGuest = () => merge([
  part(shape.tube(0.72, 0.5, 0.95, 16), 0xfff0d8, { at: [0, 0.72, 0] }), ...circle(12, 0.62, (x, z, a) => part(shape.box(0.09, 0.96, 0.05), 0xffc890, { at: [x, 0.72, z], turn: [0.225, a, 0], order: 'YXZ' })),
  part(shape.ball(0.8, 2), WHITE, { at: [0, 1.3, 0], size: [1.04, 0.5, 1.04] }), part(shape.ball(0.6, 2), WHITE, { at: [0, 1.65, 0], size: [1, 0.55, 1] }), part(shape.ball(0.38, 2), WHITE, { at: [0, 1.96, 0], size: [1, 0.75, 1] }), part(shape.ball(0.19, 1), RED, { at: [0, 2.3, 0] }),
  ...circle(12, 0.66, (x, z, a, i) => part(shape.box(0.16, 0.05, 0.05), BRIGHT[i % 6], { at: [x, 1.5 + (i % 2) * 0.08, z], turn: [0, a, i] })), ...face(0.78, 0.66, 1.05), ...limbs(0.95, 0.82),
]);
const cakeGuest = () => merge([
  part(shape.tube(0.86, 0.86, 0.95, 22), WHITE, { at: [0, 0.7, 0] }), ...circle(14, 0.8, (x, z, a, i) => cream(x, 1.13 - (i % 2) * 0.1, z, 0.19, 0xfffaf0)), part(shape.tube(0.56, 0.56, 0.5, 18), WHITE, { at: [0, 1.4, 0] }), ...circle(10, 0.5, (x, z) => cream(x, 1.64, z, 0.14, 0xfffaf0)),
  ...[-0.26, 0, 0.26].flatMap((x, i) => [part(shape.tube(0.055, 0.055, 0.45, 7), BRIGHT[i + 1], { at: [x, 1.9, 0] }), part(shape.ball(0.1, 1), 0xffa62e, { at: [x, 2.24, 0], size: [1, 1.6, 1] })]), ...face(0.68, 0.84, 1.1), ...limbs(0.9, 0.98),
]);
const presentGuest = () => merge([
  part(shape.box(1.45, 1.2, 1.25), WHITE, { at: [0, 0.8, 0] }), part(shape.box(1.62, 0.32, 1.42), WHITE, { at: [0, 1.5, 0] }), part(shape.box(1.64, 0.33, 0.26), GOLD, { at: [0, 1.5, 0] }), part(shape.box(0.26, 0.33, 1.44), GOLD, { at: [0, 1.5, 0] }), part(shape.box(1.47, 1.2, 0.26), GOLD, { at: [0, 0.8, 0] }),
  ...bow(1.86, 1.15), ...face(0.82, 0.63, 1.15), ...limbs(0.95, 0.92),
]);

/** A cone of paper with a ball on the top. */
const partyHat = (y, s = 1) => [part(shape.cone(0.36 * s, 0.85 * s, 12), PINK, { at: [0, y + 0.42 * s, 0] }), ...[0.12, 0.38].map((h) => part(shape.tube((0.3 - h * 0.42) * s, (0.35 - h * 0.42) * s, 0.09 * s, 12), GOLD, { at: [0, y + h * s, 0] })), part(shape.ball(0.12 * s, 1), MINT, { at: [0, y + 0.88 * s, 0] })];
const balloonShape = (string = 1.6) => [part(shape.ball(0.62, 2), WHITE, { size: [1, 1.17, 1] }), part(shape.cone(0.12, 0.16, 6), WHITE, { at: [0, -0.77, 0] }), part(shape.box(0.03, string, 0.03), WHITE, { at: [0, -0.8 - string / 2, 0] })];
/** A flat candy disc with a spiral. */
const lollipop = (color) => merge([
  part(shape.tube(0.13, 0.16, 3.2, 8), WHITE, { at: [0, 1.6, 0] }), part(shape.tube(1.3, 1.3, 0.42, 22), color, { at: [0, 4.2, 0], turn: [HALF, 0, 0] }),
  ...Array.from({ length: 20 }, (_, i) => part(shape.ball(0.13, 0), CREAM, { at: [Math.cos(i * 0.5) * (0.1 + i * 0.056), 4.2 + Math.sin(i * 0.5) * (0.1 + i * 0.056), 0.2], size: [1.3, 1.3, 0.5] })), // the player sees only the front
  ...bow(2.75, 1.1),
]);

/** The buildings. The front looks to +z. A white part gets the color of the house, and `light` has the windows. */
function homes() {
  const door = (z, color = WAFER) => [part(shape.box(1.5, 2.4, 0.2), CREAM, { at: [0, 1.2, z] }), part(shape.box(1.15, 2.15, 0.26), color, { at: [0, 1.08, z] }), part(shape.ball(0.1, 1), GOLD, { at: [0.36, 1.1, z + 0.18] })];
  const window = (x, y, z, w) => part(shape.tube(w, w, 0.14, 14), 0xffffff, { at: [x, y, z], turn: [HALF, 0, 0] });
  const rim = (x, y, z, w) => part(new THREE.TorusGeometry(w, 0.11, 6, 16), CREAM, { at: [x, y, z + 0.06] });
  const list = [
    { // a present
      parts: [
        part(shape.box(5.4, 4.6, 4.6), WHITE, { at: [0, 2.3, 0] }), part(shape.box(6, 1.1, 5.2), WHITE, { at: [0, 5.1, 0] }), part(shape.box(1, 2.3, 4.7), GOLD, { at: [0, 3.45, 0] }), part(shape.box(1, 1.14, 5.26), GOLD, { at: [0, 5.1, 0] }),
        part(shape.box(5.46, 4.6, 0.9), GOLD, { at: [0, 2.3, 0] }), part(shape.box(6.06, 1.14, 0.9), GOLD, { at: [0, 5.1, 0] }), ...bow(6.5, 3.6), ...door(2.32),
      ], holes: [[-1.75, 2.7, 2.3, 0.62], [1.75, 2.7, 2.3, 0.62]],
    },
    { // a cupcake
      parts: [
        part(shape.tube(3.1, 2.4, 3.8, 18), 0xfff0d8, { at: [0, 1.9, 0] }), ...circle(16, 2.76, (x, z, a) => part(shape.box(0.34, 3.84, 0.2), 0xffbe86, { at: [x, 1.9, z], turn: [0.182, a, 0], order: 'YXZ' }), 0.196),
        part(shape.ball(3.4, 2), WHITE, { at: [0, 4.3, 0], size: [1, 0.46, 1] }), part(shape.ball(2.5, 2), WHITE, { at: [0, 5.6, 0], size: [1, 0.5, 1] }), part(shape.ball(1.5, 2), WHITE, { at: [0, 6.8, 0], size: [1, 0.7, 1] }), part(shape.ball(0.65, 1), RED, { at: [0, 8.1, 0] }),
        ...circle(18, 2.9, (x, z, a, i) => part(shape.box(0.55, 0.16, 0.16), BRIGHT[i % 6], { at: [x * (i % 2 ? 0.7 : 1), i % 2 ? 6.3 : 5.05, z * (i % 2 ? 0.7 : 1)], turn: [0, a, i] })), ...door(2.62, PINK),
      ], holes: [[-1.55, 2.6, 2.25, 0.5], [1.55, 2.6, 2.25, 0.5]],
    },
    { // a cake
      parts: [
        part(shape.tube(3.1, 3.1, 3.2, 24), WHITE, { at: [0, 1.6, 0] }), part(shape.tube(3.14, 3.14, 0.35, 24), CREAM, { at: [0, 0.3, 0] }), ...circle(20, 2.95, (x, z, a, i) => cream(x, 3.2 - (i % 2) * 0.3, z, 0.55, CREAM)),
        part(shape.tube(2.1, 2.1, 2.2, 20), WHITE, { at: [0, 4.4, 0] }), ...circle(14, 1.95, (x, z, a, i) => cream(x, 5.5 - (i % 2) * 0.24, z, 0.44, CREAM)), ...circle(7, 2.55, (x, z) => part(shape.ball(0.34, 1), RED, { at: [x, 3.75, z] })),
        ...[-1, 0, 1].flatMap((x, i) => [part(shape.tube(0.2, 0.2, 1.7, 9), BRIGHT[(i * 2 + 1) % 6], { at: [x * 1.05, 6.4, 0] }), part(shape.ball(0.36, 1), 0xffa62e, { at: [x * 1.05, 7.6, 0], size: [1, 1.6, 1] })]), ...door(3.06, VIOLET),
      ], holes: [[-1.75, 1.9, 2.6, 0.5], [1.75, 1.9, 2.6, 0.5]],
    },
  ];
  return list.map(({ parts, holes }) => ({ home: merge([...parts, ...holes.map((h) => rim(...h))]), light: merge(holes.map((h) => window(...h))) }));
}

/** The front of the giant cake: a round wall with a door in the middle, two more floors, and candles. */
function giantCake(z) {
  const R = 34, group = new THREE.Group(), walls = [];
  for (let i = -11; i <= 11; i++) {
    const a = i * 0.13, x = Math.sin(a) * R, depth = Math.cos(a) * R - R, turn = [0, a, 0];
    const free = Math.abs(i) <= 1; // the door
    for (const [low, high, color] of [[0, 3.4, SPONGE], [3.4, 4.4, RED], [4.4, 8, SPONGE], [8, 9, WHITE], [9, 16, ROSE]]) if (!free || low >= 9) walls.push(part(shape.box(4.7, high - low, 2), color, { at: [x, (low + high) / 2, depth], turn }));
    for (const k of [-0.25, 0.25]) walls.push(part(shape.ball(1.35, 1), WHITE, { at: [Math.sin(a + k * 0.13) * (R + 0.3), 15.8 - (k > 0 ? 0.9 : 0), Math.cos(a + k * 0.13) * (R + 0.3) - R] }));
    if (i % 2 && !free) walls.push(part(shape.ball(0.9, 1), RED, { at: [Math.sin(a) * (R + 1), 12, Math.cos(a) * (R + 1) - R] }));
  }
  const tier = (r, y, h, color, drops) => [part(shape.tube(r, r, h, 36), color, { at: [0, y + h / 2, -R] }), ...circle(drops, r, (x, zz, a, i) => part(shape.ball(1.2, 1), WHITE, { at: [x, y + h - (i % 2) * 0.8, zz - R] }))];
  const tops = [[-18, 16.5, -10], [18, 16.5, -10], [-9, 26, -18], [0, 26, -16], [9, 26, -18]];
  group.add(mesh(merge([
    ...walls, part(shape.tube(R, R, 1, 40), 0xfff4f8, { at: [0, 16, -R] }), ...tier(22, 16.5, 9, 0xb8ecdf, 44), ...tier(11, 25.5, 7, 0xfff0a8, 24),
    // The frame of the door.
    ...both((k) => [part(shape.tube(0.8, 0.8, 9.4, 12), CREAM, { at: [k * 7, 4.7, 0.4] }), ...[0, 1, 2, 3, 4].map((i) => part(shape.tube(0.84, 0.84, 0.8, 12), PINK, { at: [k * 7, 1 + i * 1.9, 0.4], turn: [0, 0, 0.25] }))]),
    ...Array.from({ length: 9 }, (_, i) => cream(-7 + i * 1.75, 9.4 + (i % 2) * 0.3, 1, 1.15)), ...tops.flatMap(([x, y, d], i) => [part(shape.tube(0.8, 0.8, 6, 12), BRIGHT[i], { at: [x, y + 3, d] }), ...[1, 2.6, 4.2].map((h) => part(shape.tube(0.84, 0.84, 0.6, 12), WHITE, { at: [x, y + h, d], turn: [0, 0, 0.3] }))]),
  ])), mesh(merge(tops.map(([x, y, d]) => part(shape.ball(1.1, 1), WHITE, { at: [x, y + 7.6, d], size: [1, 1.7, 1] }))), glow(0xffa62e, 1.4)));
  group.position.z = -z;
  group.userData.middle = z;
  return group;
}

export function build({ add, far, slab, tiles, side, along, rnd, range, stage, end, party }) {
  const pick = (list) => list[Math.floor(rnd(0, list.length))];
  const [cakeFrom, cakeTo] = range.cake;
  const start = -60, plants = dancing(0.06), shiny = { roughness: 0.4 };
  const candle = merge([part(shape.tube(0.24, 0.28, 3.2, 10), WHITE, { at: [0, 1.6, 0] }), ...[0.4, 1.2, 2, 2.8].map((y) => part(shape.tube(0.27, 0.29, 0.32, 10), PINK, { at: [0, y, 0], turn: [0, 0, 0.3] })), part(shape.tube(0.55, 0.65, 0.25, 12), GOLD, { at: [0, 0.12, 0] }), part(shape.tube(0.03, 0.03, 0.25, 5), DARK, { at: [0, 3.3, 0] })]);
  const flame = part(shape.ball(0.26, 1), WHITE, { at: [0, 3.68, 0], size: [1, 1.7, 1] });
  const fire = dancing(0.12, { emissive: 0xff9a1f, emissiveIntensity: 1.1 });
  const guest = merge([critter.clone(), ...partyHat(2.12, 1.05)]);
  const bunch = merge([[0, 4.7, 0], [-0.8, 4, 0.1], [0.8, 4.1, -0.1], [0.05, 3.7, 0.6]].flatMap(([x, y, z]) => [part(shape.ball(0.62, 1), WHITE, { at: [x, y, z], size: [1, 1.15, 1] }), part(shape.box(0.03, y - 0.4, 0.03), 0xfff0e0, { at: [x * 0.5, y / 2, z * 0.5], turn: [0, 0, -x / y] })]).concat(part(shape.box(0.7, 0.45, 0.7), WHITE, { at: [0, 0.22, 0] }), ...bow(0.55, 0.7)));
  const flyer = merge(balloonShape(2.2));
  const gift = merge([part(shape.box(1.5, 1.3, 1.5), WHITE, { at: [0, 0.65, 0] }), part(shape.box(1.66, 0.35, 1.66), WHITE, { at: [0, 1.4, 0] }), part(shape.box(0.32, 1.6, 1.68), 0xfff2a0, { at: [0, 0.79, 0] }), part(shape.box(1.68, 1.6, 0.32), 0xfff2a0, { at: [0, 0.79, 0] }), ...bow(1.78, 1.2, 0xfff2a0)]);
  const near = (from, to, min, max) => { const z = along(from, to); const m = Math.abs(z + stage) < 14 ? 13 : min; return { x: side(m, Math.max(max, m + 8)), z, turn: [0, rnd(0, 6.3), 0] }; };
  const toRoad = (p, by = 0.35) => ({ ...p, turn: [0, -Math.sign(p.x) * (HALF - by), 0] });

  // Large balloons are so far away that they move with the explorer.
  [[-62, 34, -120, 9, PINK], [48, 46, -135, 8, GOLD], [80, 26, -110, 7, MINT], [-95, 52, -100, 7, VIOLET]].forEach(([x, y, z, s, color]) => {
    const m = new THREE.Mesh(flyer, new THREE.MeshStandardMaterial({ color, roughness: 0.4, fog: false }));
    m.position.set(x, y, z);
    m.scale.setScalar(s);
    far.add(m);
  });

  /** The things that the town and the meadow share. */
  const outside = (from, to, ground, hills) => {
    const count = (n) => Math.round((to - from) * n);
    const lamps = Math.floor((to - from) / 14);
    const lampAt = (i) => { const z = from + 5 + i * 14, s = i % 2 ? 1 : -1; return { x: s * (Math.abs(z - stage) < 13 ? 12 : 6.4), z: -z }; };
    add(
      slab(ground, from, to, 150, -0.12),
      // The hills look like scoops of ice cream.
      scatter(shape.ball(1, 2), flat({ vertexColors: false }), count(0.16), () => ({ x: side(38, 62), y: -2, z: along(from, to), s: [rnd(9, 18), rnd(6, 14), rnd(9, 18)], color: pick(hills) }), { shadow: false }),
      scatter(candle, flat(shiny), lamps, lampAt), scatter(flame, fire, lamps, (i) => ({ ...lampAt(i), color: 0xffd070 }), { shadow: false }),
      ...[PINK, MINT, 0xff9a3d].map((c) => scatter(lollipop(c), plants, count(0.06), () => ({ ...near(from, to, 18, 34), s: rnd(0.9, 1.6), turn: [0, rnd(-0.6, 0.6), 0] }))),
      scatter(guest, dancing(0.16), count(0.14), () => { const p = near(from, to, 7, 9.6); return { ...toRoad(p, rnd(0.3, 1)), s: rnd(0.75, 1), color: pick(PASTEL) }; }),
      scatter(bunch, dancing(0.08, shiny), count(0.1), () => ({ ...near(from, to, 6.6, 11), s: rnd(0.8, 1.2), color: pick(BRIGHT) })),
      scatter(gift, dancing(0.08), count(0.18), () => ({ ...near(from, to, 6.3, 12), s: rnd(0.5, 1), color: pick(BRIGHT) })),
      scatter(flyer, dancing(0.05, shiny), count(0.2), () => ({ x: side(6, 30), y: rnd(8, 20), z: along(from, to), s: rnd(0.9, 1.7), color: pick(BRIGHT) }), { shadow: false }),
      // Sprinkles on the grass.
      scatter(shape.box(0.62, 0.12, 0.16), flat({ vertexColors: false }), count(2), () => ({ x: side(5.2, 22), y: -0.06, z: along(from, to), turn: [0, rnd(0, 3), 0], color: pick(BRIGHT) }), { shadow: false }),
    );
    // Lines of flags above the road.
    const lines = Math.floor((to - from) / 20), FLAGS = 17;
    add(scatter(part(new THREE.ConeGeometry(0.46, 0.95, 3), WHITE, { turn: [Math.PI, 0, 0], size: [1, 1, 0.12] }), flat(), lines * FLAGS, (i) => { const u = (i % FLAGS) / (FLAGS - 1) * 2 - 1; return { x: u * 11, y: 8.3 + u * u * 2.6, z: -(from + 9 + Math.floor(i / FLAGS) * 20), turn: [0, 0, u * 0.35], color: BRIGHT[i % 6] }; }, { shadow: false }));
  };

  // The town.
  outside(start, cakeFrom, 0xa4e0a0, [ROSE, 0xc4f2e6, 0xfff0ac, 0xe4d2ff]);
  add(tiles(start, cakeFrom, 3, [2.88, 0.3, 2.9], [0xfff6ec, 0xffd3e4, 0xffeeb4], 0, 0.7));
  const rows = Math.floor((cakeFrom - 14 - start) / 9);
  homes().forEach(({ home, light }, k) => {
    const n = Math.floor((rows - k + 2) / 3);
    const homeAt = (j) => { const i = j * 3 + k, s = i % 2 ? 1 : -1; return { x: s * 14.5, z: -(start + 4 + i * 9), s: 1.15 + (i % 4) * 0.07, turn: [0, -s * (HALF - 0.5), 0] }; };
    add(scatter(home, flat(), n, (j) => ({ ...homeAt(j), color: PASTEL[(j * 5 + k) % 6] })), scatter(light, glow(0xffe08a, 0.8), n, homeAt, { shadow: false }));
  });

  // Inside the cake: a hall with layers of sponge, jam, and cream.
  const inside = cakeFrom + 3, hall = cakeTo - inside, middle = -(inside + cakeTo) / 2;
  const layer = (s, y, h, color, out = 0) => { const m = slab(color, inside, cakeTo, 2, 1); m.scale.y = h / 2; m.position.set(s * (12 - out), y + h / 2, middle); return m; };
  const inHall = (step) => Math.floor((hall - 8) / step);
  const wallAt = (x, low, high, extra = {}) => () => { const s = side(1, 1); return { x: s * x, y: rnd(low, high), z: along(inside + 2, cakeTo - 2), ...extra }; };
  add(
    giantCake(cakeFrom), slab(0xffe0b8, cakeFrom, cakeTo, 26, -0.12), slab(0xffeef4, inside, cakeTo, 26, 16),
    tiles(cakeFrom, cakeTo, 3, [2.88, 0.3, 2.9], [0xe8b06a, 0xf4c98a, 0xffe2b4], 0, 0.8),
    ...both((s) => [layer(s, 0, 3.4, SPONGE), layer(s, 3.4, 1, 0xff4f6e, 0.15), layer(s, 4.4, 3.6, SPONGE), layer(s, 8, 1, WHITE, 0.25), layer(s, 9, 5.5, 0xffa8c8)]),
    // Holes in the sponge, and pieces of fruit in the jam.
    scatter(shape.ball(0.5, 1), flat({ vertexColors: false }), Math.round(hall * 1.6), () => { const p = wallAt(11.02, 0.4, 3)(); return { ...p, y: p.y + (rnd() < 0.5 ? 0 : 4.6), s: [0.25, rnd(0.4, 1), rnd(0.5, 1.4)], color: 0xdca75a }; }, { shadow: false }),
    scatter(shape.ball(0.5, 1), flat({ vertexColors: false, roughness: 0.3 }), Math.round(hall * 0.5), () => ({ ...wallAt(10.85, 3.6, 4.2)(), s: rnd(0.7, 1.2), color: pick([RED, 0xd81e4a, 0x7a4ad8]) }), { shadow: false }),
    // Cream along the walls, and drops of cream below the roof.
    ...[[10.6, 0.2, 0.85, WHITE], [10.7, 8.9, 0.8, WHITE], [10.3, 14, 1.3, WHITE]].map(([x, y, s, color]) => scatter(shape.ball(1, 1), flat({ vertexColors: false, roughness: 0.6 }), Math.floor(hall / 1.5) * 2, (i) => ({ x: (i % 2 ? 1 : -1) * x, y: y + (i % 4 < 2 ? 0.1 : -0.12), z: -(inside + Math.floor(i / 2) * 1.5 + 0.7), s, color }), { shadow: false })),
    scatter(part(shape.cone(0.7, 1.9, 9), WHITE, { turn: [Math.PI, 0, 0] }), flat({ roughness: 0.6 }), Math.round(hall * 0.7), () => ({ x: rnd(-9, 9), y: 13.3, z: along(inside, cakeTo), s: rnd(0.7, 1.5), color: pick([WHITE, ROSE, 0xffd9ea]) }), { shadow: false }),
    // An arch of candy for each bar, and cherries that hang from it.
    scatter(merge([...both((s) => Array.from({ length: 7 }, (_, i) => part(shape.tube(0.55, 0.55, 1.9, 10), i % 2 ? WHITE : RED, { at: [s * 10.2, 0.95 + i * 1.9, 0] }))), ...Array.from({ length: 11 }, (_, i) => part(shape.tube(0.55, 0.55, 2, 10), i % 2 ? WHITE : RED, { at: [-10 + i * 2, 13.2, 0], turn: [0, 0, HALF] }))]), flat({ roughness: 0.35 }), Math.floor(hall / 20), (i) => ({ z: -(inside + 15 + i * 20) }), { shadow: false }),
    scatter(merge(both((s) => [part(shape.ball(0.62, 1), RED, { at: [s * 0.65, 0, 0] }), part(shape.box(0.07, 2.6, 0.07), 0x4a9a3a, { at: [s * 0.34, 1.6, 0], turn: [0, 0, s * 0.26] })])), dancing(0.1, { roughness: 0.3 }), Math.floor(hall / 10), (i) => ({ x: (i % 3 - 1) * 5, y: 10, z: -(inside + 5 + i * 10) }), { shadow: false }),
    // Candles light the hall. The guests eat the cake.
    scatter(candle, flat(shiny), inHall(10), (i) => ({ x: (i % 2 ? 1 : -1) * 8.4, z: -(inside + 6 + i * 10) })), scatter(flame, fire, inHall(10), (i) => ({ x: (i % 2 ? 1 : -1) * 8.4, z: -(inside + 6 + i * 10), color: 0xffd070 }), { shadow: false }),
    scatter(guest, dancing(0.16), inHall(8), (i) => ({ ...toRoad({ x: (i % 2 ? -1 : 1) * rnd(7, 8.6), z: -(inside + 7 + i * 8) }, rnd(0.3, 0.9)), s: rnd(0.75, 0.95), color: pick(PASTEL) })),
    ...[-1, 1].map((s) => scatter(new THREE.PlaneGeometry(3.4, 1.7), sign('🚪 🎉', 0x2fae5a, { width: 512, height: 256, glow: 0.75 }), Math.floor(hall / 40), (i) => ({ x: s * 9.6, y: 6.3, z: -(inside + (s > 0 ? 12 : 32) + i * 40), turn: [0, -s * 0.9, 0] }), { shadow: false })),
  );
  // The way out: a door that shows the light of the day.
  const wayOut = mesh(merge([
    ...both((s) => [part(shape.box(6, 16, 1.6), ROSE, { at: [s * 9.8, 8, 0] }), part(shape.tube(0.7, 0.7, 10, 12), CREAM, { at: [s * 6.8, 5, 0.6] })]), part(shape.box(15, 5, 1.6), ROSE, { at: [0, 13, 0] }),
    ...Array.from({ length: 17 }, (_, i) => { const a = (i / 16) * Math.PI; return cream(-Math.cos(a) * 6.6, 8.4 + Math.sin(a) * 2.4, 0.9, 0.95, i % 2 ? WHITE : 0xffd9ea); }),
  ]));
  wayOut.position.z = -cakeTo;
  wayOut.userData.middle = cakeTo;
  add(wayOut);

  // The meadow.
  outside(cakeTo, end, 0x9ade7c, [0x86d06a, 0x9adf80, 0xb4e890, 0xffd0e0]);
  add(
    tiles(cakeTo, end, 3, [2.88, 0.3, 2.9], [0xffe9a8, 0xffd9b0, 0xfff4d0], 0, 0.8),
    // Tables with a cake.
    scatter(merge([part(shape.box(4.4, 0.2, 1.8), WHITE, { at: [0, 1.3, 0] }), part(shape.box(4.5, 0.6, 1.9), WHITE, { at: [0, 1.05, 0] }), ...both((s) => [part(shape.box(0.2, 1, 1.3), WAFER, { at: [s * 1.7, 0.5, 0] })]), part(shape.tube(0.75, 0.75, 0.6, 18), ROSE, { at: [0, 1.7, 0] }), part(shape.tube(0.45, 0.45, 0.45, 16), CREAM, { at: [0, 2.2, 0] }), ...circle(10, 0.68, (x, z) => cream(x, 2, z, 0.15)),
      ...[-0.2, 0.2].flatMap((x) => [part(shape.tube(0.05, 0.05, 0.4, 6), BLUE, { at: [x, 2.6, 0] }), part(shape.ball(0.1, 1), 0xffa62e, { at: [x, 2.9, 0], size: [1, 1.6, 1] })]), ...[-1.6, 1.6].map((x) => part(shape.ball(0.3, 1), x < 0 ? RED : GOLD, { at: [x, 1.65, 0] }))]), flat(), 22, (i) => { const p = near(cakeTo + 6, end, 10, 14); return { ...toRoad(p, 0.3), color: PASTEL[i % 6] }; }),
  );
  party({ floor: 0xfff0b8, ring: PINK, guest: [cakeGuest(), cupcakeGuest(), presentGuest()], crowd: 10, colors: PASTEL });
}

/** The obstacles. In the meadow, the player hits a target. In the cake, a wall has one free door. */
export function createBlockers() {
  const smooth = flat({ roughness: 0.5 }), paper = flat({ roughness: 0.9 });
  const step = THREE.MathUtils.smoothstep;
  let next = 0;

  // A marshmallow sleeps in each door that is not free.
  const sleepers = [ROSE, 0xc4f2e6, 0xfff0ac].map((c) => merge([
    part(shape.tube(1.02, 1.08, 2.3, 18), c, { at: [0, 1.2, 0] }), part(shape.ball(1.02, 2), c, { at: [0, 2.3, 0], size: [1, 0.45, 1] }), ...both((s) => [part(new THREE.TorusGeometry(0.17, 0.045, 5, 10, Math.PI), DARK, { at: [s * 0.4, 1.6, 1.02], turn: [0, 0, Math.PI] }), part(shape.ball(0.17, 1), 0xff7f9f, { at: [s * 0.62, 1.28, 0.86], size: [1.2, 0.7, 0.4] })]),
    part(shape.ball(0.11, 1), DARK, { at: [0, 1.22, 1.05], size: [1, 1, 0.4] }), ...partyHat(2.62, 0.9),
  ]));
  function sleeper() {
    const g = new THREE.Group();
    g.add(mesh(sleepers[next++ % sleepers.length], smooth));
    g.userData.dance = (beat, now) => { g.scale.set(1 + Math.sin(now * 2) * 0.03, 1 + beat * 0.06, 1); };
    return g;
  }
  // The wall is low, so the camera can look over it.
  const wall = merge([
    ...both((s) => [[0, 1.5, SPONGE], [1.5, 2, 0xff4f6e], [2, 3.5, SPONGE]].map(([low, high, color]) => part(shape.box(6.4, high - low, 1.3), color, { at: [s * 7.8, (low + high) / 2, -0.1] }))),
    ...[-4.5, -1.5, 1.5, 4.5].flatMap((x) => [0, 1, 2, 3, 4].map((i) => part(shape.tube(0.24, 0.24, 0.72, 10), i % 2 ? WHITE : PINK, { at: [x, 0.36 + i * 0.72, 0] }))),
    part(shape.box(9.5, 0.42, 1.2), WAFER, { at: [0, 3.62, 0] }), ...Array.from({ length: 23 }, (_, i) => cream(-11 + i, 3.85 + (i % 2) * 0.12, 0, 0.55)), ...Array.from({ length: 7 }, (_, i) => part(shape.ball(0.24, 1), RED, { at: [-9 + i * 3, 4.35, 0.1] })),
  ]);
  const doorLight = merge([part(new THREE.TorusGeometry(1.12, 0.1, 6, 20, Math.PI), WHITE, { at: [0, 2.1, 0.45] }), ...both((s) => [part(shape.box(0.2, 2.1, 0.2), WHITE, { at: [s * 1.12, 1.05, 0.45] })])]);
  const free = glow(0x7dff8a, 1.3);
  function maze(lane) {
    const g = new THREE.Group();
    const light = mesh(doorLight, free);
    light.position.x = { left: -3, center: 0, right: 3 }[lane];
    g.add(mesh(wall, smooth), light);
    g.userData.dance = (beat) => light.scale.setScalar(1 + beat * 0.05);
    return g;
  }

  const jellies = merge([-4, -2.4, -0.8, 0.8, 2.4, 4].flatMap((x, i) => { const c = [RED, 0x3ddc6b, VIOLET, 0xff8a3d][i % 4]; return [part(shape.tube(0.5, 0.74, 0.85, 14), c, { at: [x, 0.45, 0] }), part(shape.ball(0.5, 1), c, { at: [x, 0.86, 0], size: [1, 0.35, 1] }), cream(x, 1.05, 0, 0.2), part(shape.tube(0.8, 0.8, 0.08, 14), WHITE, { at: [x, 0.04, 0] })]; }));
  const beam = merge([
    ...both((s) => [part(shape.tube(0.32, 0.36, 4.1, 12), WAFER, { at: [s * 5.3, 2.05, 0] }), ...[0.6, 1.6, 2.6, 3.6].map((y) => part(shape.tube(0.36, 0.38, 0.3, 12), CHOCOLATE, { at: [s * 5.3, y, 0], turn: [0, 0, 0.35] }))]), part(shape.box(11, 0.5, 0.9), WAFER, { at: [0, 4, 0] }), part(shape.box(10.6, 0.7, 1.1), CHOCOLATE, { at: [0, 3.75, 0] }),
    ...Array.from({ length: 12 }, (_, i) => { const l = [0.7, 1.25, 0.9][i % 3]; return [part(shape.tube(0.36, 0.28, l, 9), CHOCOLATE, { at: [-4.7 + i * 0.855, 3.5 - l / 2, 0.1] }), part(shape.ball(0.3, 1), CHOCOLATE, { at: [-4.7 + i * 0.855, 3.5 - l, 0.1], size: [1, 1.2, 1] })]; }).flat(),
  ]);
  const simple = (geometry, material, dance) => { const g = new THREE.Group(); g.add(mesh(geometry, material)); g.userData.dance = (beat, now) => dance(g, beat, now); return g; };

  // The piñata has two halves. Each half has strips of paper in many colors.
  const strips = (from, to) => Array.from({ length: 4 }, (_, i) => part(shape.box(to - from, 0.29, 0.86 + (i % 2) * 0.08), [PINK, GOLD, MINT, VIOLET][i], { at: [(from + to) / 2, -0.42 + i * 0.28, 0] }));
  const leg = (x) => both((s) => [part(shape.box(0.26, 0.42, 0.26), MINT, { at: [x, -0.76, s * 0.26] }), part(shape.box(0.28, 0.26, 0.28), PINK, { at: [x, -1.08, s * 0.26] })]);
  const head = merge([
    ...strips(-0.85, 0), ...leg(-0.6), ...[0, 1, 2].map((i) => part(shape.box(0.5, 0.3, 0.5), [VIOLET, PINK, GOLD][i], { at: [-0.8 - i * 0.1, 0.62 + i * 0.28, 0] })), part(shape.box(0.85, 0.58, 0.62), BLUE, { at: [-1.22, 1.42, 0] }), part(shape.box(0.32, 0.46, 0.66), CREAM, { at: [-1.6, 1.34, 0] }),
    ...both((s) => [part(shape.cone(0.15, 0.62, 4), PINK, { at: [-0.95, 1.95, s * 0.2], turn: [s * 0.2, 0, -0.15] }), part(shape.ball(0.12, 1), WHITE, { at: [-1.25, 1.56, s * 0.31] }), part(shape.ball(0.07, 1), DARK, { at: [-1.28, 1.56, s * 0.41] }), part(shape.ball(0.05, 0), DARK, { at: [-1.77, 1.42, s * 0.15] })]), ...[0, 1, 2].map((i) => part(shape.box(0.18, 0.24, 0.16), [GOLD, MINT, RED][i], { at: [-0.62 - i * 0.05, 0.8 + i * 0.3, 0] })),
  ]);
  const tail = merge([...strips(0, 0.85), ...leg(0.6), ...[0, 1, 2].map((i) => part(shape.box(0.16, 0.34, 0.16), [GOLD, PINK, BLUE][i], { at: [0.92 + i * 0.1, 0.36 - i * 0.24, 0], turn: [0, 0, 0.5] }))]);
  const rope = merge([part(shape.box(0.06, 1.6, 0.06), CREAM, { at: [0, 1.3, 0] }), ...[[0, 2.9, 0, PINK], [-0.62, 2.45, 0.1, GOLD], [0.62, 2.45, 0.1, MINT]].map(([x, y, z, c]) => part(shape.ball(0.55, 2), c, { at: [x, y, z], size: [1, 1.15, 1] }))]);
  const candies = BRIGHT.map((c) => merge([part(shape.ball(0.17, 1), c), ...both((s) => [part(shape.cone(0.13, 0.18, 6), WHITE, { at: [s * 0.22, 0, 0], turn: [0, 0, s * HALF] })])]));
  function pinata(lane) {
    const g = new THREE.Group(), body = new THREE.Group();
    const [front, back, line] = [mesh(head, paper), mesh(tail, paper), mesh(rope, smooth)];
    const sweets = Array.from({ length: 16 }, (_, i) => { const m = mesh(candies[i % 6], smooth); m.visible = false; m.userData.v = [Math.sin(i * 2.4) * (1 + (i % 4)), 2 + (i % 5) * 1.1, Math.cos(i * 2.4) * 1.6 - 1.5]; body.add(m); return m; });
    body.add(front, back, line);
    body.position.set({ left: -3, center: 0, right: 3 }[lane], 2.95, 0);
    g.add(body);
    Object.assign(g.userData, { stay: 0.3, leap: true, bursts: [PINK, GOLD, MINT].map((color, i) => ({ x: body.position.x + (i - 1) * 0.5, y: 3, color })) });
    g.userData.dance = (beat, now, age, hit) => {
      body.scale.setScalar(1.15 + beat * 0.06);
      body.rotation.set(0, -0.45 + Math.sin(now * 1.7) * 0.25, Math.sin(now * 2.6) * 0.13);
      // After a miss, the piñata flies away. After a hit, only the balloons fly away.
      if (hit === false) body.position.y = 2.95 + Math.max(0, age - 0.25) ** 2 * 26;
      if (!hit) return;
      line.position.y = age * age * 26;
      for (const [m, s] of [[front, -1], [back, 1]]) { m.position.set(s * 3.4 * age, 2 * age - 9 * age * age, 0); m.rotation.z = -s * age * 4; }
      for (const m of sweets) { const [x, y, z] = m.userData.v; m.visible = true; m.position.set(x * age, y * age - 7 * age * age, z * age); m.rotation.set(age * 7, age * 5, 0); }
    };
    return g;
  }

  const balloon = merge(balloonShape(0.7)), skins = BRIGHT.map((color) => { const m = flat({ roughness: 0.3, flatShading: false }); m.color.set(color); return m; });
  function balloons() {
    const g = new THREE.Group();
    const list = [-4, -2.4, -0.8, 0.8, 2.4, 4].map((x, i) => { const m = mesh(balloon, skins[i]); m.position.set(x, 3.75 + (i % 2) * 0.35, 0); g.add(m); return m; });
    Object.assign(g.userData, { stay: 0.2, bursts: list.map((m, i) => ({ x: m.position.x, y: m.position.y, color: BRIGHT[i] })) });
    g.userData.dance = (beat, now, age, hit) => list.forEach((m, i) => {
      m.rotation.z = Math.sin(now * 2 + i) * 0.12;
      // The balloons pop one after the other, from the middle to the sides.
      const u = hit ? Math.max(0, age - Math.abs(i - 2.5) * 0.035) / 0.09 : 0;
      m.visible = u < 1;
      m.scale.setScalar(1.05 + beat * 0.08 + u * 0.5);
      if (hit === false) m.position.y = 3.75 + (i % 2) * 0.35 + Math.max(0, age - 0.1) ** 2 * 26;
    });
    return g;
  }

  const places = Array.from({ length: 7 }, (_, i) => -4.2 + i * 1.4);
  const longCake = merge([
    part(shape.box(11, 0.14, 2.1), 0xdfe8f4, { at: [0, 0.07, 0] }), part(shape.box(10.4, 0.5, 1.7), SPONGE, { at: [0, 0.38, 0] }), part(shape.box(10.44, 0.16, 1.74), RED, { at: [0, 0.62, 0] }), part(shape.box(10.4, 0.4, 1.7), ROSE, { at: [0, 0.88, 0] }),
    ...Array.from({ length: 15 }, (_, i) => both((s) => [cream(-4.9 + i * 0.7, 1.05 - (i % 2) * 0.1, s * 0.75, 0.3)])).flat(), ...places.map((x, i) => part(shape.tube(0.13, 0.13, 0.85, 10), BRIGHT[i % 6], { at: [x, 1.5, 0] })), ...places.map((x) => part(shape.tube(0.025, 0.025, 0.16, 5), DARK, { at: [x, 1.98, 0] })),
  ]);
  const flameShape = part(shape.ball(0.22, 1), WHITE, { size: [1, 1.7, 1] }), puff = shape.ball(0.2, 1);
  const burning = glow(0xffa62e, 1.5), smoke = new THREE.MeshStandardMaterial({ color: WHITE, transparent: true, opacity: 0.75, roughness: 1 });
  function candles() {
    const g = new THREE.Group();
    const flames = places.map((x) => { const m = new THREE.Mesh(flameShape, burning); m.position.set(x, 2.3, 0); g.add(m); return m; });
    const puffs = places.map(() => { const m = new THREE.Mesh(puff, smoke); m.visible = false; g.add(m); return m; });
    g.add(mesh(longCake, smooth));
    g.userData.stay = 0.42;
    g.userData.dance = (beat, now, age, hit) => {
      flames.forEach((m, i) => {
        const out = hit ? step(age, 0.02 + Math.abs(i - 3) * 0.05, 0.12 + Math.abs(i - 3) * 0.05) : 0;
        m.visible = out < 1;
        m.scale.set(1 - out, (1 + beat * 0.25 + Math.sin(now * 13 + i * 2) * 0.1) * (1 - out), 1 - out);
        m.rotation.x = -out;
        const u = hit ? age - 0.1 - Math.abs(i - 3) * 0.05 : 0;
        puffs[i].visible = u > 0 && u < 0.7;
        puffs[i].position.set(places[i] + Math.sin(u * 9 + i) * 0.12, 2.3 + u * 2.6, -u * 2);
        puffs[i].scale.setScalar(0.6 + u * 2.2);
      });
      if (hit !== undefined) g.position.y = -3.4 * step(age, 0.36, 0.58); // the cake goes down, so the way is free
    };
    return g;
  }

  return {
    lane: (section) => (section === 'cake' ? sleeper() : null),
    jump: (section) => (section === 'cake' ? simple(jellies, smooth, (g, beat, now) => { g.scale.set(1, 1 + beat * 0.18, 1); g.rotation.z = Math.sin(now * 9) * 0.008; }) : null),
    duck: (section) => (section === 'cake' ? simple(beam, smooth, () => {}) : null),
    /** The piñatas, the balloons, and the candles of the meadow, and the walls with doors in the cake. */
    target({ type, section }) {
      if (section === 'cake') return type === 'jump' || type === 'duck' ? null : maze(type);
      return type === 'jump' ? balloons() : type === 'duck' ? candles() : pinata(type);
    },
    gate: { post: PINK, bar: CREAM, extra: BRIGHT },
  };
}
