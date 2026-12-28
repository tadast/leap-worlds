// Fruit Garden: fruit trees, a field with balloons, and a farm. The explorer rides a scooter.
import * as THREE from 'three';
import { dancing, flat, merge, mesh, part, scatter, shape } from '../kit.js';
import { HALF } from './common.js';

const WHITE = 0xffffff, LEAF = 0x46b957, WOOD = 0x8a5a33, PINK = 0xff7ab0, GOLD = 0xffc93c;
const FRUITS = [0xe8303a, 0xff8c1a, 0xffd93b, 0x8a3ffc];

export const sky = {
  intro: { top: 0x3fa9f0, low: 0xe2f9ff, fog: 0xd2f2ea, near: 45, far: 125, hemi: [0xf4fdff, 0x7ac060, 2], sun: [0xfff3cc, 2.6], lamp: 0, air: [0xfff6b0, 0.3, 90] },
  orchard: { top: 0x3fa9f0, low: 0xe2f9ff, fog: 0xd2f2ea, near: 45, far: 125, hemi: [0xf4fdff, 0x7ac060, 2], sun: [0xfff3cc, 2.6], lamp: 0, air: [0xfff6b0, 0.3, 90] },
  balloons: { top: 0x5a8ff5, low: 0xffe0f0, fog: 0xf2dcf0, near: 48, far: 130, hemi: [0xfdf6ff, 0x8ac070, 2], sun: [0xfff0dc, 2.4], lamp: 0, air: [0xffffff, 0.6, 100] },
  farm: { top: 0x5b6fd8, low: 0xffcf86, fog: 0xffdca6, near: 45, far: 125, hemi: [0xfff2dc, 0x9ab050, 1.9], sun: [0xffd79a, 2.7], lamp: 0, air: [0xffe27a, 0.6, 120] },
  finale: { top: 0x3b3fa8, low: 0xffb07a, fog: 0xffc09a, near: 50, far: 140, hemi: [0xfff0e0, 0x7a9a4a, 1.9], sun: [0xffd09a, 2.7], lamp: 0, air: [0xffe27a, 0.8, 150] },
};

