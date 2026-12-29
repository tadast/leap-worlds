// The parts that all the worlds share.
import * as THREE from 'three';
import { dancing, flat, merge, part, random, scatter, shape } from '../kit.js';

export const HALF = Math.PI / 2;
export const caveRock = new THREE.MeshStandardMaterial({ roughness: 1, flatShading: true });

export const critter = merge([
  part(shape.ball(0.7, 1), 0xffffff, { at: [0, 0.75, 0], size: [1, 1.1, 0.9] }),
  part(shape.ball(0.42, 1), 0xfff4dd, { at: [0, 0.65, 0.33], size: [1, 1.1, 0.8] }),
  part(shape.ball(0.55, 1), 0xffffff, { at: [0, 1.7, 0] }),
  part(shape.ball(0.24, 1), 0xffffff, { at: [-0.45, 2.1, 0] }),
  part(shape.ball(0.24, 1), 0xffffff, { at: [0.45, 2.1, 0] }),
  part(shape.ball(0.1, 1), 0x181818, { at: [-0.2, 1.78, 0.48] }),
  part(shape.ball(0.1, 1), 0x181818, { at: [0.2, 1.78, 0.48] }),
  part(shape.ball(0.2, 1), 0xfff4dd, { at: [0, 1.55, 0.44], size: [1.2, 0.8, 0.8] }),
  part(shape.ball(0.07, 0), 0x181818, { at: [0, 1.62, 0.6] }),
  part(shape.pill(0.13, 0.5), 0xffffff, { at: [-0.75, 1.45, 0.05], turn: [0, 0, 0.7] }),
  part(shape.pill(0.13, 0.5), 0xffffff, { at: [0.75, 1.45, 0.05], turn: [0, 0, -0.7] }),
]);

/** Gives the tools that a world needs to put its scenery along the track. */
export function createBuilder(world, track, seed) {
  const root = new THREE.Group();
  const far = new THREE.Group(); // moves with the explorer, for things in the sky
  root.add(far);
  const rnd = random(seed);
  const add = (...m) => root.add(...m);
  const { stage } = track;
  return {
    root, far, rnd, add, stage,
    end: stage + 130, // the scenery stops here
    range: Object.fromEntries(world.sections.map((s) => [s.id, track.sectionRange(s)])),
    side: (min, max) => (rnd() < 0.5 ? -1 : 1) * rnd(min, max),
    along: (from, to) => -rnd(from, to),
    /** A long flat block. Its top is at the height `top`. */
    slab(color, from, to, width, top, x = 0, roughness = 1) {
      const m = new THREE.Mesh(new THREE.BoxGeometry(width, 2, to - from), new THREE.MeshStandardMaterial({ color, roughness }));
      m.position.set(x, top - 1, -(from + to) / 2);
      m.receiveShadow = true;
      return m;
    },
    /** Tiles in three lanes. They move past the explorer, so they show the speed and the lanes. */
    tiles: (from, to, step, size, colors, top, roughness = 0.95) => scatter(shape.box(1, 1, 1), new THREE.MeshStandardMaterial({ roughness, flatShading: true }), Math.floor((to - from) / step) * 3, (i) => ({
      x: (i % 3 - 1) * 3, y: top - size[1] / 2 + rnd(-0.02, 0.02), z: -(from + (Math.floor(i / 3) + 0.5) * step),
      s: size, turn: [0, rnd(-0.015, 0.015), 0], color: colors[(Math.floor(i / 3) + i) % colors.length],
    }), { shadow: false }),
    /** The finale: a round stage and guests that dance on both sides. The track and the camera stay free. `guest` is one shape or a list. */
    party({ floor, ring, guest = critter, crowd = 14, colors }) {
      const disc = new THREE.Mesh(new THREE.CylinderGeometry(9.5, 10.5, 0.5, 28), new THREE.MeshStandardMaterial({ color: floor, roughness: 0.8 }));
      disc.position.set(0, -0.22, -stage);
      disc.receiveShadow = true;
      const edge = new THREE.Mesh(new THREE.TorusGeometry(8.6, 0.14, 6, 48).rotateX(HALF), new THREE.MeshStandardMaterial({ color: ring, emissive: ring, emissiveIntensity: 1.6 }));
      edge.position.set(0, 0.06, -stage);
      const guests = [guest].flat(), step = guests.length;
      add(disc, edge, ...guests.map((shape, k) => scatter(shape, dancing(0.22), Math.ceil((crowd - k) / step), (n) => {
        const i = n * step + k;
        const a = (i % 2 ? 1 : -1) * (0.75 + Math.floor(i / 2) * (1.2 / (crowd / 2 - 1)));
        const x = Math.sin(a) * 7, z = Math.cos(a) * 7;
        return { x, y: 0, z: -stage + z, s: 1 + (i % 3) * 0.12, turn: [0, Math.atan2(-x, -z), 0], color: colors[(n + k) % colors.length] };
      })));
    },
  };
}

/** A flat picture with a symbol, for signs. */
const signs = new Map();
export function sign(text, color, { width = 256, height = 256, ink = '#fff', glow = 0.55 } = {}) {
  const key = text + color + width;
  if (signs.has(key)) return signs.get(key);
  const canvas = Object.assign(document.createElement('canvas'), { width, height });
  const c = canvas.getContext('2d');
  c.fillStyle = `#${color.toString(16).padStart(6, '0')}`;
  c.fillRect(0, 0, width, height);
  c.fillStyle = ink;
  c.font = `900 ${height * 0.66}px system-ui, sans-serif`;
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  c.fillText(text, width / 2, height * 0.54, width * 0.92);
  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 4;
  const material = new THREE.MeshStandardMaterial({ map, emissiveMap: map, emissive: 0xffffff, emissiveIntensity: glow, roughness: 0.7 });
  signs.set(key, material);
  return material;
}
