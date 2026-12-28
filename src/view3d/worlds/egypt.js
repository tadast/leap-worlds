// Ancient Egypt: a desert with pyramids, the inside of a pyramid, and the river Nile. The explorer rides a camel.
import * as THREE from 'three';
import { dancing, flat, merge, mesh, part, scatter, shape } from '../kit.js';
import { caveRock, HALF, sign } from './common.js';
import { liquid } from './jungle.js';

const WHITE = 0xffffff, SAND = 0xf2cf8c, STONE = 0xe0b06a, DEEP = 0xc48f4c, GOLD = 0xffc62e, BLUE = 0x1f6fd0, TEAL = 0x18b0a8, RED = 0xd8412f, DARK = 0x2a1a22;

const DAY = { top: 0x2f9de8, low: 0xffeccb, fog: 0xf9e0b2, near: 50, far: 135, hemi: [0xfffaf0, 0xd9a860, 1.9], sun: [0xfff0c0, 2.7], lamp: 0, air: [0xfff0b8, 0.2, 70] };
export const sky = {
  intro: DAY,
  desert: DAY,
  pyramid: { top: 0x1c0f0a, low: 0x5a3418, fog: 0x4d2c14, near: 24, far: 95, hemi: [0xffdca0, 0x7a4a20, 1.7], sun: [0xffd090, 1.2], lamp: 24, air: [0xffd34a, 0.4, 120] },
  nile: { top: 0x4a55b8, low: 0xffb064, fog: 0xffc184, near: 45, far: 130, hemi: [0xffeed8, 0xa87a50, 1.9], sun: [0xffc98a, 2.7], lamp: 0, air: [0xffe27a, 0.5, 110] },
  finale: { top: 0x24246e, low: 0xff9a5a, fog: 0xf0a070, near: 50, far: 140, hemi: [0xfff0dc, 0xb08050, 1.9], sun: [0xffcf9a, 2.6], lamp: 0, air: [0xffe27a, 0.8, 150] },
};