function shapes() {
  const crown = [[0, 4, 0, 1.7], [1.2, 3.5, 0.4, 1.2], [-1.2, 3.6, -0.2, 1.2], [0.2, 4.9, 0, 1.2]];
  const tree = merge([part(shape.tube(0.3, 0.46, 3, 7), WOOD, { at: [0, 1.5, 0] }), ...crown.map(([x, y, z, r], i) => part(shape.ball(r), [0x3fae4a, 0x55c25a, 0x379a42, 0x6ad06a][i], { at: [x, y, z], size: [1, 0.85, 1] }))]);
  const onTree = merge(Array.from({ length: 16 }, (_, i) => { const a = i * 2.4, up = -0.5 + (i % 5) * 0.32; return part(shape.ball(0.24, 1), WHITE, { at: [Math.cos(a) * 1.95 * Math.sqrt(1.1 - up * up * 0.5), 4 + up * 1.3, Math.sin(a) * 1.75 * Math.sqrt(1.1 - up * up * 0.5)] }); }));
  const flower = merge([
    part(shape.tube(0.04, 0.05, 0.8, 5), 0x3c9a45, { at: [0, 0.4, 0] }), ...[0, 1, 2, 3, 4].map((i) => part(shape.ball(0.2, 0), WHITE, { at: [Math.sin(i * 1.257) * 0.22, 0.85, Math.cos(i * 1.257) * 0.22], size: [1, 0.6, 1] })), part(shape.ball(0.14, 0), 0xffd43b, { at: [0, 0.92, 0] }),
  ]);
  const sunflower = merge([
    part(shape.tube(0.07, 0.09, 2.6, 6), 0x4aa03c, { at: [0, 1.3, 0] }), part(shape.ball(0.34, 1), 0x6b4423, { at: [0, 2.7, 0.12], size: [1, 1, 0.4] }),
    ...Array.from({ length: 10 }, (_, i) => part(shape.ball(0.24, 0), GOLD, { at: [Math.cos(i * 0.628) * 0.5, 2.7 + Math.sin(i * 0.628) * 0.5, 0.05], size: [1, 1, 0.4] })), part(shape.ball(0.3, 0), LEAF, { at: [0.35, 1.3, 0], size: [1.4, 0.4, 0.7], turn: [0, 0, 0.5] }),
  ]);
  const fence = merge([...[-1.1, 0, 1.1].flatMap((z) => [part(shape.box(0.12, 1.1, 0.3), WHITE, { at: [0, 0.55, z] }), part(shape.cone(0.21, 0.24, 4), WHITE, { at: [0, 1.2, z], turn: [0, HALF / 2, 0], size: [0.5, 1, 1] })]), ...[0.4, 0.85].map((y) => part(shape.box(0.07, 0.14, 3), 0xf4f0e6, { at: [0, y, 0] }))]);
  const barn = merge([
    part(shape.box(7, 4.4, 6), 0xd0392f, { at: [0, 2.2, 0] }), part(shape.cone(5.4, 2.6, 4), 0xd0392f, { at: [0, 5.2, 0], turn: [0, HALF / 2, 0], size: [0.93, 1, 0.8] }),
    ...[-1, 1].map((s) => part(shape.box(4.9, 0.35, 7), 0x7a4038, { at: [s * 1.95, 5.6, 0], turn: [0, 0, -s * 0.6] })),
    part(shape.box(2.4, 2.8, 0.15), WHITE, { at: [0, 1.4, 3.03] }), part(shape.box(2, 2.4, 0.2), 0xb02c24, { at: [0, 1.3, 3.05] }), ...[-0.85, 0.85].map((a) => part(shape.box(0.2, 3, 0.1), WHITE, { at: [0, 1.3, 3.18], turn: [0, 0, a * 0.8] })), part(shape.box(1, 1, 0.15), WHITE, { at: [0, 4.1, 3.03] }),
  ]);
  const hay = merge([part(shape.tube(0.95, 0.95, 1.7, 14), 0xf0c85a, { at: [0, 0.95, 0], turn: [0, 0, HALF] }), part(shape.tube(0.55, 0.55, 1.74, 12), 0xdcae40, { at: [0, 0.95, 0], turn: [0, 0, HALF] })]);
  const sheep = merge([
    ...[[0, 1.1, 0, 0.75], [0, 1.25, 0.5, 0.55], [0, 1.2, -0.55, 0.55], [0.35, 1.35, 0, 0.5], [-0.35, 1.35, 0, 0.5]].map(([x, y, z, r]) => part(shape.ball(r, 1), 0xfffaf2, { at: [x, y, z] })),
    part(shape.ball(0.36, 1), 0x4a3f4a, { at: [0, 1.45, 1.05], size: [0.85, 1.05, 1] }), part(shape.ball(0.3, 1), 0xfffaf2, { at: [0, 1.8, 0.95] }),
    ...[-1, 1].flatMap((s) => [part(shape.ball(0.09, 1), WHITE, { at: [s * 0.15, 1.55, 1.36] }), part(shape.ball(0.16, 0), 0x4a3f4a, { at: [s * 0.4, 1.55, 1], size: [1.4, 0.6, 0.6] }), ...[-0.4, 0.4].map((z) => part(shape.box(0.16, 0.7, 0.16), 0x4a3f4a, { at: [s * 0.32, 0.35, z] }))]),
  ]);
  // A white part gets the color of the balloon.
  const airship = merge([
    part(shape.ball(3, 2), WHITE, { at: [0, 5, 0], size: [1, 1.12, 1] }), part(shape.tube(2.2, 0.8, 1.9, 14), 0xfff2d0, { at: [0, 2, 0] }), part(shape.tube(3.03, 3.03, 0.8, 20), 0xfff2d0, { at: [0, 5, 0] }),
    part(shape.box(1.3, 1, 1.3), 0xb97f4a, { at: [0, -0.6, 0] }), ...[-1, 1].flatMap((a) => [-1, 1].map((b) => part(shape.box(0.06, 1.5, 0.06), WOOD, { at: [a * 0.55, 0.5, b * 0.55] }))),
  ]);
  return { tree, onTree, flower, sunflower, fence, barn, hay, sheep, airship };
}

