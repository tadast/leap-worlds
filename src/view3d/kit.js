// Small helpers to build low-poly shapes.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

/** All materials share these values. */
export const shared = { uTime: { value: 0 }, uBeat: { value: 0 } };

export function random(seed) {
  let s = seed;
  return (a = 0, b = 1) => { s = (s * 16807) % 2147483647; return a + (b - a) * (s / 2147483647); };
}

/** Gives one color to a shape and moves it. The result can join other shapes in `merge`. */
export function part(geometry, color, { at = [0, 0, 0], turn = [0, 0, 0], order = 'XYZ', size = [1, 1, 1] } = {}) {
  const g = geometry.index ? geometry.toNonIndexed() : geometry;
  g.scale(...size).applyMatrix4(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(...turn, order))).translate(...at);
  g.deleteAttribute('uv');
  const c = new THREE.Color(color);
  const colors = new Float32Array(g.attributes.position.count * 3);
  for (let i = 0; i < colors.length; i += 3) c.toArray(colors, i);
  g.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  return g;
}
export const merge = (parts) => mergeGeometries(parts);

export const shape = {
  box: (w, h, d) => new THREE.BoxGeometry(w, h, d),
  ball: (r, detail = 1) => new THREE.IcosahedronGeometry(r, detail),
  rock: (r) => new THREE.DodecahedronGeometry(r, 0),
  cone: (r, h, n = 6) => new THREE.ConeGeometry(r, h, n),
  tube: (r1, r2, h, n = 8) => new THREE.CylinderGeometry(r1, r2, h, n),
  gem: (r) => new THREE.OctahedronGeometry(r, 0),
  pill: (r, l) => new THREE.CapsuleGeometry(r, l, 4, 10),
};

export const flat = (options = {}) => new THREE.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: 0.85, ...options });

export const glow = (color, power) => new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: power, flatShading: true });

const solid = flat();
export function mesh(geometry, material = solid) {
  const m = new THREE.Mesh(geometry, material);
  m.castShadow = m.receiveShadow = true;
  return m;
}

/** A material for shapes that stretch on each beat. */
export function dancing(amount, options) {
  const m = flat(options);
  m.onBeforeCompile = (s) => {
    s.uniforms.uBeat = shared.uBeat;
    s.uniforms.uAmount = { value: amount };
    s.vertexShader = s.vertexShader
      .replace('#include <common>', '#include <common>\nuniform float uBeat; uniform float uAmount;')
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        transformed.y *= 1.0 + uAmount * uBeat;
        transformed.xz *= 1.0 - uAmount * 0.4 * uBeat;`);
  };
  m.customProgramCacheKey = () => 'dancing';
  return m;
}

const CHUNK = 40;

/**
 * Makes many copies of one shape. `place(i)` gives { x, y, z, s, turn, color }.
 * The copies are in groups of 40 units along the track, so the GPU can skip the groups that are far away.
 */
export function scatter(geometry, material, count, place, { shadow = true } = {}) {
  const groups = new Map();
  for (let i = 0; i < count; i++) {
    const p = { x: 0, y: 0, z: 0, s: 1, turn: [0, 0, 0], color: 0xffffff, ...place(i) };
    const key = Math.floor(p.z / CHUNK);
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(p);
  }
  const root = new THREE.Group();
  const o = new THREE.Object3D();
  const c = new THREE.Color();
  for (const [key, places] of groups) {
    const mesh = new THREE.InstancedMesh(geometry, material, places.length);
    places.forEach(({ x, y, z, s, turn, color }, i) => {
      o.position.set(x, y, z);
      o.rotation.set(...turn);
      if (Array.isArray(s)) o.scale.set(...s); else o.scale.setScalar(s);
      o.updateMatrix();
      mesh.setMatrixAt(i, o.matrix);
      mesh.setColorAt(i, c.set(color));
    });
    mesh.castShadow = shadow;
    mesh.receiveShadow = true;
    mesh.userData.middle = -(key + 0.5) * CHUNK; // the distance along the track
    root.add(mesh);
  }
  return root;
}

export const damp = (from, to, rate, dt) => from + (to - from) * (1 - Math.exp(-rate * dt));
