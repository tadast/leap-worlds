// Halloween: a village for trick or treat, a ghost train in the night, and a haunted house.
// Everything here is friendly: the ghosts smile, and they appear slowly and far in front of the explorer.
import * as THREE from 'three';
import { dancing, flat, flying, glow, merge, mesh, part, peeking, scatter, shape } from '../kit.js';
import { critter, HALF, sign } from './common.js';

const WHITE = 0xffffff, ORANGE = 0xff8a1f, DEEP = 0xf07010, PURPLE = 0x7a3fd6, VIOLET = 0x9b6bff, MINT = 0x6dffb0, PINK = 0xff7ac0, NIGHT = 0x2a1c3c, WOOD = 0x5a3a4a, GOLD = 0xffc93c, STONE = 0x9a94c0;
const GHOSTS = [WHITE, 0xd8ffe8, 0xe6d8ff, 0xffdcee, 0xd4f0ff];

const EVENING = { top: 0x4a3aa8, low: 0xffc08c, fog: 0xd08c96, near: 42, far: 125, hemi: [0xffe6e0, 0x6a4a90, 1.9], sun: [0xffc49a, 2], lamp: 8, air: [0xffc45a, 0.5, 110] };
export const sky = {
  intro: EVENING,
  village: EVENING,
  train: { top: 0x0e0b3a, low: 0x4b3aa6, fog: 0x3a2d86, near: 36, far: 120, hemi: [0xc4b8ff, 0x4a4090, 2], sun: [0xc8ccff, 1.7], lamp: 12, air: [0x8dff9a, 0.5, 150] },
  house: { top: 0x1c0f2e, low: 0x5a3480, fog: 0x4a2a6c, near: 26, far: 95, hemi: [0xe4c8ff, 0x6a3a70, 1.8], sun: [0xffd8b0, 1.1], lamp: 24, air: [0xd8b0ff, 0.4, 110] },
  finale: { top: 0x3c2e98, low: 0xffb888, fog: 0xcc8492, near: 48, far: 140, hemi: [0xffeae0, 0x7a5aa0, 1.9], sun: [0xffcfa0, 2.2], lamp: 6, air: [0xffd25a, 0.8, 150] },
};

/** A ghost with a round head and waves at the bottom. A white part gets the color of the ghost. It looks to +z. */
const ghostShape = ({ hat = false, waves = true } = {}) => merge([
  part(shape.ball(0.72, 2), WHITE, { at: [0, 1.75, 0] }), part(shape.tube(0.71, 0.86, 1.2, 14), WHITE, { at: [0, 1.15, 0] }),
  ...(waves ? Array.from({ length: 7 }, (_, i) => part(shape.ball(0.36, 1), WHITE, { at: [Math.sin(i * 0.898) * 0.55, 0.5 - (i % 2) * 0.12, Math.cos(i * 0.898) * 0.55] })) : []),
  ...[-1, 1].flatMap((s) => [
    part(shape.ball(0.14, 1), NIGHT, { at: [s * 0.25, 1.82, 0.64], size: [1, 1.45, 0.6] }), part(shape.ball(0.05, 0), WHITE, { at: [s * 0.25 + 0.04, 1.91, 0.73] }),
    part(shape.ball(0.12, 0), 0xff9ac0, { at: [s * 0.45, 1.58, 0.54], size: [1.2, 0.7, 0.5] }), part(new THREE.CapsuleGeometry(0.17, 0.42, 2, 7), WHITE, { at: [s * 0.95, 1.5, 0.15], turn: [0, 0, -s * 0.9] }),
  ]),
  part(shape.ball(0.12, 1), NIGHT, { at: [0, 1.48, 0.7], size: [1.1, 0.9, 0.5] }), part(shape.ball(0.07, 0), 0xff7a9a, { at: [0, 1.45, 0.755], size: [1.1, 0.7, 0.4] }),
  ...(hat ? [part(shape.tube(0.86, 0.9, 0.1, 14), PURPLE, { at: [0, 2.24, 0] }), part(shape.tube(0.5, 0.55, 0.2, 12), ORANGE, { at: [0, 2.38, 0] }), part(shape.cone(0.5, 1.1, 12), PURPLE, { at: [0.05, 3, 0], turn: [0, 0, -0.1] })] : []),
]);

/** A round bat with large eyes. The material `flying` moves its wings. */
function batShape() {
  const outline = new THREE.Shape();
  outline.moveTo(0.28, 0.18);
  outline.quadraticCurveTo(0.8, 0.72, 1.55, 0.42);
  outline.quadraticCurveTo(1.45, 0.1, 1.22, -0.22);
  outline.quadraticCurveTo(1.08, 0.02, 0.88, -0.28);
  outline.quadraticCurveTo(0.72, -0.02, 0.5, -0.3);
  outline.lineTo(0.28, -0.12);
  const wing = () => new THREE.ExtrudeGeometry(outline, { depth: 0.05, bevelEnabled: false, curveSegments: 3 });
  const FUR = 0x7a55c8, SKIN = 0xa98aee;
  return merge([
    part(shape.ball(0.46, 1), FUR, { size: [1, 0.98, 0.9] }), part(shape.ball(0.3, 1), 0xc9b4ff, { at: [0, -0.16, 0.2], size: [1, 0.85, 0.8] }),
    part(wing(), SKIN), part(wing().rotateY(Math.PI), SKIN, { at: [0, 0, 0.05] }),
    ...[-1, 1].flatMap((s) => [
      part(shape.cone(0.17, 0.42, 5), FUR, { at: [s * 0.25, 0.5, 0], turn: [0, 0, -s * 0.25], size: [1, 1, 0.6] }), part(shape.cone(0.09, 0.26, 5), 0xff9ac8, { at: [s * 0.25, 0.47, 0.07], turn: [0, 0, -s * 0.25], size: [1, 1, 0.5] }),
      part(shape.ball(0.16, 1), WHITE, { at: [s * 0.17, 0.1, 0.35], size: [1, 1.1, 0.6] }), part(shape.ball(0.095, 1), NIGHT, { at: [s * 0.15, 0.09, 0.44], size: [1, 1.15, 0.5] }), part(shape.ball(0.035, 0), WHITE, { at: [s * 0.15 + 0.03, 0.14, 0.49] }),
      part(shape.ball(0.07, 0), 0xff9ac8, { at: [s * 0.29, -0.08, 0.35], size: [1.2, 0.7, 0.5] }), part(shape.cone(0.035, 0.1, 4), WHITE, { at: [s * 0.06, -0.17, 0.44], turn: [Math.PI, 0, 0] }),
    ]),
    part(new THREE.TorusGeometry(0.085, 0.02, 4, 6, Math.PI), NIGHT, { at: [0, -0.09, 0.43], turn: [0, 0, Math.PI] }),
  ]);
}

