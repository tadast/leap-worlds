// Lava Jungle: a jungle path, a river, caves, and a volcano. The explorer runs.
import * as THREE from 'three';
import { dancing, flat, glow, merge, mesh, part, scatter, shape, shared } from '../kit.js';
import { caveRock, HALF } from './common.js';

export const sky = {
  intro: { top: 0x2f9be8, low: 0xd9f4c4, fog: 0xbfe8c0, near: 45, far: 125, hemi: [0xe8fbff, 0x4f9a4a, 1.9], sun: [0xfff0c8, 2.6], lamp: 0, air: [0xfff3a0, 0.3, 90] },
  river: { top: 0x1e86dd, low: 0xc6f1f7, fog: 0xaee3ee, near: 45, far: 125, hemi: [0xeafcff, 0x3b8fa0, 1.9], sun: [0xfff4d6, 2.7], lamp: 0, air: [0xffffff, 0.25, 80] },
  caves: { top: 0x0d0822, low: 0x2f1c5c, fog: 0x2a1a52, near: 20, far: 90, hemi: [0x9b86ff, 0x3a2470, 1.5], sun: [0xb9a6ff, 0.9], lamp: 22, air: [0x7dfcff, 0.35, 130] },
  volcano: { top: 0x2a0712, low: 0xff6a2a, fog: 0x8f2b1a, near: 35, far: 120, hemi: [0xffd2b8, 0x8a3a24, 1.7], sun: [0xffb27a, 2.1], lamp: 6, air: [0xff8a2a, 1.8, 130] },
  finale: { top: 0x3b3fa8, low: 0xffc26b, fog: 0xffc487, near: 50, far: 140, hemi: [0xfff0d8, 0x6a9a4a, 1.8], sun: [0xffd89a, 2.8], lamp: 0, air: [0xffe27a, 0.7, 140] },
};

const leaves = dancing(0.07);
const fire = glow(0xff8a1a, 1.7);
const ember = glow(0xffa51e, 1.6);

function shapes() {
  const leaf = (a, color) => part(shape.cone(0.5, 3.2, 4), color, { at: [Math.sin(a) * 1.4 + 0.2, 5.15, Math.cos(a) * 1.4], turn: [HALF + 0.38, a, 0], order: 'YXZ', size: [1, 1, 0.3] });
  const palm = merge([
    ...[0, 1, 2, 3].map((i) => part(shape.tube(0.24 - i * 0.02, 0.3 - i * 0.02, 1.4, 6), i % 2 ? 0x9a6a3c : 0x85582f, { at: [Math.sin(i * 0.5) * 0.25, 0.7 + i * 1.35, 0] })),
    ...[0, 1, 2, 3, 4, 5, 6].map((i) => leaf((i / 7) * Math.PI * 2, i % 2 ? 0x37b24d : 0x2b9440)),
    ...[0, 2, 4].map((a) => part(shape.ball(0.24), 0x6b4423, { at: [Math.sin(a) * 0.3, 5.05, Math.cos(a) * 0.3] })),
  ]);
  const tree = merge([
    part(shape.tube(0.35, 0.55, 4, 7), 0x7a4e2b, { at: [0, 2, 0] }),
    part(shape.ball(1.9), 0x2f9e44, { at: [0, 5, 0], size: [1.1, 0.8, 1.1] }),
    part(shape.ball(1.4), 0x46b957, { at: [1.1, 4.3, 0.5], size: [1, 0.8, 1] }),
    part(shape.ball(1.3), 0x268a3b, { at: [-1.1, 4.4, -0.3], size: [1, 0.8, 1] }),
    part(shape.ball(1.1), 0x5cc96a, { at: [0.1, 6.1, 0.2], size: [1, 0.8, 1] }),
  ]);
  const fern = merge([0, 1, 2, 3, 4, 5].map((i) => {
    const a = (i / 6) * Math.PI * 2;
    return part(shape.cone(0.2, 1.4, 4), i % 2 ? 0x4cc05a : 0x34a047, { at: [Math.sin(a) * 0.45, 0.5, Math.cos(a) * 0.45], turn: [0.75, a, 0], order: 'YXZ', size: [1, 1, 0.4] });
  }));
  const flower = merge([
    part(shape.tube(0.04, 0.05, 0.8, 5), 0x3c9a45, { at: [0, 0.4, 0] }),
    ...[0, 1, 2, 3, 4].map((i) => part(shape.ball(0.2, 0), 0xffffff, { at: [Math.sin(i * 1.257) * 0.22, 0.85, Math.cos(i * 1.257) * 0.22], size: [1, 0.6, 1] })),
    part(shape.ball(0.14, 0), 0xffd43b, { at: [0, 0.92, 0] }),
  ]);
  const lily = merge([
    part(shape.tube(1, 1, 0.08, 9), 0x3fae5a),
    part(shape.cone(0.3, 0.5, 5), 0xff9ecb, { at: [0.2, 0.25, 0.1] }),
  ]);
  const mushroom = merge([
    part(shape.tube(0.22, 0.32, 1.5, 7), 0xe9dcff, { at: [0, 0.75, 0] }),
    part(shape.ball(0.95), 0xffffff, { at: [0, 1.5, 0], size: [1, 0.6, 1] }),
  ]);
  const crystal = merge([
    part(shape.gem(0.5), 0xffffff, { at: [0, 1.2, 0], size: [1, 2.6, 1] }),
    part(shape.gem(0.36), 0xffffff, { at: [0.55, 0.7, 0.1], turn: [0, 0, -0.45], size: [1, 2.3, 1] }),
    part(shape.gem(0.3), 0xffffff, { at: [-0.5, 0.55, 0.2], turn: [0, 0, 0.5], size: [1, 2.2, 1] }),
  ]);
  return { palm, tree, fern, flower, lily, mushroom, crystal };
}