export function build({ add, slab, tiles, side, along, rnd, range, stage, end, party }) {
  const g = shapes();
  const plants = dancing(0.07);
  const from = -60;
  const pick = (list) => list[Math.floor(rnd(0, list.length))];
  const [skyFrom, skyTo] = range.balloons, [farmFrom, farmTo] = range.farm;
  const near = (a, b, min, max) => { const z = along(a, b); const m = Math.abs(z + stage) < 14 ? 13 : min; return { x: side(m, Math.max(max, m + 8)), z, turn: [0, rnd(0, 6.3), 0] }; };

  add(
    slab(0x7ccf5a, from, end, 150, -0.12),
    tiles(from, skyFrom, 3, [2.85, 0.3, 2.9], [0xe8c48e, 0xdcb478, 0xf2d4a2], 0),
    tiles(skyFrom, farmFrom, 3, [2.85, 0.3, 2.9], [0xffc4dc, 0xbfe4ff, 0xfff0b0], 0),
    tiles(farmFrom, end, 3, [2.85, 0.3, 2.9], [0xe2b878, 0xd4a564, 0xecc890], 0),
    // Low hills make the garden look less flat.
    scatter(shape.ball(1, 2), flat({ vertexColors: false }), 70, () => ({ x: side(34, 60), y: -2, z: along(from, end), s: [rnd(10, 20), rnd(4, 11), rnd(10, 20)], color: pick([0x6cc250, 0x85d466, 0x5cb548]) }), { shadow: false }),
    scatter(g.flower, plants, 520, () => ({ ...near(from, end, 6.4, 20), s: rnd(0.8, 1.5), color: pick([0xff6b9d, 0xffd43b, WHITE, 0xff8a3d, 0xb58cff]) }), { shadow: false }),
  );
  const fences = Math.floor((end - from) / 3) * 2;
  add(scatter(g.fence, flat(), fences, (i) => { const z = from + Math.floor(i / 2) * 3 + 1.5; const s = i % 2 ? 1 : -1; return { x: s * (Math.abs(z - stage) < 12 ? 12 : 5.4), z: -z }; }, { shadow: false }));

  // Rows of fruit trees. The fruit has the same place as the tree.
  const orchard = (a, b, count, min, max) => {
    const trees = Array.from({ length: count }, () => ({ ...near(a, b, min, max), s: rnd(1, 1.5) }));
    add(scatter(g.tree, plants, count, (i) => trees[i]), scatter(g.onTree, dancing(0.07, { roughness: 0.5 }), count, (i) => ({ ...trees[i], color: FRUITS[i % 4] }), { shadow: false }));
  };
  orchard(from, skyFrom, 120, 8.5, 32);
  orchard(skyFrom, skyTo, 22, 20, 40);
  orchard(farmFrom, end, 60, 14, 40);

  add(
    scatter(g.airship, flat({ roughness: 0.5 }), 24, (i) => ({ x: (i % 2 ? 1 : -1) * rnd(13, 32), y: rnd(5, 16), z: -(skyFrom + 6 + i * 9), s: rnd(0.8, 1.4), color: pick([0xf03038, 0x2478ff, 0xffd21f, 0x22b14c, 0x9038f0, 0xff7ab0]) }), { shadow: false }),
    scatter(g.sunflower, plants, 170, () => ({ ...near(farmFrom, end, 6.6, 16), turn: [0, rnd(-0.6, 0.6), 0], s: rnd(0.8, 1.3) })),
    scatter(g.hay, flat(), 34, () => ({ ...near(farmFrom, farmTo, 8, 20), s: rnd(0.9, 1.3) })),
    scatter(g.sheep, dancing(0.12), 44, () => ({ ...near(farmFrom, end, 7.5, 18), s: rnd(0.8, 1.1) })),
    scatter(g.barn, flat(), 7, (i) => { const s = i % 2 ? 1 : -1; return { x: s * 21, z: -(farmFrom + 12 + i * 26), s: 1.2, turn: [0, -s * 1.1, 0] }; }),
  );
  // Rainbows above the field with the balloons.
  [0xff5a5f, 0xff9f40, 0xffe14d, 0x5fd068, 0x4aa8ff, 0xa06bff].forEach((c, k) => add(scatter(new THREE.TorusGeometry(20 - k * 0.75, 0.4, 6, 40, Math.PI), new THREE.MeshStandardMaterial({ emissive: c, emissiveIntensity: 0.45, roughness: 1 }), 3, (i) => ({ y: -3, z: -(skyFrom + 25 + i * 65), color: c }), { shadow: false })));
  party({ floor: 0xffe08a, ring: PINK, colors: [0xff8a3d, 0x8f6bff, 0x3ec6e0, 0xff6b9d, 0x9bdc4f, 0xffc93c] });
}

/** The obstacles. `jump` and `duck` go across the full track. This world has no lane obstacles. */
export function createBlockers() {
  const hay = merge([-4, -2.4, -0.8, 0.8, 2.4, 4].flatMap((x, i) => [
    part(shape.box(1.55, 0.95, 1.1), i % 2 ? 0xf0c85a : 0xe6ba48, { at: [x, 0.48, 0], turn: [0, (i % 3 - 1) * 0.06, 0] }), ...[-0.4, 0.4].map((d) => part(shape.box(0.09, 0.98, 1.14), 0xc0563a, { at: [x + d, 0.48, 0], turn: [0, (i % 3 - 1) * 0.06, 0] })),
  ]));
  const garland = merge([
    ...[-1, 1].flatMap((s) => [part(shape.tube(0.28, 0.4, 3.6, 7), WOOD, { at: [s * 5.2, 1.8, 0] }), part(shape.ball(1.1), LEAF, { at: [s * 5.2, 3.9, 0], size: [1.1, 0.8, 1] })]),
    part(shape.tube(0.24, 0.24, 10.4, 7), WOOD, { at: [0, 3.2, 0], turn: [0, 0, HALF] }),
    ...Array.from({ length: 14 }, (_, i) => part(shape.ball(0.5), i % 2 ? 0x55c25a : 0x3fae4a, { at: [-4.6 + i * 0.7, 3.1 + (i % 3) * 0.12, (i % 2) * 0.3 - 0.1], size: [1, 0.75, 1] })),
    ...Array.from({ length: 11 }, (_, i) => part(shape.ball(0.22, 1), [PINK, WHITE, GOLD][i % 3], { at: [-4.4 + i * 0.88, 2.82 + (i % 2) * 0.35, 0.5] })),
  ]);
  const simple = (geometry, dance) => () => { const g = new THREE.Group(); g.add(mesh(geometry)); g.userData.dance = (beat) => dance(g, beat); return g; };
  const jump = simple(hay, (g, beat) => { g.scale.y = 1 + beat * 0.12; });
  return { lane: jump, jump, duck: simple(garland, () => {}), gate: { post: WOOD, bar: WOOD, extra: [LEAF, 0x6ad06a, PINK] } };
}