const pumpkinBody = () => merge([
  ...Array.from({ length: 8 }, (_, i) => part(shape.ball(0.5, 1), i % 2 ? ORANGE : DEEP, { at: [Math.sin(i * 0.785) * 0.4, 0.62, Math.cos(i * 0.785) * 0.4], size: [0.95, 1.2, 0.95] })),
  part(shape.tube(0.08, 0.13, 0.36, 6), 0x4f8f3a, { at: [0.03, 1.3, 0], turn: [0, 0, -0.25] }), part(shape.ball(0.2, 0), 0x5fae4a, { at: [0.25, 1.2, 0.05], size: [1.3, 0.4, 0.8] }),
]);
/** The face of a pumpkin. It shines, so it has its own material. */
const pumpkinFace = () => merge([
  ...[-1, 1].map((s) => part(shape.cone(0.15, 0.24, 3), WHITE, { at: [s * 0.27, 0.8, 0.83], turn: [-0.1, s * 0.25, 0], size: [1, 1, 0.4] })), part(shape.cone(0.07, 0.11, 3), WHITE, { at: [0, 0.62, 0.9], size: [1, 1, 0.4] }),
  part(new THREE.TorusGeometry(0.3, 0.06, 4, 8, Math.PI), WHITE, { at: [0, 0.56, 0.84], turn: [0.1, 0, Math.PI], size: [1, 1, 1] }), ...[-0.12, 0.13].map((x) => part(shape.box(0.09, 0.1, 0.08), WHITE, { at: [x, 0.32, 0.84] })),
]);