/** Water or lava with small waves. */
export function liquid(kind, from, to) {
  const lava = kind === 'lava';
  const geometry = new THREE.PlaneGeometry(130, to - from, 44, Math.round((to - from) / 3)).rotateX(-HALF);
  const material = new THREE.MeshStandardMaterial(lava
    ? { color: 0x2a0a06, emissive: 0xffffff, roughness: 0.9, flatShading: true }
    : { color: 0x1fa3c9, roughness: 0.18, metalness: 0.1, flatShading: true });
  material.onBeforeCompile = (s) => {
    s.uniforms.uTime = shared.uTime;
    s.vertexShader = s.vertexShader
      .replace('#include <common>', '#include <common>\nuniform float uTime; varying vec2 vPlace;')
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        vPlace = (modelMatrix * vec4(position, 1.0)).xz;
        transformed.y += sin(vPlace.x * 0.6 + uTime * 1.4) * 0.14 + sin(vPlace.y * 0.5 - uTime * 1.1 + vPlace.x * 0.3) * 0.16;`);
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', '#include <common>\nuniform float uTime; varying vec2 vPlace;')
      .replace('#include <emissivemap_fragment>', lava
        ? `float flow = sin(vPlace.x * 0.8 + uTime * 0.6 + sin(vPlace.y * 0.5)) * sin(vPlace.y * 0.6 - uTime * 0.9 + sin(vPlace.x * 0.7));
           totalEmissiveRadiance = mix(vec3(0.22, 0.015, 0.0), mix(vec3(0.95, 0.12, 0.0), vec3(1.25, 0.62, 0.04), smoothstep(0.15, 0.85, flow)), smoothstep(-0.35, 0.2, flow));`
        : `float foam = sin(vPlace.x * 1.3 + uTime) * sin(vPlace.y * 1.1 - uTime * 1.3);
           diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.75, 0.97, 1.0), 0.55 * smoothstep(0.72, 0.9, foam));`);
  };
  material.customProgramCacheKey = () => `liquid-${kind}`;
  const mesh = new THREE.Mesh(geometry, material);
  mesh.position.set(0, -0.75, -(from + to) / 2);
  mesh.receiveShadow = !lava;
  return mesh;
}

export function build({ add, slab, tiles, side, along, rnd, range, stage, end, party }) {
  const [riverFrom, riverTo] = range.river, [caveFrom, caveTo] = range.caves, [lavaFrom, lavaTo] = range.volcano;
  const finaleFrom = range.finale[0];
  const g = shapes();

  // Jungle: the start and the finale.
  const jungle = (from, to, trees) => {
    const near = (min, max) => {
      const z = along(from, to);
      const free = Math.abs(z + stage) < 14 ? 13 : min; // no plants on the stage
      return { x: side(Math.max(min, free), Math.max(max, free + 8)), z, turn: [0, rnd(0, 6.3), 0] };
    };
    add(
      slab(0x5bb548, from, to, 130, -0.12),
      tiles(from, to, 3, [2.8, 0.3, 2.8], [0xd9b27a, 0xcfa56b, 0xe2bf8b], 0),
      scatter(g.palm, leaves, trees, () => ({ ...near(8, 40), s: rnd(0.9, 1.6) })),
      scatter(g.tree, leaves, trees, () => ({ ...near(11, 46), s: rnd(1, 1.9) })),
      scatter(g.fern, leaves, trees * 3, () => ({ ...near(5.8, 26), s: rnd(0.7, 1.6) }), { shadow: false }),
      scatter(g.flower, leaves, trees * 3, () => ({ ...near(5.4, 18), s: rnd(0.8, 1.5), color: [0xff6b9d, 0xffd43b, 0xffffff, 0xff8a3d, 0xb58cff][Math.floor(rnd(0, 5))] }), { shadow: false }),
      scatter(shape.rock(0.8).toNonIndexed(), new THREE.MeshStandardMaterial({ roughness: 1, flatShading: true }), trees, () => ({ ...near(6.5, 30), s: rnd(0.4, 1.3), color: 0x9aa59a })),
    );
  };
  jungle(-60, riverFrom, 70);
  jungle(finaleFrom, end, 80);

  // River: a wooden bridge between two green banks.
  const bank = () => ({ x: side(21, 48), z: along(riverFrom, riverTo), turn: [0, rnd(0, 6.3), 0] });
  add(
    liquid('water', riverFrom, riverTo),
    slab(0x58b04a, riverFrom, riverTo, 46, 0, -42),
    slab(0x58b04a, riverFrom, riverTo, 46, 0, 42),
    tiles(riverFrom, riverTo, 1.5, [2.86, 0.3, 1.3], [0xb97f4a, 0xa86f3d, 0xc58d57], 0),
    scatter(shape.tube(0.16, 0.16, 2.4, 7), new THREE.MeshStandardMaterial({ roughness: 1 }), 96, (i) => ({ x: i % 2 ? 4.8 : -4.8, y: 0.1, z: -(riverFrom + 3 + Math.floor(i / 2) * 6), color: 0x7a4e2b })),
    scatter(g.palm, leaves, 90, () => ({ ...bank(), s: rnd(1, 1.7) })),
    scatter(g.tree, leaves, 90, () => ({ ...bank(), s: rnd(1.1, 2) })),
    scatter(g.fern, leaves, 120, () => ({ x: side(19.5, 24), z: along(riverFrom, riverTo), s: rnd(1, 2) }), { shadow: false }),
    scatter(g.lily, leaves, 130, () => ({ x: side(6.8, 18), y: -0.5, z: along(riverFrom, riverTo), s: rnd(0.6, 1.3), turn: [0, rnd(0, 6), 0] }), { shadow: false }),
    scatter(shape.rock(1).toNonIndexed(), new THREE.MeshStandardMaterial({ roughness: 1, flatShading: true }), 60, () => ({ x: side(8, 18), y: -0.5, z: along(riverFrom, riverTo), s: rnd(0.5, 1.5), turn: [rnd(0, 3), rnd(0, 3), 0], color: 0x8fa3a8 })),
  );

  // Caves: a tunnel of rock with crystals and mushrooms that shine.
  const neon = [0x39e6ff, 0xff5fd2, 0x8dff6a, 0xffc93c];
  const shine = (color, power) => { const m = dancing(0.12, { emissive: color, emissiveIntensity: power }); m.vertexColors = false; m.color.set(color); return m; };
  add(
    slab(0x2c1f52, caveFrom, caveTo, 130, -0.12),
    tiles(caveFrom, caveTo, 3, [2.8, 0.3, 2.8], [0x5a4a92, 0x4d3f82, 0x6656a3], 0),
    scatter(shape.rock(1).toNonIndexed(), caveRock, 260, () => { const h = rnd(3, 8); return { x: side(14, 24), y: h * 0.4, z: along(caveFrom, caveTo), s: [rnd(3, 6), h, rnd(3, 6)], turn: [0, rnd(0, 3), 0], color: rnd() < 0.5 ? 0x46357c : 0x392a68 }; }),
    scatter(shape.cone(1, 1, 6).toNonIndexed(), caveRock, 190, () => { const h = rnd(3, 8); return { x: rnd(-15, 15), y: 15 - h / 2, z: along(caveFrom, caveTo), s: [rnd(0.6, 1.5), h, rnd(0.6, 1.5)], turn: [Math.PI, 0, 0], color: 0x4b3a86 }; }, { shadow: false }),
    // Arches of rock above the track, one for each bar.
    scatter(shape.rock(1).toNonIndexed(), caveRock, 12 * 11, (i) => { const a = ((i % 11) / 10) * Math.PI; return { x: Math.cos(a) * 13, y: Math.sin(a) * 11, z: -(caveFrom + 8 + Math.floor(i / 11) * 24) + rnd(-1, 1), s: rnd(2, 3), turn: [rnd(0, 3), rnd(0, 3), 0], color: 0x54419a }; }, { shadow: false }),
    ...neon.map((color) => scatter(g.crystal, shine(color, 0.95), 34, () => ({ x: side(6.8, 14), z: along(caveFrom, caveTo), s: rnd(0.6, 1.8), turn: [0, rnd(0, 6), rnd(-0.2, 0.2)] }), { shadow: false })),
    ...neon.slice(0, 2).map((color) => scatter(g.mushroom, shine(color, 0.55), 26, () => ({ x: side(6.5, 12), z: along(caveFrom, caveTo), s: rnd(0.5, 1.5) }))),
  );

  // Volcano: a stone road in a lake of lava.
  const cone = merge([
    part(shape.tube(4.5, 20, 26, 9), 0x3a2224, { at: [0, 12, 0] }),
    part(shape.tube(4.8, 6.4, 3, 9), 0x59302c, { at: [0, 24, 0] }),
  ]);
  const crater = merge([
    part(shape.ball(4.2), 0xffffff, { at: [0, 25.5, 0], size: [1, 0.35, 1] }),
    part(shape.box(1.2, 16, 0.6), 0xffffff, { at: [3, 17, 8.8], turn: [-0.55, 0, 0.1] }),
    part(shape.box(0.9, 11, 0.6), 0xffffff, { at: [-3.2, 19, 7.6], turn: [-0.55, 0, -0.1] }),
  ]);
  const hot = new THREE.MeshStandardMaterial({ color: 0x401000, emissive: 0xff7a10, emissiveIntensity: 1.3 });
  const peak = (i) => ({ x: i % 2 ? 44 : -44, y: -2, z: -(lavaFrom + 30 + i * 40), s: 1 + (i % 3) * 0.2 });
  const lavaTiles = [0x7a6a78, 0x6a5b6a, 0x877686];
  add(
    liquid('lava', lavaFrom, lavaTo),
    tiles(lavaFrom, lavaTo, 3, [2.8, 0.9, 2.8], lavaTiles, 0),
    scatter(cone, flat(), 7, peak, { shadow: false }),
    scatter(crater, hot, 7, peak, { shadow: false }),
    scatter(shape.cone(1, 1, 5).toNonIndexed(), caveRock, 150, () => { const h = rnd(1.5, 7); return { x: side(8, 34), y: h / 2 - 1, z: along(lavaFrom, lavaTo), s: [rnd(0.8, 2), h, rnd(0.8, 2)], turn: [rnd(-0.15, 0.15), rnd(0, 3), rnd(-0.15, 0.15)], color: rnd() < 0.5 ? 0x3d2a2e : 0x523438 }; }),
    scatter(shape.rock(1).toNonIndexed(), caveRock, 80, () => ({ x: side(6.8, 16), y: -0.5, z: along(lavaFrom, lavaTo), s: rnd(0.5, 1.6), turn: [rnd(0, 3), rnd(0, 3), 0], color: 0x4a3236 })),
  );

  party({ floor: 0xffd877, ring: 0xff5aa8, colors: [0xff8a3d, 0x8f6bff, 0x3ec6e0, 0xff6b9d, 0x9bdc4f, 0xffc93c] });
}

/** The obstacles. `lane` stands in one lane. `jump` and `duck` go across the full track. */
export function createBlockers() {
  // The crocodile looks at the explorer (+z).
  const GREEN = 0x3fa34d, DARK = 0x2c7a3a;
  const teeth = (y, down) => [-0.42, -0.14, 0.14, 0.42].map((x) => part(shape.cone(0.08, 0.2, 4), 0xffffff, { at: [x, y, 1.28], turn: [down ? Math.PI : 0, 0, 0] }));
  const crocBody = merge([
    part(shape.box(1.5, 0.6, 2), GREEN, { at: [0, 0.4, -1] }),
    part(shape.box(1.2, 0.3, 1.4), DARK, { at: [0, 0.3, 0.65] }),
    part(shape.box(1.02, 0.06, 1.2), 0xf08a9a, { at: [0, 0.47, 0.65] }),
    part(shape.cone(0.5, 1.8, 4), GREEN, { at: [0, 0.4, -2.8], turn: [-HALF, HALF / 2, 0] }),
    ...[-0.4, -1, -1.6].map((z) => part(shape.cone(0.18, 0.32, 4), DARK, { at: [0, 0.82, z] })),
    ...[[-0.85, -0.3], [0.85, -0.3], [-0.85, -1.6], [0.85, -1.6]].map(([x, z]) => part(shape.box(0.4, 0.3, 0.5), DARK, { at: [x, 0.15, z] })),
    ...teeth(0.56, false),
  ]);
  const crocJaw = merge([
    part(shape.box(1.2, 0.3, 1.4), GREEN, { at: [0, 0.12, 0.65] }),
    ...teeth(-0.1, true),
    ...[-0.36, 0.36].flatMap((x) => [
      part(shape.ball(0.25, 1), 0xffffff, { at: [x, 0.42, 0] }),
      part(shape.ball(0.12, 1), 0x161616, { at: [x, 0.46, 0.18] }),
    ]),
    ...[-0.2, 0.2].map((x) => part(shape.ball(0.08, 0), DARK, { at: [x, 0.3, 1.2] })),
  ]);
  function crocodile() {
    const g = new THREE.Group();
    const jaw = mesh(crocJaw);
    jaw.position.y = 0.6;
    g.add(mesh(crocBody), jaw);
    g.scale.setScalar(1.12);
    g.userData.dance = (beat) => { jaw.rotation.x = -0.18 - 0.5 * beat; };
    return g;
  }

  const golemBody = merge([
    part(shape.rock(1.15), 0x6d7596, { at: [0, 1.05, 0], size: [1, 1, 0.9] }),
    part(shape.rock(0.42), 0x838cb0, { at: [-1.15, 0.8, 0.2] }),
    part(shape.rock(0.42), 0x838cb0, { at: [1.15, 0.8, 0.2] }),
    part(shape.rock(0.38), 0x565d7a, { at: [-0.5, 0.2, 0.3] }),
    part(shape.rock(0.38), 0x565d7a, { at: [0.5, 0.2, 0.3] }),
  ]);
  const golemGlow = merge([
    part(shape.ball(0.17, 1), 0xffffff, { at: [-0.36, 1.35, 0.92] }),
    part(shape.ball(0.17, 1), 0xffffff, { at: [0.36, 1.35, 0.92] }),
    part(shape.box(0.7, 0.12, 0.12), 0xffffff, { at: [0, 0.92, 1.02] }),
    part(shape.box(0.09, 0.5, 0.09), 0xffffff, { at: [0.72, 1.6, 0.45], turn: [0, 0, 0.6] }),
  ]);
  function golem() {
    const g = new THREE.Group();
    g.add(mesh(golemBody), mesh(golemGlow, ember));
    g.userData.dance = (beat) => { g.scale.set(1 + beat * 0.08, 1 - beat * 0.12, 1); };
    return g;
  }

  const logGeometry = merge([
    part(shape.tube(0.46, 0.5, 9.4, 9), 0x8a5a33, { at: [0, 0.48, 0], turn: [0, 0, HALF] }),
    part(shape.tube(0.38, 0.38, 9.5, 9), 0xe0b77f, { at: [0, 0.48, 0], turn: [0, 0, HALF] }),
    ...[-3.4, -1.2, 0.9, 3.1].map((x, i) => part(shape.ball(0.42, 1), 0x5fbf4a, { at: [x, 0.86, i % 2 ? 0.1 : -0.1], size: [1.5, 0.45, 1] })),
    ...[-2.2, 2.1].flatMap((x) => [
      part(shape.tube(0.07, 0.09, 0.3, 6), 0xfff2dc, { at: [x, 1.05, 0.1] }),
      part(shape.cone(0.24, 0.24, 8), 0xff4d5e, { at: [x, 1.28, 0.1] }),
    ]),
  ]);
  const flameGeometry = part(shape.cone(0.3, 0.9, 5), 0xffffff, { at: [0, 0.45, 0] });
  function log(burning) {
    const g = new THREE.Group();
    g.add(mesh(logGeometry));
    const flames = burning ? [-3.8, -2.6, -1.3, 0, 1.3, 2.6, 3.8].map((x) => {
      const f = mesh(flameGeometry, fire);
      f.position.set(x, 0.75, 0);
      f.castShadow = false;
      g.add(f);
      return f;
    }) : [];
    g.userData.dance = (beat, now) => flames.forEach((f, i) => f.scale.set(1, 0.7 + 0.3 * Math.sin(now * 11 + i * 2) + beat * 0.5, 1));
    return g;
  }

  const beam = (rock, top) => merge([
    part(shape.box(10.8, 0.95, 1), rock, { at: [0, 2.2, 0] }),
    part(shape.box(1.1, 2.8, 1.2), rock, { at: [-5.2, 1.4, 0] }),
    part(shape.box(1.1, 2.8, 1.2), rock, { at: [5.2, 1.4, 0] }),
    part(shape.box(11.6, 0.35, 1.3), top, { at: [0, 2.85, 0] }),
    ...[-4, -2.4, -0.8, 0.8, 2.4, 4].map((x) => part(shape.cone(0.22, 0.42, 5), top, { at: [x, 1.62, 0], turn: [Math.PI, 0, 0] })),
  ]);
  const beams = { caves: beam(0x7d6bb0, 0x9d8bd6), volcano: beam(0x6d7596, 0x929bc0) };
  const batBody = merge([
    part(shape.ball(0.4, 1), 0x40305f),
    part(shape.cone(0.14, 0.32, 4), 0x40305f, { at: [-0.2, 0.42, 0] }),
    part(shape.cone(0.14, 0.32, 4), 0x40305f, { at: [0.2, 0.42, 0] }),
    ...[-0.15, 0.15].flatMap((x) => [
      part(shape.ball(0.14, 1), 0xfff6a8, { at: [x, 0.08, 0.32] }),
      part(shape.ball(0.06, 0), 0x161616, { at: [x, 0.08, 0.45] }),
    ]),
  ]);
  const batWing = part(shape.cone(0.36, 1.1, 3), 0x5a4585, { at: [0.6, 0, 0], turn: [0, 0, -HALF], size: [1, 1, 0.25] });
  function arch(section) {
    const g = new THREE.Group();
    g.add(mesh(beams[section]));
    const wings = [];
    for (const x of [-2.6, 2.6]) {
      const bat = new THREE.Group();
      bat.position.set(x, 3.7, 0.2);
      const right = mesh(batWing), left = mesh(batWing);
      left.rotation.y = Math.PI;
      bat.add(mesh(batBody), right, left);
      wings.push([bat, right, left]);
      g.add(bat);
    }
    g.userData.dance = (beat, now) => wings.forEach(([bat, right, left], i) => {
      const a = Math.sin(now * 13 + i) * 0.6;
      right.rotation.z = a;
      left.rotation.z = a;
      bat.position.y = 3.65 + Math.sin(now * 4 + i * 2) * 0.15;
    });
    return g;
  }

  return {
    lane: (section) => (section === 'river' ? crocodile() : golem()),
    jump: (section) => log(section === 'volcano'),
    duck: (section) => arch(section),
  };
}
