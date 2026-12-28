// Shopping Mall: a long hall with shops, a toy shop, and a big sale. The explorer rides in a shopping cart.
import * as THREE from 'three';
import { dancing, flat, glow, merge, mesh, part, scatter, shape } from '../kit.js';
import { HALF, sign } from './common.js';

const RED = 0xf0384f, GOLD = 0xffc93c, MINT = 0x35d0b8, BLUE = 0x3d8bff, PINK = 0xff6fae, VIOLET = 0x9b6bff, WHITE = 0xffffff;
const BRIGHT = [RED, GOLD, MINT, BLUE, PINK, VIOLET];

export const sky = {
  intro: { top: 0xbfe6ff, low: 0xfff4e2, fog: 0xfdeedd, near: 45, far: 120, hemi: [0xffffff, 0xd9b99a, 2.1], sun: [0xfff3dc, 1.9], lamp: 0, air: [0xffffff, 0.2, 50] },
  hall: { top: 0xbfe6ff, low: 0xfff4e2, fog: 0xfdeedd, near: 45, far: 120, hemi: [0xffffff, 0xd9b99a, 2.1], sun: [0xfff3dc, 1.9], lamp: 0, air: [0xffffff, 0.2, 50] },
  toys: { top: 0xffb8e0, low: 0xffe3f4, fog: 0xffd3ec, near: 40, far: 115, hemi: [0xfff0fb, 0xc490d8, 2.1], sun: [0xfff0f6, 1.8], lamp: 0, air: [0xff9ad5, 0.6, 110] },
  sale: { top: 0x1b1147, low: 0x5b2a92, fog: 0x4a2580, near: 32, far: 110, hemi: [0xd9c4ff, 0x5a2f8a, 1.8], sun: [0xffd9f2, 1.5], lamp: 14, air: [0xffe14d, 0.9, 130] },
  finale: { top: 0x3b3fa8, low: 0xffb0c8, fog: 0xffc0cc, near: 45, far: 130, hemi: [0xfff0f4, 0xb07ac0, 2], sun: [0xffe3c0, 2.1], lamp: 0, air: [0xffe27a, 0.7, 140] },
};