function shapes() {
  const layers = Array.from({ length: 9 }, (_, i) => part(shape.box(30 - i * 3.3, 2, 30 - i * 3.3), i % 2 ? 0xe6bc78 : 0xf0ca88, { at: [0, 1 + i * 2, 0] }));
  const pyramid = merge([...layers, part(shape.cone(1.9, 2.4, 4), GOLD, { at: [0, 19, 0], turn: [0, HALF / 2, 0] })]);
  const obelisk = merge([
    part(shape.box(1.7, 0.6, 1.7), DEEP, { at: [0, 0.3, 0] }), part(shape.tube(0.55, 0.85, 7, 4), STONE, { at: [0, 4, 0], turn: [0, HALF / 2, 0] }), part(shape.cone(0.6, 1, 4), GOLD, { at: [0, 8, 0], turn: [0, HALF / 2, 0] }),
    ...[2, 3.4, 4.8].map((y, i) => part(shape.box(0.5, 0.5, 0.05), [BLUE, RED, TEAL][i], { at: [0, y, 0.68 - y * 0.03] })),
  ]);
  const column = merge([
    part(shape.tube(1.1, 1.2, 0.5, 10), DEEP, { at: [0, 0.25, 0] }), part(shape.tube(0.72, 0.85, 6, 10), 0xf0cf96, { at: [0, 3.4, 0] }),
    ...[[1.4, BLUE], [2.1, RED], [4.9, TEAL], [5.5, GOLD]].map(([y, c]) => part(shape.tube(0.84, 0.86, 0.34, 10), c, { at: [0, y, 0] })),
    part(shape.tube(1.35, 0.72, 1.1, 10), TEAL, { at: [0, 6.9, 0] }), part(shape.box(2.3, 0.5, 2.3), 0xf0cf96, { at: [0, 7.7, 0] }),
  ]);
  const leaf = (a, color) => part(shape.cone(0.45, 3, 4), color, { at: [Math.sin(a) * 1.3, 5, Math.cos(a) * 1.3], turn: [HALF + 0.4, a, 0], order: 'YXZ', size: [1, 1, 0.3] });
  const palm = merge([
    ...[0, 1, 2, 3].map((i) => part(shape.tube(0.24 - i * 0.02, 0.32 - i * 0.02, 1.3, 6), i % 2 ? 0xa87642 : 0x8f6234, { at: [Math.sin(i * 0.5) * 0.2, 0.65 + i * 1.25, 0] })),
    ...Array.from({ length: 8 }, (_, i) => leaf((i / 8) * Math.PI * 2, i % 2 ? 0x4cb050 : 0x3a9444)), ...[0, 2.1, 4.2].map((a) => part(shape.ball(0.24), 0xb0562a, { at: [Math.sin(a) * 0.32, 4.75, Math.cos(a) * 0.32] })),
  ]);
  const pot = merge([part(shape.ball(0.7, 1), 0xd06a3c, { at: [0, 0.75, 0], size: [1, 1.05, 1] }), part(shape.tube(0.34, 0.44, 0.5, 10), 0xd06a3c, { at: [0, 1.55, 0] }), part(shape.tube(0.5, 0.42, 0.16, 10), GOLD, { at: [0, 1.82, 0] }), part(shape.tube(0.71, 0.71, 0.2, 12), TEAL, { at: [0, 0.85, 0] })]);
  // A sphinx with the face of a cat. The front looks to +z.
  const sphinx = merge([
    part(shape.box(2.6, 1, 5.6), DEEP, { at: [0, 0.5, 0] }), part(shape.box(1.7, 1.5, 3.6), STONE, { at: [0, 1.75, -0.6] }), part(shape.ball(1, 1), STONE, { at: [0, 1.9, -2], size: [1, 1, 0.9] }),
    ...[-1, 1].flatMap((s) => [
      part(shape.box(0.6, 0.6, 2.4), STONE, { at: [s * 0.6, 1.3, 1.6] }), part(shape.cone(0.32, 0.7, 4), STONE, { at: [s * 0.5, 4.75, 1] }),
      part(shape.box(0.42, 1.7, 0.5), BLUE, { at: [s * 0.95, 3.2, 0.95], turn: [0, 0, s * 0.18] }), part(shape.box(0.44, 0.24, 0.52), GOLD, { at: [s * 0.95, 3.3, 0.96], turn: [0, 0, s * 0.18] }),
      part(shape.ball(0.14, 1), DARK, { at: [s * 0.32, 3.85, 1.85] }),
    ]),
    part(shape.ball(0.95, 1), 0xf0ca88, { at: [0, 3.75, 1] }), part(shape.ball(0.12, 0), DARK, { at: [0, 3.6, 1.95] }), part(shape.box(1.5, 0.26, 1), GOLD, { at: [0, 4.4, 0.95] }),
  ]);
  const boat = merge([
    part(shape.ball(2, 1), 0xa86a38, { at: [0, 0.3, 0], size: [0.55, 0.35, 1.5] }), part(shape.tube(0.09, 0.11, 5, 6), 0x7a4e2b, { at: [0, 2.8, 0.3] }), part(shape.cone(2.3, 4.2, 3), WHITE, { at: [0, 3.4, -0.6], size: [0.06, 1, 1] }),
    ...[-1, 1].map((s) => part(shape.cone(0.3, 1.5, 5), GOLD, { at: [0, 1.1, s * 2.9], turn: [s * 0.4, 0, 0] })),
  ]);
  const reed = merge([0, 1, 2, 3, 4].map((i) => part(shape.cone(0.1, 1.8 + (i % 3) * 0.5, 4), i % 2 ? 0x5fae4a : 0x79c25a, { at: [Math.sin(i * 1.3) * 0.4, 0.9, Math.cos(i * 1.3) * 0.4], turn: [Math.cos(i * 1.3) * 0.15, 0, -Math.sin(i * 1.3) * 0.15] })));
  const torch = merge([part(shape.cone(0.3, 1.2, 6), 0x7a4e2b, { at: [0, -0.4, 0], turn: [Math.PI, 0, 0] }), part(shape.tube(0.36, 0.3, 0.2, 8), GOLD, { at: [0, 0.2, 0] })]);
  const coins = merge([
    part(shape.cone(1.3, 1.1, 9), GOLD, { at: [0, 0.5, 0] }), ...Array.from({ length: 12 }, (_, i) => part(shape.tube(0.2, 0.2, 0.08, 8), i % 3 ? 0xffd95a : 0xf0a818, { at: [Math.sin(i * 2.4) * (0.4 + (i % 4) * 0.28), 0.95 - (i % 4) * 0.24, Math.cos(i * 2.4) * (0.4 + (i % 4) * 0.28)], turn: [i, i * 2, 0] })),
    ...[[0.5, RED], [-0.55, BLUE], [0.1, TEAL]].map(([x, c], i) => part(shape.gem(0.24), c, { at: [x, 0.75 + (i % 2) * 0.35, 0.5] })),
  ]);
  const flame = part(shape.cone(0.26, 0.8, 5), WHITE, { at: [0, 0.6, 0] });
  // A cat that sits. The neck has a gold ring.
  const cat = merge([
    part(shape.ball(0.62, 1), WHITE, { at: [0, 0.7, -0.1], size: [0.95, 1.2, 0.95] }), part(shape.ball(0.5, 1), WHITE, { at: [0, 1.85, 0.08] }), part(shape.tube(0.36, 0.42, 0.2, 10), 0xffd23f, { at: [0, 1.42, 0.02] }),
    ...[-1, 1].flatMap((s) => [
      part(shape.cone(0.2, 0.5, 4), WHITE, { at: [s * 0.28, 2.4, 0.05], turn: [0, 0, -s * 0.15] }), part(shape.ball(0.11, 1), 0xfff2a0, { at: [s * 0.18, 1.92, 0.5] }), part(shape.ball(0.055, 0), 0x181818, { at: [s * 0.18, 1.92, 0.6] }),
      part(shape.pill(0.13, 0.6), WHITE, { at: [s * 0.2, 0.45, 0.45] }), part(shape.pill(0.1, 0.4), WHITE, { at: [s * 0.6, 1.25, 0.1], turn: [0, 0, -s * 0.8] }),
    ]),
    part(shape.ball(0.07, 0), 0xff8fa5, { at: [0, 1.76, 0.57] }),
  ]);
  return { pyramid, obelisk, column, palm, pot, sphinx, boat, reed, torch, coins, flame, cat };
}