function shapes() {
  // A crooked house. A white part gets the color of the house. The front looks to +z.
  const home = merge([
    part(shape.box(5, 3.6, 4), WHITE, { at: [0, 1.8, 0], turn: [0, 0, 0.03] }), part(shape.box(5.6, 2.6, 4.5), WHITE, { at: [0.1, 4.6, 0], turn: [0, 0, -0.04] }), part(shape.box(5.9, 0.25, 4.8), WOOD, { at: [0, 3.4, 0], turn: [0, 0, -0.02] }),
    part(shape.cone(4.4, 3.4, 4), 0x4a2f7a, { at: [0.2, 7.5, 0], turn: [0, HALF / 2, 0], size: [1, 1, 0.85] }), part(shape.cone(1.9, 2.6, 4), 0x5a3a92, { at: [0.55, 9.3, 0], turn: [0, HALF / 2, -0.18] }), part(shape.ball(0.26, 1), GOLD, { at: [0.85, 10.6, 0] }),
    part(shape.box(0.8, 2.2, 0.8), 0x7a5068, { at: [-1.7, 8, 0.4], turn: [0, 0, 0.08] }), part(shape.box(1, 0.25, 1), WOOD, { at: [-1.78, 9.1, 0.4] }),
    part(shape.box(1.5, 2.4, 0.15), WOOD, { at: [0, 1.2, 2.05] }), part(shape.box(1.15, 2.1, 0.2), 0xb5485a, { at: [0, 1.05, 2.07] }), part(shape.ball(0.09, 1), GOLD, { at: [0.38, 1.1, 2.22] }), part(shape.box(2.2, 0.25, 1.1), STONE, { at: [0, 0.12, 2.6] }),
  ]);
  const homeLight = merge([[-1.7, 1.9, 2.04, 0.9], [1.7, 1.9, 2.04, 0.9], [-1.4, 4.7, 2.28, 1.1], [1.5, 4.7, 2.28, 1.1]].flatMap(([x, y, z, w]) => [part(shape.box(w, w * 1.15, 0.12), WHITE, { at: [x, y, z] }), part(shape.tube(w / 2, w / 2, 0.12, 12), WHITE, { at: [x, y + w * 0.57, z], turn: [HALF, 0, 0] })]));
  const homeFrame = merge([[-1.7, 1.95, 2.12, 0.9], [1.7, 1.95, 2.12, 0.9], [-1.4, 4.8, 2.36, 1.1], [1.5, 4.8, 2.36, 1.1]].flatMap(([x, y, z, w]) => [part(shape.box(0.08, w * 1.6, 0.06), WOOD, { at: [x, y, z] }), part(shape.box(w, 0.08, 0.06), WOOD, { at: [x, y, z] })]));
  const leaves = [ORANGE, 0xffb03a, 0xe85a2a, 0xffc93c];
  const tree = merge([
    part(shape.tube(0.32, 0.6, 2.6, 7), 0x5a4070, { at: [0, 1.2, 0], turn: [0, 0, 0.12] }), part(shape.tube(0.2, 0.33, 2.2, 7), 0x664a7e, { at: [0.12, 3.3, 0], turn: [0, 0, -0.3] }),
    ...[[-0.9, 3.4, 0.9, 1.7], [1.25, 4.1, -0.9, 1.7], [0.3, 4.9, 0.2, 1.3]].map(([x, y, a, l]) => part(shape.tube(0.08, 0.17, l, 6), 0x664a7e, { at: [x * 0.7, y, 0], turn: [0, 0, a] })),
    ...[[-1.5, 4.1, 0, 0.95], [1.8, 4.8, 0.2, 1], [0.3, 5.8, -0.1, 1.15], [0.1, 4.8, 0.7, 0.8], [-0.7, 5, -0.5, 0.85]].map(([x, y, z, r], i) => part(shape.ball(r), leaves[i % 4], { at: [x, y, z], size: [1, 0.8, 1] })),
  ]);
  // A tree without leaves. Its branches curl.
  const bare = merge([
    part(shape.tube(0.3, 0.65, 3, 7), 0x54407e, { at: [0, 1.4, 0], turn: [0, 0, -0.1] }), part(shape.tube(0.2, 0.31, 2.4, 7), 0x5e4a8a, { at: [-0.1, 3.9, 0], turn: [0, 0, 0.25] }),
    ...[-1, 1].flatMap((s) => [
      part(shape.tube(0.1, 0.2, 2, 6), 0x5e4a8a, { at: [s * 0.95 - 0.05, 3.9 + (s > 0 ? 0.5 : 0), 0], turn: [0, 0, -s * 0.95] }), part(shape.tube(0.05, 0.1, 1.1, 5), 0x6a5698, { at: [s * 1.85, 4.85 + (s > 0 ? 0.5 : 0), 0], turn: [0, 0, -s * 0.25] }),
      part(new THREE.TorusGeometry(0.3, 0.06, 4, 7, Math.PI * 1.5), 0x6a5698, { at: [s * 1.7 - 0.05, 5.5 + (s > 0 ? 0.5 : 0), 0], turn: [0, s > 0 ? Math.PI : 0, 0] }),
    ]),
    part(new THREE.TorusGeometry(0.42, 0.09, 4, 8, Math.PI * 1.6), 0x5e4a8a, { at: [-0.85, 5.1, 0], turn: [0, 0, -0.6] }),
  ]);
  const lamp = merge([part(shape.tube(0.08, 0.15, 4, 7), NIGHT, { at: [0, 2, 0] }), part(shape.box(1, 0.1, 0.1), NIGHT, { at: [0.45, 4, 0] }), part(shape.cone(0.36, 0.3, 6), NIGHT, { at: [0.85, 3.85, 0] }), part(shape.tube(0.26, 0.26, 0.08, 6), NIGHT, { at: [0.85, 3.12, 0] })]);
  const fence = merge([...[-1.1, -0.35, 0.4, 1.15].flatMap((z, i) => [part(shape.box(0.13, 1.1 + (i % 2) * 0.2, 0.22), 0xb9a4d8, { at: [0, 0.55, z], turn: [(i % 3 - 1) * 0.1, 0, 0] })]), ...[0.35, 0.8].map((y) => part(shape.box(0.08, 0.12, 3), 0x9a86c0, { at: [0, y, 0] }))]);
  // A child with a costume: a critter with a hat and a bucket.
  const guest = merge([critter.clone(), part(shape.tube(0.72, 0.74, 0.08, 12), PURPLE, { at: [0, 2.12, 0] }), part(shape.tube(0.4, 0.44, 0.16, 12), ORANGE, { at: [0, 2.24, 0] }), part(shape.cone(0.4, 0.95, 12), PURPLE, { at: [0.05, 2.75, 0], turn: [0, 0, -0.12] }),
    part(shape.ball(0.3, 1), ORANGE, { at: [0.95, 1.2, 0.2] }), part(new THREE.TorusGeometry(0.24, 0.03, 5, 12, Math.PI), NIGHT, { at: [0.95, 1.35, 0.2] })]);
  const tomb = merge([part(shape.box(1.3, 1.3, 0.36), WHITE, { at: [0, 0.65, 0] }), part(shape.tube(0.65, 0.65, 0.36, 16), WHITE, { at: [0, 1.3, 0], turn: [HALF, 0, 0] }), part(shape.box(1.7, 0.24, 0.7), 0x7a74a0, { at: [0, 0.1, 0] }),
    ...[-1, 1].map((s) => part(shape.ball(0.17, 1), PINK, { at: [s * 0.12, 1.36, 0.2], size: [1, 1, 0.35] })), part(shape.cone(0.26, 0.36, 12), PINK, { at: [0, 1.12, 0.2], turn: [Math.PI, 0, 0], size: [1, 1, 0.25] }), part(shape.ball(0.3, 0), 0x5fae6a, { at: [-0.6, 0.3, 0.2], size: [1.2, 0.6, 0.8] })]);
  const station = merge([
    part(shape.box(4, 0.9, 17), 0x8a70b8, { at: [0, 0.3, 0] }), part(shape.box(0.4, 0.94, 17), GOLD, { at: [-1.7, 0.31, 0] }), ...[-7, 0, 7].map((z) => part(shape.tube(0.14, 0.18, 4.6, 8), NIGHT, { at: [0.6, 3, z] })),
    part(shape.box(4.4, 0.25, 18), PURPLE, { at: [0.1, 5.4, 0], turn: [0, 0, 0.12] }), ...Array.from({ length: 12 }, (_, i) => part(shape.cone(0.7, 0.7, 3), i % 2 ? ORANGE : 0xffe0a0, { at: [-2.1, 4.85, -8.2 + i * 1.5], turn: [Math.PI, HALF, 0], size: [1, 1, 0.12] })),
  ]);
  const mushroom = merge([part(shape.tube(0.16, 0.24, 0.9, 7), 0xf2e6ff, { at: [0, 0.45, 0] }), part(shape.ball(0.6, 1), WHITE, { at: [0, 0.95, 0], size: [1, 0.62, 1] })]);
  const chandelier = merge([part(shape.tube(0.05, 0.05, 4, 5), NIGHT, { at: [0, 2.2, 0] }), part(new THREE.TorusGeometry(1.5, 0.1, 6, 20).rotateX(HALF), GOLD, { at: [0, 0.2, 0] }), ...[0, 1].map((i) => part(shape.box(3, 0.09, 0.09), GOLD, { at: [0, 0.2, 0], turn: [0, i * HALF, 0] })), ...Array.from({ length: 6 }, (_, i) => part(shape.tube(0.1, 0.1, 0.5, 7), 0xfff4dc, { at: [Math.sin(i * 1.047) * 1.5, 0.5, Math.cos(i * 1.047) * 1.5] }))]);
  const chandelierLight = merge(Array.from({ length: 6 }, (_, i) => part(shape.cone(0.13, 0.42, 6), WHITE, { at: [Math.sin(i * 1.047) * 1.5, 0.95, Math.cos(i * 1.047) * 1.5] })));
  const frame = merge([part(shape.box(3, 3.6, 0.2), GOLD), part(shape.box(2.5, 3.1, 0.26), 0x5a3a86), ...[-1, 1].flatMap((s) => [-1, 1].map((v) => part(shape.ball(0.24, 1), 0xffe08a, { at: [s * 1.45, v * 1.75, 0.05] })))]);
  const books = merge([part(shape.box(3.4, 5.4, 0.9), WOOD, { at: [0, 2.7, -0.2] }), ...[0.4, 1.7, 3, 4.3].flatMap((y, r) => [part(shape.box(3.1, 1.05, 0.2), NIGHT, { at: [0, y + 0.42, 0.18] }), ...Array.from({ length: 9 }, (_, i) => part(shape.box(0.25, 0.62 + ((i * 3 + r) % 4) * 0.09, 0.4), [0xe85a6a, 0x35b8a8, GOLD, VIOLET, 0x4a90e8][(i * 2 + r) % 5], { at: [-1.3 + i * 0.32, y + 0.24, 0.25], turn: [0, 0, (i + r) % 5 === 0 ? 0.14 : 0] }))])]);
  const clock = merge([part(shape.box(1.5, 5, 0.9), WOOD, { at: [0, 2.5, 0] }), part(shape.cone(1.2, 0.9, 4), WOOD, { at: [0, 5.4, 0], turn: [0, HALF / 2, 0], size: [1, 1, 0.65] }), part(shape.tube(0.6, 0.6, 0.1, 18), 0xfff2d0, { at: [0, 4.2, 0.46], turn: [HALF, 0, 0] }), part(shape.box(0.07, 0.42, 0.04), NIGHT, { at: [0, 4.36, 0.54] }), part(shape.box(0.32, 0.07, 0.04), NIGHT, { at: [0.13, 4.2, 0.54] }), part(shape.box(0.9, 2.2, 0.1), 0xffd98a, { at: [0, 1.9, 0.44] }), part(shape.tube(0.24, 0.24, 0.08, 12), GOLD, { at: [0, 1.5, 0.54], turn: [HALF, 0, 0] })]);
  const sofa = merge([part(shape.box(3, 0.7, 1.3), WHITE, { at: [0, 0.6, 0] }), part(shape.box(3, 1.4, 0.4), WHITE, { at: [0, 1.4, -0.5] }), ...[-1, 1].flatMap((s) => [part(shape.tube(0.32, 0.32, 1.3, 10), WHITE, { at: [s * 1.5, 1.05, 0], turn: [HALF, 0, 0] }), part(shape.ball(0.15, 1), GOLD, { at: [s * 1.3, 0.15, 0.5] })])]);
  const candle = merge([part(shape.tube(0.35, 0.42, 0.12, 10), GOLD, { at: [0, 0.06, 0] }), part(shape.tube(0.05, 0.07, 2.4, 7), GOLD, { at: [0, 1.2, 0] }), part(shape.box(1.3, 0.08, 0.08), GOLD, { at: [0, 2.2, 0] }), ...[-0.6, 0, 0.6].map((x) => part(shape.tube(0.1, 0.1, 0.5, 7), 0xfff4dc, { at: [x, x ? 2.5 : 2.7, 0] }))]);
  const candleLight = merge([-0.6, 0, 0.6].map((x) => part(shape.cone(0.12, 0.4, 6), WHITE, { at: [x, x ? 2.95 : 3.15, 0] })));
  return { home, homeLight, homeFrame, tree, bare, lamp, fence, guest, tomb, station, mushroom, chandelier, chandelierLight, frame, books, clock, sofa, candle, candleLight, body: pumpkinBody(), face: pumpkinFace(), ghost: ghostShape(), bat: batShape() };
}