function shapes() {
  // A white part gets the color of the shop. The front of the shop looks to +z.
  const shop = merge([
    part(shape.box(11.6, 7, 1), 0xf7ead9, { at: [0, 3.5, -1.2] }),
    part(shape.box(0.9, 6, 0.8), WHITE, { at: [-5.3, 3, -0.4] }), part(shape.box(0.9, 6, 0.8), WHITE, { at: [5.3, 3, -0.4] }),
    part(shape.box(11.6, 1.8, 0.7), WHITE, { at: [0, 6, -0.4] }),
    ...[-4, -2, 0, 2, 4].map((x) => part(shape.box(1, 0.16, 1.9), WHITE, { at: [x, 4.75, 0.6], turn: [0.38, 0, 0] })),
    ...[-3, -1, 1, 3].map((x) => part(shape.box(1, 0.16, 1.9), 0xfffaf2, { at: [x, 4.75, 0.6], turn: [0.38, 0, 0] })),
    part(shape.box(11.6, 0.5, 2.4), 0xfff6ea, { at: [0, 7.2, 0.2] }),
    part(shape.box(11.6, 0.12, 0.12), WHITE, { at: [0, 8.6, 1.3] }),
    ...[-5, -3, -1, 1, 3, 5].map((x) => part(shape.box(0.09, 1.2, 0.09), 0xe8d8c8, { at: [x, 8, 1.3] })),
    part(shape.box(11.6, 6, 0.6), 0xf3e2ee, { at: [0, 10.4, -1.4] }),
  ]);
  const windows = merge([
    part(shape.box(4.2, 3.6, 0.2), 0xfff0b8, { at: [-2.4, 2.4, -0.6] }), part(shape.box(3.6, 3.9, 0.2), 0xffe49a, { at: [2.7, 2.1, -0.6] }),
    ...[-3.6, 0, 3.6].map((x) => part(shape.box(2.6, 2.8, 0.2), 0xffeebc, { at: [x, 10.4, -1.05] })),
  ]);
  const goods = merge([
    ...[-3.8, -2.4, -1].map((x, i) => part([shape.box(0.8, 0.9, 0.5), shape.ball(0.5, 1), shape.cone(0.5, 1.1, 8)][i], WHITE, { at: [x, 1.15, -0.3] })),
    part(shape.box(4, 0.3, 0.8), 0xc58d57, { at: [-2.4, 0.5, -0.3] }),
  ]);
  const plant = merge([
    part(shape.tube(0.6, 0.45, 0.9, 10), GOLD, { at: [0, 0.45, 0] }), part(shape.tube(0.08, 0.1, 1.4, 6), 0x7a4e2b, { at: [0, 1.4, 0] }),
    part(shape.ball(0.85), 0x3fae5a, { at: [0, 2.5, 0] }), part(shape.ball(0.55), 0x5cc96a, { at: [0.4, 3.1, 0.1] }), part(shape.ball(0.5), 0x2f9448, { at: [-0.45, 2.9, 0.2] }),
  ]);
  const bench = merge([part(shape.box(2.4, 0.16, 0.7), 0xc58d57, { at: [0, 0.65, 0] }), part(shape.box(2.4, 0.6, 0.12), 0xb97f4a, { at: [0, 1.15, -0.32] }), ...[-0.9, 0.9].map((x) => part(shape.box(0.14, 0.6, 0.6), 0x4a5262, { at: [x, 0.3, 0] }))]);
  const bunch = merge([
    ...[[0, 4.6, 0], [-0.7, 4, 0.1], [0.7, 4.1, -0.1], [0.1, 3.7, 0.5]].map(([x, y, z], i) => part(shape.ball(0.55, 2), i ? WHITE : 0xfff2a8, { at: [x, y, z], size: [1, 1.15, 1] })),
    part(shape.box(0.05, 3.4, 0.05), 0xe8d8c8, { at: [0, 1.8, 0] }), part(shape.box(0.6, 0.3, 0.6), WHITE, { at: [0, 0.15, 0] }),
  ]);
  const block = merge([part(shape.box(2, 2, 2), WHITE, { at: [0, 1, 0] }), ...[[0, 1, 1.02], [1.02, 1, 0], [-1.02, 1, 0]].map(([x, y, z]) => part(shape.box(x ? 0.05 : 1.3, 1.3, z ? 0.05 : 1.3), 0xfff6dc, { at: [x, y, z] }))]);
  const roof = merge([part(shape.box(27, 0.5, 0.7), 0xfff6ea, { at: [0, 14.2, 0] }), ...[-7, 0, 7].map((x) => part(shape.box(0.5, 0.5, 12), 0xf0dcc8, { at: [x, 14.4, 0] }))]);
  const lamp = merge([part(shape.tube(0.03, 0.03, 4, 5), WHITE, { at: [0, 2.4, 0] }), part(shape.ball(0.6, 2), WHITE)]);
  const bear = merge([
    part(shape.ball(1.5, 2), 0xa8713f, { at: [0, 1.5, 0] }), part(shape.ball(1, 2), 0xe2bd92, { at: [0, 1.4, 0.75], size: [1, 1, 0.8] }), part(shape.ball(1.15, 2), 0xa8713f, { at: [0, 3.6, 0.1] }),
    ...[-1, 1].flatMap((s) => [
      part(shape.ball(0.45, 1), 0xa8713f, { at: [s * 0.85, 4.5, 0] }), part(shape.ball(0.62, 1), 0x95612f, { at: [s * 1.1, 0.5, 1], size: [1, 1, 1.3] }),
      part(shape.ball(0.5, 1), 0x95612f, { at: [s * 1.45, 2.1, 0.5], size: [0.8, 1.5, 0.9] }), part(shape.ball(0.14, 1), 0x181818, { at: [s * 0.4, 3.8, 1.14] }),
    ]),
    part(shape.ball(0.45, 1), 0xe2bd92, { at: [0, 3.35, 1], size: [1.2, 0.8, 0.8] }), part(shape.ball(0.15, 1), 0x181818, { at: [0, 3.5, 1.35] }),
    ...[-1, 1].map((s) => part(shape.cone(0.4, 0.8, 4), RED, { at: [s * 0.42, 2.62, 1.05], turn: [0, 0, s * HALF] })),
  ]);
  return { shop, windows, goods, plant, bench, bunch, block, roof, lamp, bear };
}

