// The pumpkin bucket for trick or treat. It becomes full while the player collects candy.
import * as THREE from 'three';
import { flat, merge, mesh, part, shape } from './kit.js';

const ORANGE = 0xff8a1f, DARK = 0x3a1c2c;
const COLORS = [0xff4fa3, 0x35d0b8, 0xffd23f, 0x9b6bff, 0xf0384f, 0x2f9bff];

/** The handle is at 0, so the bucket hangs from the hand. */
export function createBucket() {
  const root = new THREE.Group();
  root.add(mesh(merge([
    ...Array.from({ length: 8 }, (_, i) => part(shape.ball(0.14, 1), i % 2 ? ORANGE : 0xf57812, { at: [Math.sin(i * 0.785) * 0.13, -0.42, Math.cos(i * 0.785) * 0.13], size: [1, 1.2, 1] })),
    part(shape.tube(0.2, 0.19, 0.05, 14), DARK, { at: [0, -0.29, 0] }),
    part(new THREE.TorusGeometry(0.19, 0.018, 5, 14, Math.PI), DARK, { at: [0, -0.27, 0], size: [1, 1.35, 1] }),
    // A face on each side, so the player sees it from behind too.
    ...[-1, 1].flatMap((z) => [
      ...[-1, 1].map((s) => part(shape.cone(0.045, 0.08, 3), DARK, { at: [s * 0.09, -0.38, z * 0.26], size: [1, 1, 0.5] })),
      part(new THREE.TorusGeometry(0.075, 0.018, 5, 10, Math.PI), DARK, { at: [0, -0.44, z * 0.27], turn: [0, 0, Math.PI] }),
    ]),
  ])));
  const material = flat({ roughness: 0.4 });
  const candy = COLORS.map((color, i) => {
    const m = mesh(merge([part(i % 2 ? shape.ball(0.075, 1) : shape.box(0.12, 0.12, 0.12), color), part(shape.box(0.2, 0.05, 0.05), 0xffffff)]), material);
    m.position.set(Math.sin(i * 2.4) * 0.09, -0.24 + i * 0.018, Math.cos(i * 2.4) * 0.09);
    m.rotation.set(i, i * 2, 0);
    root.add(m);
    return m;
  });
  root.userData.fill = (count) => candy.forEach((m, i) => { m.visible = i < count; });
  root.userData.fill(0);
  return root;
}