/** The front of the haunted house has a friendly face: the windows are the eyes, and the door is the mouth. */
function facade(z) {
  const WALL = 0x7a55b8, TRIM = 0x55389a, group = new THREE.Group();
  const teeth = Array.from({ length: 7 }, (_, i) => part(shape.cone(0.75, 1.1 + (i === 3 ? 0.1 : (i % 2) * 0.35), 4), 0xfff6e4, { at: [-5.1 + i * 1.7, 9.2, 0.7], turn: [Math.PI, HALF / 2, 0], size: [1, 1, 0.5] }));
  group.add(mesh(merge([
    ...[-1, 1].flatMap((s) => [
      part(shape.box(10, 20, 2), WALL, { at: [s * 11.6, 10, 0] }), part(shape.box(0.9, 9.8, 2.6), TRIM, { at: [s * 6.7, 4.9, 0] }),
      part(shape.tube(3, 3.3, 24, 10), 0x8a65c8, { at: [s * 18, 12, 0] }), part(shape.cone(4.4, 8, 10), TRIM, { at: [s * 18, 28, 0], turn: [0, 0, s * -0.06] }), part(shape.ball(0.5, 1), GOLD, { at: [s * 18.3, 32.2, 0] }),
      part(shape.tube(2.75, 2.75, 0.5, 20), TRIM, { at: [s * 5.4, 15, 0.9], turn: [HALF, 0, 0] }), part(shape.box(5, 0.8, 0.8), TRIM, { at: [s * 5.6, 18.6, 1.2], turn: [0, 0, s * -0.22] }),
      part(shape.ball(1.2, 1), 0xff8ab8, { at: [s * 9.4, 11.6, 0.9], size: [1.3, 0.8, 0.3] }),
    ]),
    part(shape.box(14, 10.2, 2), WALL, { at: [0, 14.9, 0] }), part(shape.box(14.6, 1, 2.6), TRIM, { at: [0, 9.9, 0] }), part(shape.cone(14, 7, 4), TRIM, { at: [0, 23.3, 0], turn: [0, HALF / 2, 0], size: [1, 1, 0.25] }), ...teeth,
  ])), mesh(merge([-1, 1].map((s) => part(shape.tube(2.25, 2.25, 0.5, 20), WHITE, { at: [s * 5.4, 15, 1.1], turn: [HALF, 0, 0] }))), glow(0xffc23a, 1.1)),
  mesh(merge([-1, 1].flatMap((s) => [part(shape.ball(1.05, 2), NIGHT, { at: [s * 5.1, 14.6, 1.35], size: [1, 1.15, 0.35] }), part(shape.ball(0.34, 1), WHITE, { at: [s * 5.1 + 0.4, 15.3, 1.7] })]))));
  group.position.z = -z;
  group.userData.middle = z;
  return group;
}