export function build({ add, slab, tiles, side, along, rnd, range, stage, end, party }) {
  const g = shapes();
  const from = -60;
  const pick = (list) => list[Math.floor(rnd(0, list.length))];
  const [toysFrom, toysTo] = range.toys, [saleFrom, saleTo] = range.sale;
  const shiny = 0.28;

  add(slab(0xf6e4cf, from, end, 60, -0.1, 0, 0.4));
  for (const [a, b, colors] of [
    [from, toysFrom, [0xffffff, 0xf4c9a8, 0xfff2e2]], [toysFrom, saleFrom, [0xffd9ec, 0xc9f2ec, 0xfff0b8]],
    [saleFrom, saleTo, [0x7a4fd0, 0x5f3bb0, 0x9268e0]], [saleTo, end, [0xffffff, 0xffc9d8, 0xfff2e2]],
  ]) add(tiles(a, b, 3, [2.9, 0.3, 2.9], colors, 0, shiny));

  // Two rows of shops with signs.
  const STEP = 12;
  const shops = Math.floor((end - from) / STEP) * 2;
  const place = (i, x = 13, y = 0) => { const s = i % 2 ? 1 : -1; return { x: s * x, y, z: -(from + (Math.floor(i / 2) + 0.5) * STEP), turn: [0, -s * HALF, 0] }; };
  add(
    scatter(g.shop, flat({ roughness: 0.6 }), shops, (i) => ({ ...place(i), color: BRIGHT[(i * 7 + (i >> 2)) % 6] })),
    scatter(g.windows, flat({ emissive: 0xffd98a, emissiveIntensity: 0.55 }), shops, (i) => place(i), { shadow: false }),
    scatter(g.goods, flat(), shops, (i) => ({ ...place(i), color: BRIGHT[(i * 5 + 2) % 6] }), { shadow: false }),
    scatter(g.roof, flat(), Math.floor((end - from) / 12), (i) => ({ z: -(from + i * 12) }), { shadow: false }),
  );
  const LOGOS = [['🍕', 0xffe9c4], ['👟', 0xbfe4ff], ['🧸', 0xffd3e6], ['🍦', 0xc9f2ec], ['📚', 0xfff0b8], ['👗', 0xe2d3ff], ['🎮', 0xbfe4ff], ['🍩', 0xffd3e6]];
  const board = new THREE.PlaneGeometry(2.3, 2.3);
  LOGOS.forEach(([icon, color], k) => add(scatter(board, sign(icon, color), Math.floor(shops / 8), (i) => { const p = place(i * 8 + k, 12.2, 6.1); return p; }, { shadow: false })));

  const free = (min, max, a = from, b = end) => { const z = along(a, b); return { x: side(Math.abs(z + stage) < 13 ? 10.8 : min, max), z }; };
  add(
    scatter(g.plant, dancing(0.06), 90, () => ({ ...free(7.5, 10.8), s: rnd(0.9, 1.3) })),
    scatter(g.bench, flat(), 40, () => { const p = free(9.4, 10.6); return { ...p, turn: [0, -Math.sign(p.x) * HALF, 0] }; }),
    scatter(g.bunch, dancing(0.08, { roughness: 0.4 }), 60, () => ({ ...free(7, 10.5), color: pick(BRIGHT), s: rnd(0.9, 1.4) })),
    scatter(g.block, dancing(0.1), 70, () => ({ ...free(6.5, 10, toysFrom, toysTo), color: pick(BRIGHT), s: rnd(0.5, 1), turn: [0, rnd(0, 1.5), 0] })),
    scatter(g.bear, dancing(0.1), 16, (i) => { const s = i % 2 ? 1 : -1; return { x: s * 8.4, z: -(toysFrom + 10 + i * 14), s: 1.1, turn: [0, -s * 0.8, 0] }; }),
    ...[GOLD, PINK, MINT].map((c, k) => scatter(g.lamp, glow(c, 1.4), 40, (i) => ({ x: (i % 2 ? 1 : -1) * (4 + k * 2), y: 8.5 + k * 0.7, z: -(saleFrom + (i + k / 3) * 6) }), { shadow: false })),
    scatter(new THREE.PlaneGeometry(6, 2), sign('SALE!', RED, { width: 384, height: 128 }), 12, (i) => ({ y: 10.4, z: -(saleFrom + 14 + i * 20) }), { shadow: false }),
  );
  party({ floor: 0xfff0b8, ring: PINK, colors: BRIGHT });
}

