// Short particle bursts, the things that fall at the end of the game, and the small lights that float in the air.
import * as THREE from 'three';
import { merge, part, shape, shared } from './kit.js';

const POOL = 320;
const PAPER_COLORS = [0xff4f8b, 0xffd23f, 0x35d0b8, 0x2f9bff, 0xa96bff, 0xff8a3d];

/** A ribbon that curls around its own axis. */
function ribbon() {
  const points = Array.from({ length: 26 }, (_, i) => new THREE.Vector3(Math.cos(i * 0.62) * 0.2, i * 0.062 - 0.8, Math.sin(i * 0.62) * 0.2));
  return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points), 52, 0.05, 4);
}
const balloon = () => merge([
  part(shape.ball(0.5, 2), 0xffffff, { size: [1, 1.18, 1] }), part(shape.cone(0.1, 0.14, 6), 0xffffff, { at: [0, -0.62, 0] }), part(shape.box(0.025, 1.1, 0.025), 0xffffff, { at: [0, -1.2, 0] }),
]);

/**
 * The things for the party at the end. `pull` is the gravity, and `drag` is the force of the air. `back` is the smallest
 * distance behind the explorer: the camera is in front, so a large thing must not come near it.
 */
const PARTIES = {
  grape: { cannons: true, things: [
    { geometry: () => new THREE.BoxGeometry(0.26, 0.02, 0.16), count: 420, colors: PAPER_COLORS, pull: 5, drag: 1.1, sway: 0.8, spin: 1 },
    { geometry: () => shape.ball(0.16, 1), count: 90, colors: [0x8a3ffc], roughness: 0.35, pull: 9, drag: 0, sway: 0, spin: 1 },
  ] },
  birthday: { things: [
    { geometry: () => shape.tube(0.045, 0.045, 0.26, 6), count: 420, colors: [...PAPER_COLORS, 0xffffff], pull: 5, drag: 1, sway: 0.4, spin: 1 },
    { geometry: ribbon, count: 60, colors: PAPER_COLORS, roughness: 0.4, pull: 4, drag: 1.7, sway: 1, spin: 0.3, back: -1 },
    { geometry: balloon, count: 34, colors: [0xff4f8b, 0xffd23f, 0x35d0b8, 0x2f9bff, 0xa96bff], roughness: 0.3, painted: true, pull: 2.4, drag: 1.7, sway: 0.7, spin: 0, back: 1.5 },
  ] },
};