export function build({ add, far, slab, tiles, side, along, rnd, range, stage, end, party }) {
  const g = shapes();
  const pick = (list) => list[Math.floor(rnd(0, list.length))];
  const [trainFrom, trainTo] = range.train, [houseFrom, houseTo] = range.house;
  const plants = dancing(0.06), light = glow(0xffa62e, 1.4), candleFire = dancing(0.35, { emissive: 0xff8a1a, emissiveIntensity: 1.1 });
  const ghostly = { roughness: 0.6, emissive: 0x8a78c8, emissiveIntensity: 0.35, flatShading: false };
  const fromBelow = peeking([0, -3.2, 0], ghostly), fromWall = peeking([0, 0, -3], ghostly);
  const near = (from, to, min, max) => { const z = along(from, to); const m = Math.abs(z + stage) < 14 ? 13 : min; return { x: side(m, Math.max(max, m + 8)), z, turn: [0, rnd(0, 6.3), 0] }; };
  const toRoad = (p, by = 0.35) => ({ ...p, turn: [0, -Math.sign(p.x) * (HALF - by), 0] });

  const bats = (from, to, count, [low, high], [min, max]) => add(scatter(g.bat, flying(), count, () => ({ x: side(min, max), y: rnd(low, high), z: along(from, to), s: rnd(0.9, 1.5), turn: [0, rnd(-0.4, 0.4), 0] }), { shadow: false }));
  const pumpkins = (list) => add(scatter(g.body, flat(), list.length, (i) => list[i]), scatter(g.face, light, list.length, (i) => list[i], { shadow: false }));
  const pumpkin = (from, to, min, max) => toRoad({ ...near(from, to, min, max), s: rnd(0.6, 1.3) }, rnd(0.5, 1.1));

  // The moon is so far away that it moves with the explorer. Two bats fly in front of it.
  const moon = new THREE.Mesh(shape.ball(13, 4), new THREE.MeshBasicMaterial({ color: 0xfff0b8, fog: false }));
  moon.scale.z = 0.1;
  const crater = (x, y, r) => { const m = new THREE.Mesh(shape.ball(r, 3), new THREE.MeshBasicMaterial({ color: 0xf2d98e, fog: false })); m.position.set(x, y, 1.5); m.scale.z = 0.1; return m; };
  const night = new THREE.Group();
  night.add(moon, crater(-5, 4, 2.6), crater(4.5, -5, 3.2), crater(5, 5.5, 1.5), crater(-4, -6, 1.4));
  for (const [x, y, s] of [[-7, -2, 2.6], [3, 3, 1.8]]) {
    const bat = new THREE.Mesh(g.bat, flying({ fog: false }));
    bat.position.set(x, y, 5);
    bat.scale.setScalar(s);
    night.add(bat);
  }
  night.position.set(36, 34, -150);
  far.add(night);

  // The village, and the garden behind the haunted house.
  const village = (from, to, homes) => {
    const count = (n) => Math.round((to - from) * n);
    const lamps = Math.floor((to - from) / 16);
    const lampAt = (i) => { const z = from + 5 + i * 16, s = i % 2 ? 1 : -1; return { x: s * (Math.abs(z - stage) < 13 ? 12 : 6.6), z: -z, turn: [0, s > 0 ? Math.PI : 0, 0] }; };
    add(
      slab(0x5f8a5a, from, to, 150, -0.12), tiles(from, to, 3, [2.85, 0.3, 2.9], [0xb39ad8, 0xa288cc, 0xc4aee4], 0),
      scatter(shape.ball(1, 1), flat({ vertexColors: false }), count(0.16), () => ({ x: side(36, 62), y: -2, z: along(from, to), s: [rnd(10, 20), rnd(5, 12), rnd(10, 20)], color: pick([0x5a4a9a, 0x6a56aa, 0x4e4290]) }), { shadow: false }),
      scatter(g.tree, plants, count(0.22), () => ({ ...near(from, to, 19, 38), s: rnd(0.9, 1.5) })), scatter(g.tree, plants, count(0.05), () => ({ ...near(from, to, 8.5, 9.5), s: rnd(0.7, 0.9) })),
      scatter(g.lamp, flat(), lamps, lampAt), scatter(shape.box(0.42, 0.55, 0.42), light, lamps, (i) => { const p = lampAt(i); return { ...p, x: p.x - Math.sign(p.x) * 0.85, y: 3.43 }; }, { shadow: false }),
      scatter(g.guest, dancing(0.14), count(0.1), () => { const p = near(from, to, 7.2, 9.5); return { ...toRoad(p, rnd(0.3, 1)), s: rnd(0.75, 0.95), color: pick([0xff8a3d, 0x8fe06a, 0x5ec8f0, 0xff7ab0, GOLD, 0xc9a0ff]) }; }),
    );
    pumpkins(Array.from({ length: count(0.18) }, () => pumpkin(from, to, 6.3, 12)));
    bats(from, to, count(0.12), [5.5, 11], [6, 17]);
    if (!homes) return;
    const rows = Math.floor((to - from) / 9);
    const homeAt = (i) => ({ x: (i % 2 ? 1 : -1) * 15, z: -(from + 4 + i * 9), s: 1.15 + (i % 3) * 0.1, turn: [0, -(i % 2 ? 1 : -1) * (HALF - 0.5), 0] });
    const fences = Math.floor((to - from) / 3) * 2;
    add(
      scatter(g.home, flat(), rows, (i) => ({ ...homeAt(i), color: [0xff9a5c, 0xb58cff, 0x5cc8b0, 0xff8ab0, 0xf0c860][i % 5] })), scatter(g.homeLight, glow(0xffc23a, 1.3), rows, homeAt, { shadow: false }), scatter(g.homeFrame, flat(), rows, homeAt, { shadow: false }),
      // The ghosts look out from behind the houses.
      scatter(g.ghost, fromBelow, Math.floor(rows * 0.8), (i) => ({ x: (i % 2 ? 1 : -1) * 10.6, y: 0.2, z: -(from + 9 + i * 11), s: 0.95, turn: [0, -(i % 2 ? 1 : -1) * 1, 0], color: GHOSTS[i % 5] }), { shadow: false }),
      scatter(g.fence, flat(), fences, (i) => { const z = from + Math.floor(i / 2) * 3 + 1.5; return { x: i % 2 ? 5.6 : -5.6, z: -z }; }, { shadow: false }),
    );
    // Lines of small lights above the road.
    const lines = Math.floor((to - from) / 18), BULBS = 13;
    add(scatter(shape.ball(0.24, 0), new THREE.MeshStandardMaterial({ emissive: WHITE, emissiveIntensity: 0.35, roughness: 0.4 }), lines * BULBS, (i) => { const u = (i % BULBS) / (BULBS - 1) * 2 - 1; return { x: u * 11, y: 8.6 + u * u * 2.2, z: -(from + 9 + Math.floor(i / BULBS) * 18), color: [ORANGE, VIOLET, MINT, PINK][i % 4] }; }, { shadow: false }));
  };
  village(-60, trainFrom, true);
  village(houseTo, end, false);

  // The ghost train: three tracks in a dark wood, with a station at the start.
  const meters = trainTo - trainFrom;
  const steel = flat({ roughness: 0.35, metalness: 0.3 });
  add(
    slab(0x3f4a80, trainFrom, trainTo, 150, -0.16),
    scatter(shape.box(2.5, 0.14, 0.6), flat({ vertexColors: false }), Math.floor(meters / 1.5) * 3, (i) => ({ x: (i % 3 - 1) * 3, y: -0.08, z: -(trainFrom + (Math.floor(i / 3) + 0.5) * 1.5), color: i % 2 ? 0x8a6a9a : 0x7a5a8c }), { shadow: false }),
    scatter(part(shape.box(0.13, 0.14, 6), 0xd8dcf4), steel, Math.floor(meters / 6) * 6, (i) => ({ x: (Math.floor((i % 6) / 2) - 1) * 3 + (i % 2 ? 0.62 : -0.62), y: 0.04, z: -(trainFrom + 3 + Math.floor(i / 6) * 6) }), { shadow: false }),
    scatter(g.bare, plants, 130, () => ({ ...near(trainFrom + 4, trainTo - 6, 9.5, 38), s: rnd(0.9, 1.9) })),
    scatter(g.tomb, flat(), 64, () => ({ ...toRoad(near(trainFrom + 22, trainTo - 4, 6.4, 15), rnd(0.5, 1.2)), s: rnd(0.8, 1.25), color: pick([STONE, 0xb0a8d8, 0x8a86b8]) })),
    scatter(g.ghost, fromBelow, 38, (i) => ({ x: (i % 2 ? 1 : -1) * rnd(6.6, 13), y: 0.3, z: -(trainFrom + 24 + i * (meters - 32) / 38), s: rnd(0.8, 1.2), turn: [0, -(i % 2 ? 1 : -1) * rnd(0.3, 0.9), 0], color: GHOSTS[i % 5] }), { shadow: false }),
    ...[MINT, 0x6ad8ff, 0xff8ae0].map((c) => scatter(g.mushroom, (() => { const m = dancing(0.15, { emissive: c, emissiveIntensity: 0.6 }); return m; })(), 34, () => ({ ...near(trainFrom, trainTo, 5.8, 13), s: rnd(0.5, 1.2), color: c }), { shadow: false })),
    scatter(g.station, flat(), 2, (i) => ({ x: i ? 7.6 : -7.6, z: -(trainFrom + 3), turn: [0, i ? 0 : Math.PI, 0] })),
    scatter(new THREE.PlaneGeometry(4, 2), sign('👻 🚂', 0x4a2f8a, { width: 512, height: 256, glow: 0.7 }), 2, (i) => ({ x: i ? 6.8 : -6.8, y: 6.9, z: -(trainFrom - 5.5), turn: [0, i ? -0.35 : 0.35, 0] }), { shadow: false }),
    scatter(g.guest, dancing(0.14), 8, (i) => ({ x: (i % 2 ? 1 : -1) * 7.3, y: 0.75, z: -(trainFrom - 3 + Math.floor(i / 2) * 3.4), s: 0.85, turn: [0, -(i % 2 ? 1 : -1) * 0.9, 0], color: [0xff8a3d, 0x8fe06a, 0x5ec8f0, 0xff7ab0][i % 4] })),
  );
  pumpkins(Array.from({ length: 34 }, () => pumpkin(trainFrom + 16, trainTo - 4, 5.9, 12)));
  bats(trainFrom, trainTo - 10, 60, [4.5, 12], [4.5, 16]);

  // The haunted house: a long hall. The ghosts come out of the walls, the floor, and the roof.
  const hall = houseTo - houseFrom;
  const wall = (s) => { const m = slab(0x7448a8, houseFrom, houseTo, 2, 1); m.scale.y = 6.5; m.position.set(s * 12, 6.5, -(houseFrom + houseTo) / 2); return m; };
  const board = (s) => { const m = slab(0x5a3472, houseFrom, houseTo, 0.5, 1); m.scale.y = 1.3; m.position.set(s * 10.9, 1.3, -(houseFrom + houseTo) / 2); return m; };
  const every = (step, offset, x, y = 0) => (i) => { const s = i % 2 ? 1 : -1; return { x: s * x, y, z: -(houseFrom + offset + i * step), turn: [0, -s * HALF, 0] }; };
  const inHall = (step) => Math.floor((hall - 8) / step);
  add(
    facade(houseFrom), slab(0x4a2a66, houseFrom, houseTo, 26, -0.12), wall(-1), wall(1), board(-1), board(1), slab(0x4a2c74, houseFrom, houseTo, 26, 15),
    tiles(houseFrom, houseTo, 3, [2.92, 0.3, 2.94], [0xd8c4f0, 0x8a5fc0], 0, 0.4),
    // Stripes on the walls, and an arch for each bar.
    scatter(shape.box(0.2, 10, 1.1), flat({ vertexColors: false }), Math.floor(hall / 3) * 2, (i) => ({ x: (i % 2 ? 1 : -1) * 10.98, y: 7.5, z: -(houseFrom + 1.5 + Math.floor(i / 2) * 3), color: 0x8a5cc0 }), { shadow: false }),
    scatter(merge([...[-1, 1].flatMap((s) => [part(shape.box(1, 13, 1.1), 0xa67ad8, { at: [s * 10.6, 6.5, 0] }), part(shape.box(3.6, 0.9, 1), 0xa67ad8, { at: [s * 9, 11.4, 0], turn: [0, 0, -s * 0.75] }), part(shape.ball(0.55, 1), GOLD, { at: [s * 10.2, 9.6, 0] })]), part(shape.box(22, 1, 1.1), 0xa67ad8, { at: [0, 12.6, 0] })]), flat(), Math.floor(hall / 18), (i) => ({ z: -(houseFrom + 17 + i * 18) }), { shadow: false }),
    scatter(g.chandelier, flat({ roughness: 0.4 }), Math.floor(hall / 18), (i) => ({ y: 9.2, z: -(houseFrom + 8 + i * 18) }), { shadow: false }), scatter(g.chandelierLight, candleFire, Math.floor(hall / 18), (i) => ({ y: 9.2, z: -(houseFrom + 8 + i * 18), color: 0xffd070 }), { shadow: false }),
    scatter(g.books, flat(), inHall(18), every(18, 6, 10.4)), scatter(g.clock, dancing(0.04), inHall(36), every(36, 29, 10.2)),
    scatter(g.sofa, flat(), inHall(36), (i) => ({ ...every(36, 12, 9.4)(i), x: (i % 2 ? -1 : 1) * 9.4, turn: [0, (i % 2 ? 1 : -1) * HALF, 0], color: [0xff7ab0, 0x5cc8b0, ORANGE][i % 3] })),
    scatter(g.candle, flat(), inHall(9), (i) => { const s = i % 2 ? 1 : -1; return { x: s * 7.4, z: -(houseFrom + 5 + i * 9), turn: [0, s * 0.4, 0] }; }), scatter(g.candleLight, candleFire, inHall(9), (i) => { const s = i % 2 ? 1 : -1; return { x: s * 7.4, z: -(houseFrom + 5 + i * 9), turn: [0, s * 0.4, 0], color: 0xffd070 }; }, { shadow: false }),
  );
  // The pictures on the walls.
  const frames = inHall(9);
  const frameAt = (i) => { const p = every(9, 10, 10.75, 6.4)(i); return i % 2 === (i >> 2) % 2 ? p : { ...p, x: -p.x, turn: [0, -p.turn[1], 0] }; };
  add(scatter(g.frame, flat({ roughness: 0.5 }), frames, frameAt, { shadow: false }));
  ['🐈‍⬛', '🎃', '🧙', '🦉', '🕷️', '🧛'].forEach((icon, k) => add(scatter(new THREE.PlaneGeometry(2.3, 2.8), sign(icon, [0x8f7ad0, 0x6a9ad0, 0xd08ab0][k % 3], { glow: 0.45 }), Math.ceil((frames - k) / 6), (i) => { const p = frameAt(i * 6 + k); return { ...p, x: p.x - Math.sign(p.x) * 0.16 }; }, { shadow: false })));
  const inside = (n, place) => Array.from({ length: n }, (_, i) => ({ z: -(houseFrom + 14 + i * (hall - 18) / n), color: GHOSTS[i % 5], ...place(i, i % 2 ? 1 : -1) }));
  const spooky = (material, list) => add(scatter(g.ghost, material, list.length, (i) => list[i], { shadow: false }));
  spooky(fromWall, inside(34, (i, s) => ({ x: s * 9.6, y: 2.8 + (i % 3) * 1.7, s: 1.15, turn: [0, -s * 1.05, -s * 0.15] })));
  spooky(fromBelow, [
    ...inside(26, (i, s) => ({ x: -s * rnd(5.8, 8.6), y: 0.2, s: rnd(0.85, 1.15), turn: [0, s * 0.5, 0] })),
    ...inside(20, (i, s) => ({ x: s * rnd(3.6, 7.5), y: 13, s: 1.45, turn: [0.3, -s * 0.2, Math.PI] })), // these hang from the roof
  ]);
  bats(houseFrom + 6, houseTo, 26, [7, 10.5], [3.5, 9]);

  party({ floor: 0xffb45a, ring: VIOLET, guest: ghostShape({ hat: true }), colors: GHOSTS });
}

