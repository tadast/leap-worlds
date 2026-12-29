// Parts that more than one character uses.
//
// Each character file has one function, `create`. It gives the parts of the body:
//   torso, head     lists of parts. The torso stands on the ground at y 0. The center of the head is at 0.
//   arm, leg        functions of the side (-1 is left, 1 is right). The shoulder or the hip is at 0.
//   sway            soft things, such as hair or a tail, that move with each step:
//                   { on: 'head' or 'torso', at, parts, rest, sit }. `rest` and `sit` are angles.
// The front looks to -z. All the characters have the same joints, so each one can use each ride.
import * as THREE from 'three';
import { part, shape } from '../kit.js';

export const SIDES = [-1, 1];
export const both = (parts) => SIDES.flatMap(parts);

export const smile = (color, { at = [0, -0.1, -0.35], size = 0.11 } = {}) =>
  part(new THREE.TorusGeometry(size, size * 0.22, 5, 10, Math.PI), color, { at, turn: [0.2, 0, Math.PI] });

/** The face of a person. */
export const face = ({ skin, eyes, blush, lips }) => [
  part(shape.ball(0.38, 2), skin),
  ...both((side) => [
    part(shape.ball(0.066, 1), eyes, { at: [side * 0.14, 0.01, -0.35], size: [1, 1.25, 0.7] }),
    part(shape.ball(0.022, 0), 0xffffff, { at: [side * 0.14 + 0.02, 0.04, -0.4] }),
    part(shape.ball(0.06, 1), blush, { at: [side * 0.23, -0.1, -0.295], size: [1.1, 0.7, 0.4] }),
  ]),
  smile(lips),
];

/** A long sleeve has the color of `sleeve`, and a short sleeve ends at the shoulder. */
export const arm = ({ skin, sleeve, long = false }) => () => [
  part(shape.ball(0.17, 1), sleeve, { at: [0, -0.02, 0], size: long ? [0.85, 0.9, 0.85] : [1, 0.9, 1] }),
  part(shape.pill(long ? 0.105 : 0.085, 0.42), long ? sleeve : skin, { at: [0, long ? -0.28 : -0.32, 0] }),
  part(shape.ball(0.11), skin, { at: [0, -0.6, 0] }),
];

export const leg = ({ skin, sock, shoe, sole }) => () => [
  part(shape.pill(0.105, 0.42), skin, { at: [0, -0.3, 0] }),
  part(shape.tube(0.12, 0.115, 0.14, 8), sock, { at: [0, -0.54, 0] }),
  part(shape.box(0.22, 0.16, 0.36), shoe, { at: [0, -0.7, -0.06] }),
  ...(sole ? [part(shape.box(0.24, 0.05, 0.38), sole, { at: [0, -0.76, -0.06] })] : []),
];

/** The light area on the front of the torso. It stands out, so its edge is clean. */
export const belly = (color, y, [w, h], z = -0.25) => part(shape.ball(1, 2), color, { at: [0, y, z], size: [w, h, 0.09] });

/** A flat star with five points. It looks to +z. */
export function star(size, depth) {
  const points = Array.from({ length: 10 }, (_, i) => {
    const r = i % 2 ? size * 0.45 : size, a = (i / 10) * Math.PI * 2;
    return new THREE.Vector2(Math.sin(a) * r, Math.cos(a) * r);
  });
  return new THREE.ExtrudeGeometry(new THREE.Shape(points), { depth, bevelEnabled: false });
}