export function build({ add, slab, tiles, side, along, rnd, range, stage, end, party }) {
  const g = shapes();
  const leaves = dancing(0.07);
  const [inFrom, inTo] = range.pyramid, [nileFrom, nileTo] = range.nile;
  const pick = (list) => list[Math.floor(rnd(0, list.length))];

  const desert = (from, to) => {
    const near = (min, max) => { const z = along(from, to); const m = Math.abs(z + stage) < 14 ? 13 : min; return { x: side(m, Math.max(max, m + 8)), z, turn: [0, rnd(0, 6.3), 0] }; };
    const count = (n) => Math.round((to - from) * n);
    add(
      slab(SAND, from, to, 170, -0.12),
      tiles(from, to, 3, [2.85, 0.3, 2.9], [0xf6dca4, 0xe8c283, 0xfbe6b8], 0),
      scatter(shape.ball(1, 2), flat({ vertexColors: false }), count(0.22), () => ({ x: side(22, 62), y: -1.4, z: along(from, to), s: [rnd(8, 18), rnd(2, 6), rnd(7, 16)], color: pick([0xf4d290, 0xeac07a, 0xf8dca2]) }), { shadow: false }),
      scatter(g.pyramid, flat(), Math.ceil((to - from) / 34), (i) => ({ x: (i % 2 ? 1 : -1) * rnd(36, 56), y: -0.5, z: -(from + 12 + i * 34), s: rnd(0.8, 1.5), turn: [0, rnd(-0.3, 0.3), 0] }), { shadow: false }),
      scatter(g.palm, leaves, count(0.16), () => ({ ...near(9, 32), s: rnd(0.9, 1.5) })),
      scatter(g.pot, flat(), count(0.1), () => ({ ...near(6.6, 11), s: rnd(0.6, 1.1) })),
      scatter(caveRockShape(), caveRock, count(0.14), () => ({ ...near(7, 30), s: rnd(0.4, 1.2), color: DEEP })),
      scatter(g.sphinx, flat(), Math.floor((to - from) / 36), (i) => { const s = i % 2 ? 1 : -1; const z = from + 20 + i * 36; return { x: s * (Math.abs(z - stage) < 14 ? 17 : 10), z: -z, s: 1.05, turn: [0, -s * 0.8, 0] }; }),
      scatter(g.obelisk, flat(), Math.floor((to - from) / 36), (i) => { const z = from + 38 + i * 36; return { x: (i % 2 ? 1 : -1) * (Math.abs(z - stage) < 14 ? 15 : 8.5), z: -z }; }),
    );
  };
  desert(-60, inFrom);
  desert(nileTo, end);

  // Inside the pyramid: walls with pictures, torches, and gold.
  const wall = (s) => { const m = slab(0xc89654, inFrom, inTo, 2, 1); m.scale.y = 7; m.position.set(s * 12.5, 7, -(inFrom + inTo) / 2); return m; };
  const rows = Math.floor((inTo - inFrom) / 8);
  const PICTURES = ['𓂀', '𓃠', '𓆣', '𓅓', '𓋹', '𓇳'];
  add(
    slab(0x9a6c38, inFrom, inTo, 26, -0.12), wall(-1), wall(1),
    tiles(inFrom, inTo, 3, [2.85, 0.3, 2.9], [0xd8a860, 0xc4924c, 0xe8bc76], 0),
    scatter(shape.box(3.8, 1.7, 1.2), flat({ vertexColors: false }), rows * 8, (i) => ({ x: (i % 2 ? 1 : -1) * 11.4, y: 0.85 + ((i >> 1) % 4) * 3.2, z: -(inFrom + 2 + Math.floor(i / 8) * 8 + ((i >> 1) % 2) * 4), turn: [0, HALF, 0], color: pick([0xd8a45c, 0xc89450, 0xe2b26c]) }), { shadow: false }),
    // The roof has the shape of steps, one arch for each bar.
    ...[[9.4, 11], [6.6, 12.8], [3.4, 14.4]].flatMap(([x, y]) => [-1, 1].map((s) => slab(0xb07c40, inFrom, inTo, 4, y + 2, s * x))),
    slab(0x9a6c38, inFrom, inTo, 5, 17),
    scatter(g.column, flat(), Math.floor((inTo - inFrom) / 14) * 2, (i) => ({ x: i % 2 ? 7.6 : -7.6, z: -(inFrom + 5 + Math.floor(i / 2) * 14), s: [1, 1.35, 1] })),
    scatter(g.torch, flat(), Math.floor((inTo - inFrom) / 14) * 2, (i) => ({ x: i % 2 ? 6.5 : -6.5, y: 3.6, z: -(inFrom + 5 + Math.floor(i / 2) * 14) }), { shadow: false }),
    scatter(g.flame, dancing(0.5, { emissive: 0xff6a00, emissiveIntensity: 1 }), Math.floor((inTo - inFrom) / 14) * 2, (i) => ({ x: i % 2 ? 6.5 : -6.5, y: 3.7, z: -(inFrom + 5 + Math.floor(i / 2) * 14), color: 0xffb040 }), { shadow: false }),
    scatter(g.coins, flat({ roughness: 0.35, emissive: 0x6a4200, emissiveIntensity: 0.6 }), 44, () => ({ x: side(6.4, 9.8), z: along(inFrom, inTo), s: rnd(0.7, 1.5), turn: [0, rnd(0, 6), 0] })),
    scatter(g.pot, flat(), 20, () => ({ x: side(6.2, 9.6), z: along(inFrom, inTo), s: rnd(0.7, 1.2) })),
    ...PICTURES.map((text, k) => scatter(new THREE.PlaneGeometry(2.8, 2.8), sign(text, [0xf0cf96, 0xe8bc76][k % 2], { ink: ['#1f5fb8', '#b83020', '#0f8078'][k % 3], glow: 0.35 }), Math.floor(rows / 3), (i) => {
      const s = (i + k) % 2 ? 1 : -1; return { x: s * 10.7, y: 4.4, z: -(inFrom + 6 + (i * 6 + k) * 4), turn: [0, -s * HALF, 0] };
    }, { shadow: false })),
  );

  // The Nile: a stone road in the water, with columns and boats.
  add(
    liquid('water', nileFrom, nileTo), slab(0xf0cc88, nileFrom, nileTo, 46, 0, -47), slab(0xf0cc88, nileFrom, nileTo, 46, 0, 47),
    tiles(nileFrom, nileTo, 3, [2.85, 0.9, 2.9], [0xf2d59c, 0xe4bd7c, 0xfae4b4], 0),
    scatter(g.column, flat(), Math.floor((nileTo - nileFrom) / 16) * 2, (i) => ({ x: i % 2 ? 7.2 : -7.2, y: -0.8, z: -(nileFrom + 10 + Math.floor(i / 2) * 16), s: 0.95 })),
    scatter(g.boat, flat(), 16, (i) => ({ x: (i % 2 ? 1 : -1) * rnd(12, 20), y: -0.7, z: -(nileFrom + 8 + i * 15), turn: [0, rnd(-0.5, 0.5), 0], s: rnd(0.9, 1.2) })),
    scatter(g.reed, leaves, 190, () => ({ x: side(21, 25), y: -0.2, z: along(nileFrom, nileTo), s: rnd(0.8, 1.6) }), { shadow: false }),
    scatter(shape.tube(0.9, 0.9, 0.08, 9), flat({ vertexColors: false }), 110, () => ({ x: side(5.8, 18), y: -0.52, z: along(nileFrom, nileTo), s: rnd(0.5, 1.2), color: pick([0x3fae5a, 0x5cc060]) }), { shadow: false }),
    scatter(g.palm, leaves, 80, () => ({ x: side(26, 44), z: along(nileFrom, nileTo), s: rnd(1, 1.7), turn: [0, rnd(0, 6), 0] })),
    scatter(g.pyramid, flat(), 7, (i) => ({ x: (i % 2 ? 1 : -1) * rnd(50, 60), y: -0.5, z: -(nileFrom + 20 + i * 34), s: rnd(0.9, 1.4) }), { shadow: false }),
  );
  party({ floor: 0xffdf9a, ring: TEAL, guest: g.cat, colors: [0x6a5a86, 0xf0b45a, WHITE, 0xe07a4a, 0x8fa8c8] });
}