/** The obstacles. `lane` stands in one lane. `jump` and `duck` go across the full track. */
export function createBlockers() {
  const box = (y, w, h, color, ribbon) => [
    part(shape.box(w, h, w), color, { at: [0, y + h / 2, 0] }), part(shape.box(w + 0.04, h + 0.02, 0.24), ribbon, { at: [0, y + h / 2, 0] }), part(shape.box(0.24, h + 0.02, w + 0.04), ribbon, { at: [0, y + h / 2, 0] }),
  ];
  const bow = (y, color) => [-1, 1].map((s) => part(shape.ball(0.26, 1), color, { at: [s * 0.24, y, 0], size: [1.2, 0.8, 0.6], turn: [0, 0, s * 0.5] }));
  const gifts = [[RED, GOLD], [BLUE, WHITE], [VIOLET, MINT], [MINT, PINK]].map(([a, b], i) => [
    merge(box(0, 1.9, 1.1, a, b)), merge(box(0, 1.5, 0.9, [GOLD, PINK, RED, BLUE][i], WHITE)), merge([...box(0, 1.1, 0.7, b === WHITE ? VIOLET : b, a), ...bow(0.82, a)]),
  ]);
  let next = 0;
  function tower() {
    const g = new THREE.Group();
    const boxes = gifts[next++ % gifts.length].map((geometry, i) => { const m = mesh(geometry); m.position.y = [0, 1.1, 2][i]; m.rotation.y = [0.1, -0.25, 0.3][i]; g.add(m); return m; });
    g.userData.dance = (beat, now) => boxes.forEach((m, i) => { m.position.x = Math.sin(now * 3 + i) * 0.07 * i; m.position.y = [0, 1.1, 2][i] + beat * 0.12 * i; });
    return g;
  }
  const bags = [PINK, MINT, GOLD, BLUE].map((c) => merge([
    part(shape.box(1.8, 2, 1), c, { at: [0, 1, 0] }), part(shape.box(1.82, 0.3, 1.02), WHITE, { at: [0, 1.75, 0] }),
    ...[-0.5, 0.5].map((z) => part(new THREE.TorusGeometry(0.4, 0.06, 6, 12, Math.PI), WHITE, { at: [0, 2, z * 0.8] })),
    ...[-1, 1].flatMap((s) => [part(shape.ball(0.24, 1), WHITE, { at: [s * 0.4, 1.2, 0.5], size: [1, 1.1, 0.5] }), part(shape.ball(0.12, 1), 0x181818, { at: [s * 0.38, 1.18, 0.63], size: [1, 1.1, 0.5] })]),
    part(new THREE.TorusGeometry(0.3, 0.06, 6, 12, Math.PI), 0x3a1a2a, { at: [0, 0.75, 0.52], turn: [0, 0, Math.PI] }),
  ]));
  function bag() {
    const g = new THREE.Group();
    g.add(mesh(bags[next++ % bags.length]));
    g.userData.dance = (beat, now) => { g.scale.set(1 + beat * 0.08, 1.15 - beat * 0.16, 1); g.rotation.z = Math.sin(now * 5) * 0.05; };
    return g;
  }
  const row = merge([-4, -2.4, -0.8, 0.8, 2.4, 4].flatMap((x, i) => [
    part(shape.box(1.5, 0.95 + (i % 2) * 0.12, 1.1), i % 2 ? 0xd9a066 : 0xc98f55, { at: [x, 0.5, 0], turn: [0, (i % 3 - 1) * 0.08, 0] }), part(shape.box(0.3, 1 + (i % 2) * 0.12, 1.14), 0xfff0c8, { at: [x, 0.5, 0], turn: [0, (i % 3 - 1) * 0.08, 0] }),
  ]));
  const posts = merge([
    ...[-1, 1].flatMap((s) => [part(shape.tube(0.16, 0.16, 4, 8), GOLD, { at: [s * 5.3, 2, 0] }), part(shape.tube(0.6, 0.7, 0.3, 10), RED, { at: [s * 5.3, 0.15, 0] }),
      ...[[0, 4.6, PINK], [-0.5, 4.2, MINT], [0.5, 4.2, BLUE]].map(([x, y, c]) => part(shape.ball(0.45, 2), c, { at: [s * 5.3 + x, y, 0], size: [1, 1.15, 1] }))]),
    part(shape.box(10.4, 1.5, 0.16), RED, { at: [0, 2.95, 0] }), part(shape.box(10.6, 0.14, 0.24), GOLD, { at: [0, 2.2, 0] }), part(shape.box(10.6, 0.14, 0.24), GOLD, { at: [0, 3.7, 0] }),
  ]);
  return {
    lane: (section) => (section === 'hall' ? tower() : bag()),
    jump() { const g = new THREE.Group(); g.add(mesh(row)); g.userData.dance = (beat) => { g.scale.y = 1 + beat * 0.12; }; return g; },
    duck() {
      const g = new THREE.Group();
      const text = new THREE.Mesh(new THREE.PlaneGeometry(9.6, 1.3), sign('★ SALE ★', RED, { width: 1024, height: 140, ink: '#ffe14d' }));
      text.position.set(0, 2.95, 0.1);
      g.add(mesh(posts), text);
      g.userData.dance = () => {};
      return g;
    },
    gate: { post: GOLD, bar: RED, extra: [PINK, MINT, BLUE] },
  };
}