/** The obstacles. `lane` stands in one lane. `jump` and `duck` go across the full track. */
export function createBlockers() {
  const ghosts = GHOSTS.map((color) => { const m = flat({ roughness: 0.6, emissive: 0x8a78c8, emissiveIntensity: 0.35, flatShading: false }); m.color.set(color); return m; });
  const [ghostGeometry, body, face, bat] = [ghostShape(), pumpkinBody(), pumpkinFace(), batShape()];
  const light = glow(0xffc23a, 1.5), wings = flying();
  let next = 0;
  // The ghost comes up from the floor before the voice says the move, so the player sees the free lane in time.
  function ghost() {
    const g = new THREE.Group();
    const m = mesh(ghostGeometry, ghosts[next++ % ghosts.length]);
    g.add(m);
    g.userData.dance = (beat, now, ahead) => {
      const shown = 1 - THREE.MathUtils.smoothstep(ahead, 24, 40);
      m.position.y = (shown - 1) * 3 + 0.05 + Math.sin(now * 3 + g.position.x) * 0.08;
      m.scale.set(1.12 + beat * 0.05, 1.18 - beat * 0.08, 1.12);
      m.rotation.set(0, Math.sin(now * 1.8 + g.position.x) * 0.22, Math.sin(now * 2.6 + g.position.x) * 0.1);
      m.visible = shown > 0.02;
    };
    return g;
  }
  const places = [-4, -2.4, -0.8, 0.8, 2.4, 4].map((x, i) => ({ x, s: [0.92, 0.78, 0.86][i % 3], turn: (i % 3 - 1) * 0.15 }));
  const row = (geometry) => merge(places.map(({ x, s, turn }) => geometry.clone().scale(s, s * 0.95, s).rotateY(turn).translate(x, 0, 0)));
  const [rowBody, rowFace] = [row(body), row(face)];
  const bookRow = merge([-4, -2.4, -0.8, 0.8, 2.4, 4].flatMap((x, i) => [0, 1, 2].slice(0, 2 + (i % 2)).flatMap((k) => {
    const turn = [0, ((i * 3 + k * 5) % 5 - 2) * 0.09, 0], w = 1.5 - k * 0.12, y = 0.18 + k * 0.36;
    return [part(shape.box(w, 0.34, 1.15), [0xe85a6a, 0x35b8a8, GOLD, VIOLET, 0x4a90e8][(i * 2 + k) % 5], { at: [x, y, 0], turn }), part(shape.box(w - 0.1, 0.22, 1.18), 0xfff2dc, { at: [x + 0.06, y, 0.02], turn })];
  })));
  // A gate with bats that sleep below it.
  const PALE = 0x9a7ad8;
  const gate = merge([
    ...[-1, 1].flatMap((s) => [part(shape.box(0.9, 4, 0.9), PALE, { at: [s * 5.3, 2, 0] }), part(shape.box(1.2, 0.3, 1.2), PURPLE, { at: [s * 5.3, 4.1, 0] }), part(shape.box(1.2, 0.35, 1.2), PURPLE, { at: [s * 5.3, 0.17, 0] }), part(body.clone().scale(0.75, 0.75, 0.75), ORANGE, { at: [s * 5.3, 4.2, 0] })]),
    part(shape.box(10, 0.42, 0.5), PURPLE, { at: [0, 3.6, 0] }), part(shape.box(10, 0.16, 0.3), ORANGE, { at: [0, 3.3, 0] }),
  ]);
  const gateLight = merge([-1, 1].map((s) => face.clone().scale(0.75, 0.75, 0.75).translate(s * 5.3, 4.2, 0)));
  function batGate() {
    const g = new THREE.Group();
    const sleepers = [-3.4, -1.7, 0, 1.7, 3.4].map((x) => { const m = mesh(bat, wings); m.position.set(x, 2.75, 0.1); g.add(m); return m; });
    g.add(mesh(gate), mesh(gateLight, light));
    g.userData.dance = (beat, now) => sleepers.forEach((m, i) => { m.rotation.z = Math.PI + Math.sin(now * 2 + i) * 0.12; m.scale.setScalar(0.92 + beat * 0.08); });
    return g;
  }
  // A spider web with a friendly spider in the middle.
  const web = merge([
    ...[-1, 1].flatMap((s) => [part(shape.tube(0.34, 0.42, 4.2, 9), GOLD, { at: [s * 5.3, 2.1, 0] }), part(shape.ball(0.55, 1), 0xffe08a, { at: [s * 5.3, 4.4, 0] })]),
    part(shape.box(10.4, 0.24, 0.24), GOLD, { at: [0, 4, 0] }),
    ...Array.from({ length: 11 }, (_, i) => { const a = -1.25 + i * 0.25, l = 1.55 / Math.max(0.36, Math.cos(a)); return part(shape.box(0.055, Math.min(l, 4.6), 0.055), WHITE, { at: [Math.sin(a) * Math.min(l, 4.6) / 2, 3.9 - Math.cos(a) * Math.min(l, 4.6) / 2, 0.05], turn: [0, 0, a] }); }),
    ...[2.35, 2.9, 3.45].flatMap((y, r) => Array.from({ length: 8 }, (_, i) => part(shape.box(1.18 - r * 0.05, 0.05, 0.05), WHITE, { at: [-4.1 + i * 1.17, y + (i % 2) * 0.09, 0.05], turn: [0, 0, i % 2 ? 0.12 : -0.12] }))),
  ]);
  const spiderBody = merge([
    part(shape.ball(0.62, 2), 0x6a4ab8), part(shape.ball(0.3, 1), 0xff7ab0, { at: [0, 0.5, 0], size: [1.1, 0.5, 1] }),
    ...[-1, 1].flatMap((s) => [
      part(shape.ball(0.21, 2), WHITE, { at: [s * 0.22, 0.12, 0.52], size: [1, 1.1, 0.6] }), part(shape.ball(0.115, 1), NIGHT, { at: [s * 0.2, 0.1, 0.65], size: [1, 1.1, 0.5] }), part(shape.ball(0.09, 1), PINK, { at: [s * 0.4, -0.13, 0.46], size: [1.2, 0.7, 0.5] }),
      ...[0, 1, 2, 3].flatMap((i) => [part(shape.box(0.6, 0.09, 0.09), 0x55389a, { at: [s * 0.78, 0.32 - i * 0.2, 0], turn: [0, 0, s * (0.55 - i * 0.28)] }), part(shape.box(0.09, 0.45, 0.09), 0x55389a, { at: [s * 1.03, 0.3 - i * 0.26, 0], turn: [0, 0, s * 0.25] })]),
    ]),
    part(new THREE.TorusGeometry(0.14, 0.03, 5, 12, Math.PI), NIGHT, { at: [0, -0.14, 0.59], turn: [0, 0, Math.PI] }),
  ]);
  function webGate() {
    const g = new THREE.Group();
    const spider = mesh(spiderBody);
    g.add(mesh(web), spider);
    g.userData.dance = (beat, now) => { spider.position.set(Math.sin(now * 1.1) * 0.5, 3.15 + beat * 0.12, 0.45); spider.rotation.z = Math.sin(now * 2.4) * 0.14; };
    return g;
  }
  return {
    lane: ghost,
    jump(section) {
      const g = new THREE.Group();
      if (section === 'house') g.add(mesh(bookRow)); else g.add(mesh(rowBody), mesh(rowFace, light));
      g.userData.dance = (beat) => { g.scale.y = 1 + beat * 0.12; };
      return g;
    },
    duck: (section) => (section === 'house' ? webGate() : batGate()),
    gate: { post: 0x9a7ad8, bar: PURPLE, extra: [ORANGE, MINT, PINK] },
  };
}