export function createEffects() {
  const root = new THREE.Group();
  const mesh = new THREE.InstancedMesh(shape.gem(0.16), new THREE.MeshBasicMaterial({ toneMapped: false }), POOL);
  mesh.frustumCulled = false;
  mesh.setColorAt(0, new THREE.Color());
  const bits = Array.from({ length: POOL }, () => ({ life: 0, p: new THREE.Vector3(), v: new THREE.Vector3() }));
  const o = new THREE.Object3D();
  let next = 0;
  root.add(mesh);

  // The things of a party appear at the end of the game. Each party is built when a world needs it for the first time.
  const parties = {};
  let party = null, center = null;

  function createParty({ cannons = false, things }) {
    const group = new THREE.Group();
    const bodies = things.flatMap((thing) => {
      const { geometry, count: total, colors, roughness = 0.6, painted = false } = thing;
      const m = new THREE.InstancedMesh(geometry(), new THREE.MeshStandardMaterial({ roughness, vertexColors: painted }), total);
      m.frustumCulled = false;
      group.add(m);
      return Array.from({ length: total }, (_, i) => {
        m.setColorAt(i, new THREE.Color(colors[i % colors.length]));
        return { mesh: m, thing, i, wait: 0, p: new THREE.Vector3(), v: new THREE.Vector3(), turn: Math.random() * 9 };
      });
    });
    group.visible = false;
    root.add(group);
    return { group, bodies, cannons };
  }

  /** Puts a thing above the stage. */
  function fromSky(b) {
    const { back } = b.thing;
    const z = back === undefined ? (Math.random() - 0.6) * 13 : back + Math.random() * 7;
    b.p.set(center.x + (Math.random() - 0.5) * 18, 9 + Math.random() * 5, center.z + z);
    b.v.set(0, -0.5, 0);
  }

  function moveParty(dt) {
    for (const b of party.bodies) {
      const { pull, drag, sway, spin } = b.thing;
      b.wait -= dt;
      if (b.wait <= 0) {
        b.v.y -= pull * dt;
        b.v.multiplyScalar(1 - drag * dt); // the air makes light things slow
        b.p.x += Math.sin(b.turn * 0.8) * dt * sway;
        b.p.addScaledVector(b.v, dt);
        b.turn += dt * (spin ? 6 * spin : 2);
        if (b.p.y < 0.05) fromSky(b);
      }
      o.position.copy(b.p);
      if (spin) o.rotation.set(b.turn, b.turn * 0.7, b.i); else o.rotation.set(0, b.i, Math.sin(b.turn * 0.8) * 0.18);
      o.scale.setScalar(b.wait > 0 ? 0 : 1);
      o.updateMatrix();
      b.mesh.setMatrixAt(b.i, o.matrix);
    }
    for (const m of party.group.children) m.instanceMatrix.needsUpdate = true;
  }

  const count = 420;
  const seeds = new Float32Array(count * 3).map(() => Math.random());
  const air = new THREE.BufferGeometry();
  air.setAttribute('position', new THREE.BufferAttribute(seeds, 3));
  const airMaterial = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    uniforms: { uTime: shared.uTime, uZ: { value: 0 }, uColor: { value: new THREE.Color() }, uRise: { value: 0.3 }, uSize: { value: 60 } },
    vertexShader: `uniform float uTime, uZ, uRise, uSize; varying float vA;
      void main() {
        vec3 p = position;
        float y = fract(p.y + uTime * uRise * (0.05 + 0.1 * p.x));
        float z = mod(p.z * 60.0 - uZ, 60.0);
        vec3 w = vec3((p.x - 0.5) * 46.0 + sin(uTime + p.z * 40.0), y * 14.0, uZ + 8.0 - 60.0 + z);
        vA = smoothstep(0.0, 0.1, y) * smoothstep(1.0, 0.7, y) * (0.5 + 0.5 * sin(uTime * 3.0 + p.x * 90.0));
        vec4 mv = viewMatrix * vec4(w, 1.0);
        gl_PointSize = uSize * (0.5 + p.x) / -mv.z;
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: `uniform vec3 uColor; varying float vA;
      void main() { float d = length(gl_PointCoord - 0.5); gl_FragColor = vec4(uColor * 1.6, vA * smoothstep(0.5, 0.1, d)); }`,
  });
  const points = new THREE.Points(air, airMaterial);
  points.frustumCulled = false;
  root.add(points);

  return {
    root,
    air: airMaterial.uniforms,
    /** Starts the party. Cannons shoot from both sides of the stage, or all the things fall from the sky. */
    celebrate(at, name = 'grape') {
      this.clear();
      center = at.clone();
      party = parties[name] ??= createParty(PARTIES[name]);
      party.group.visible = true;
      for (const b of party.bodies) {
        if (!party.cannons) { fromSky(b); b.wait = Math.random() * 4; continue; }
        const side = Math.random() < 0.5 ? -1 : 1;
        b.wait = Math.random() < 0.6 ? Math.random() * 0.35 : 1 + Math.random() * 0.4; // two shots
        b.p.set(center.x + side * 7.5, 0.6, center.z - 2 + Math.random() * 3);
        b.v.set(-side * (3 + Math.random() * 8), 8 + Math.random() * 8, (Math.random() - 0.5) * 7);
      }
    },
    clear() {
      if (party) party.group.visible = false;
      party = null;
    },
    burst(at, color, n, speed) {
      const c = new THREE.Color(color).multiplyScalar(1.7);
      for (let i = 0; i < n; i++) {
        const b = bits[next];
        b.life = 0.7 + Math.random() * 0.4;
        b.p.copy(at);
        b.v.set(Math.random() - 0.5, Math.random() * 0.9 + 0.2, Math.random() - 0.7).normalize().multiplyScalar(speed * (0.5 + Math.random()));
        b.v.z -= 9; // the burst moves with the explorer
        mesh.setColorAt(next, c);
        next = (next + 1) % POOL;
      }
      mesh.instanceColor.needsUpdate = true;
    },
    update(dt, z) {
      airMaterial.uniforms.uZ.value = z;
      if (party) moveParty(dt);
      bits.forEach((b, i) => {
        b.life = Math.max(0, b.life - dt);
        if (b.life > 0) { b.v.y -= 9 * dt; b.p.addScaledVector(b.v, dt); }
        o.position.copy(b.p);
        o.rotation.set(b.life * 9, b.life * 7, 0);
        o.scale.setScalar(Math.min(1, b.life * 2));
        o.updateMatrix();
        mesh.setMatrixAt(i, o.matrix);
      });
      mesh.instanceMatrix.needsUpdate = true;
    },
  };
}
