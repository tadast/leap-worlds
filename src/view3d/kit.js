// Small helpers to build low-poly shapes.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

/** All materials share these values. */
export const shared = { uTime: { value: 0 }, uBeat: { value: 0 }, uDistance: { value: 0 } };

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

/** Changes the place of each point of a shape in the shader. `phase` is different for each copy of the shape. */
function moving(key, uniforms, code, options) {
  const m = flat(options);
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, uniforms);
    s.vertexShader = s.vertexShader
      .replace('#include <common>', `#include <common>\nuniform float uTime, uBeat, uDistance; ${uniforms.uHide ? 'uniform vec3 uHide;' : ''}`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        #ifdef USE_INSTANCING
          vec3 place = instanceMatrix[3].xyz;
        #else
          vec3 place = modelMatrix[3].xyz * vec3(1.0, 1.0, 0.0);
        #endif
        float phase = fract(sin(dot(place, vec3(12.9, 78.2, 37.7))) * 437.5) * 6.28;
        ${code}`);
  };
  m.customProgramCacheKey = () => key;
  return m;
}

/** A material for shapes with wings. The points far from the middle go up and down. */
export const flying = (options) => moving('flying', shared, `
  transformed.y += max(0.0, abs(transformed.x) - 0.3) * sin(uTime * 11.0 + phase) * 0.75;
  transformed.xy += vec2(sin(uTime * 0.9 + phase), sin(uTime * 2.1 + phase * 2.0)) * 0.3;`, options);

/**
 * A material for shapes that come out of a hiding place. `hide` is the way to the hiding place.
 * They come out slowly and far in front of the explorer, so nothing appears suddenly.
 * They hide again beside the explorer, so nothing is large in front of the camera.
 */
export const peeking = (hide, options) => moving('peeking', { ...shared, uHide: { value: new THREE.Vector3(...hide) } }, `
  float ahead = -place.z - uDistance;
  float shown = 1.0 - smoothstep(24.0 + phase * 1.6, 36.0 + phase * 1.6, ahead);
  shown *= 1.0 - (1.0 - smoothstep(-3.5, 1.5, ahead)) * smoothstep(-30.0, -14.0, ahead);
  transformed *= shown * (1.0 + 0.2 * sin(shown * 3.14));
  transformed += uHide * (1.0 - shown);
  transformed.x += sin(uTime * 2.2 + phase + transformed.y * 1.4) * 0.12;
  transformed.y += sin(uTime * 2.8 + phase) * 0.1 + uBeat * 0.08;`, options);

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
