// Short particle bursts and the small lights that float in the air.
import * as THREE from 'three';
import { shape, shared } from './kit.js';

const POOL = 320;
const PAPERS = 420, GRAPES = 90;
const PAPER_COLORS = [0xff4f8b, 0xffd23f, 0x35d0b8, 0x2f9bff, 0xa96bff, 0xff8a3d];

export function createEffects() {
  const root = new THREE.Group();
  const mesh = new THREE.InstancedMesh(shape.gem(0.16), new THREE.MeshBasicMaterial({ toneMapped: false }), POOL);
  mesh.frustumCulled = false;
  mesh.setColorAt(0, new THREE.Color());
  const bits = Array.from({ length: POOL }, () => ({ life: 0, p: new THREE.Vector3(), v: new THREE.Vector3() }));
  const o = new THREE.Object3D();
  let next = 0;
  root.add(mesh);

  // Confetti and grapes for the end of the game.
  const paper = new THREE.InstancedMesh(new THREE.BoxGeometry(0.26, 0.02, 0.16), new THREE.MeshStandardMaterial({ roughness: 0.6 }), PAPERS);
  const grape = new THREE.InstancedMesh(shape.ball(0.16, 1), new THREE.MeshStandardMaterial({ color: 0x8a3ffc, roughness: 0.35 }), GRAPES);
  const party = [];
  for (const [m, total] of [[paper, PAPERS], [grape, GRAPES]]) {
    m.frustumCulled = false;
    m.visible = false;
    root.add(m);
    for (let i = 0; i < total; i++) {
      if (m === paper) m.setColorAt(i, new THREE.Color(PAPER_COLORS[i % PAPER_COLORS.length]));
      party.push({ mesh: m, i, wait: 0, p: new THREE.Vector3(), v: new THREE.Vector3(), turn: Math.random() * 9 });
    }
  }
  let center = null;

  function moveParty(dt) {
    for (const b of party) {
      b.wait -= dt;
      if (b.wait <= 0) {
        b.v.y -= (b.mesh === paper ? 5 : 9) * dt;
        if (b.mesh === paper) { // the air makes the paper slow
          b.v.multiplyScalar(1 - 1.1 * dt);
          b.p.x += Math.sin(b.turn * 0.8) * dt * 0.8;
        }
        b.p.addScaledVector(b.v, dt);
        b.turn += dt * 6;
        if (b.p.y < 0.05) { // starts again from above
          b.p.set(center.x + (Math.random() - 0.5) * 18, 9 + Math.random() * 5, center.z + (Math.random() - 0.6) * 13);
          b.v.set(0, -0.5, 0);
        }
      }
      o.position.copy(b.p);
      o.rotation.set(b.turn, b.turn * 0.7, b.i);
      o.scale.setScalar(b.wait > 0 ? 0 : 1);
      o.updateMatrix();
      b.mesh.setMatrixAt(b.i, o.matrix);
    }
    paper.instanceMatrix.needsUpdate = grape.instanceMatrix.needsUpdate = true;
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
    /** Shoots confetti and grapes from both sides of the stage. */
    celebrate(at) {
      center = at.clone();
      paper.visible = grape.visible = true;
      for (const b of party) {
        const side = Math.random() < 0.5 ? -1 : 1;
        b.wait = Math.random() < 0.6 ? Math.random() * 0.35 : 1 + Math.random() * 0.4; // two shots
        b.p.set(center.x + side * 7.5, 0.6, center.z - 2 + Math.random() * 3);
        b.v.set(-side * (3 + Math.random() * 8), 8 + Math.random() * 8, (Math.random() - 0.5) * 7);
      }
    },
    clear() {
      center = null;
      paper.visible = grape.visible = false;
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
      if (center) moveParty(dt);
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