const caveRockShape = () => shape.rock(1).toNonIndexed();

/** The obstacles. `lane` stands in one lane. `jump` and `duck` go across the full track. */
export function createBlockers() {
  // A friendly mummy with loose bandages.
  const body = merge([
    part(shape.pill(0.72, 1), 0xf6eeda, { at: [0, 1.25, 0], size: [1, 1, 0.85] }), part(shape.ball(0.66, 2), 0xf6eeda, { at: [0, 2.6, 0], size: [1.05, 0.95, 0.95] }),
    ...[0.6, 1.05, 1.5, 1.95].map((y, i) => part(shape.tube(0.75, 0.75, 0.09, 12), 0xd8c8a0, { at: [0, y, 0], turn: [0.08, 0, i % 2 ? 0.16 : -0.16], size: [1, 1, 0.86] })),
    part(shape.box(1.02, 0.34, 0.2), 0x4a3a44, { at: [0, 2.68, 0.52] }), part(shape.tube(0.69, 0.66, 0.1, 12), 0xd8c8a0, { at: [0, 3, 0], turn: [0, 0, 0.14] }),
    ...[-1, 1].flatMap((s) => [
      part(shape.ball(0.17, 1), WHITE, { at: [s * 0.24, 2.69, 0.62] }), part(shape.ball(0.09, 1), 0x181818, { at: [s * 0.22, 2.68, 0.76] }), part(shape.ball(0.3, 1), 0xe4d6b4, { at: [s * 0.36, 0.2, 0.15], size: [1, 0.7, 1.3] }),
    ]),
    part(new THREE.TorusGeometry(0.2, 0.04, 6, 10, Math.PI), 0x8a4a4a, { at: [0, 2.4, 0.62], turn: [0, 0, Math.PI] }), part(shape.box(0.14, 0.9, 0.05), 0xe4d6b4, { at: [0.55, 1.1, 0.55], turn: [0, 0, 0.25] }),
  ]);
  const arm = merge([part(shape.pill(0.19, 0.8), 0xf6eeda, { at: [0, 0, 0.55], turn: [HALF, 0, 0] }), part(shape.ball(0.24, 1), 0xe4d6b4, { at: [0, 0, 1.15] })]);
  function mummy() {
    const g = new THREE.Group();
    const arms = [-0.72, 0.72].map((x) => { const m = mesh(arm); m.position.set(x, 1.95, 0); g.add(m); return m; });
    g.add(mesh(body));
    g.userData.dance = (beat, now) => { arms.forEach((m, i) => { m.rotation.x = -0.35 + Math.sin(now * 6 + i * Math.PI) * 0.4; }); g.rotation.z = Math.sin(now * 3) * 0.09; g.scale.y = 1 - beat * 0.09; };
    return g;
  }
  const shell = merge([
    part(shape.ball(1.1, 2), TEAL, { at: [0, 0.75, -0.2], size: [1, 0.75, 1.15] }), part(shape.box(0.07, 0.1, 2.1), GOLD, { at: [0, 1.55, -0.25] }), part(shape.ball(0.62, 1), BLUE, { at: [0, 0.7, 1.05], size: [1.15, 0.85, 0.7] }),
    ...[-1, 1].flatMap((s) => [
      part(shape.ball(0.24, 1), WHITE, { at: [s * 0.32, 1.15, 1.3] }), part(shape.ball(0.12, 1), 0x181818, { at: [s * 0.31, 1.17, 1.48] }), part(shape.cone(0.1, 0.7, 5), GOLD, { at: [s * 0.42, 1.65, 1.2], turn: [0.2, 0, -s * 0.4] }),
      ...[-0.8, 0, 0.7].map((z) => part(shape.box(0.6, 0.14, 0.16), 0x174a8a, { at: [s * 1.15, 0.3, z], turn: [0, 0, -s * 0.4] })),
    ]),
    part(shape.ball(0.42, 1), GOLD, { at: [0, 1.95, -0.1] }),
  ]);
  function scarab() {
    const g = new THREE.Group();
    g.add(mesh(shell));
    g.userData.dance = (beat, now) => { g.rotation.y = Math.sin(now * 5) * 0.12; g.scale.set(1 + beat * 0.08, 1.1 - beat * 0.12, 1); };
    return g;
  }
  const stones = merge([-4, -2.4, -0.8, 0.8, 2.4, 4].flatMap((x, i) => [
    part(shape.box(1.52, 0.95, 1.1), i % 2 ? 0xecc07a : 0xdca85c, { at: [x, 0.48, 0] }), part(shape.box(1.54, 0.16, 1.14), [BLUE, RED, TEAL][i % 3], { at: [x, 0.72, 0] }),
  ]));
  const gate = merge([
    ...[-1, 1].flatMap((s) => [part(shape.tube(0.5, 0.6, 3.4, 9), 0xf0cf96, { at: [s * 5.3, 1.7, 0] }), ...[[0.6, BLUE], [1.2, RED], [2.6, TEAL]].map(([y, c]) => part(shape.tube(0.62, 0.62, 0.24, 9), c, { at: [s * 5.3, y, 0] }))]),
    part(shape.box(12, 0.95, 1), 0xecc07a, { at: [0, 3.1, 0] }), part(shape.box(12.4, 0.3, 1.3), GOLD, { at: [0, 3.7, 0] }),
    part(shape.ball(0.62, 2), RED, { at: [0, 3.15, 0.3], size: [1, 1, 0.6] }), // a sun with wings
    ...[-1, 1].flatMap((s) => [0, 1, 2, 3].map((i) => part(shape.box(0.85, 0.52 - i * 0.07, 0.12), [BLUE, GOLD, TEAL, BLUE][i], { at: [s * (1.05 + i * 0.85), 3.12 + i * 0.03, 0.54] }))),
  ]);
  return {
    lane: (section) => (section === 'nile' ? scarab() : mummy()),
    jump() { const g = new THREE.Group(); g.add(mesh(stones)); g.userData.dance = (beat) => { g.scale.y = 1 + beat * 0.1; }; return g; },
    duck() { const g = new THREE.Group(); g.add(mesh(gate)); g.userData.dance = () => {}; return g; },
    gate: { post: STONE, bar: GOLD, extra: [BLUE, RED, TEAL] },
  };
}
