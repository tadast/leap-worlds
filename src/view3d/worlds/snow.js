// Snow Ride: a snow forest in Lapland, an ice cave, and a night with northern lights. The explorer rides on a sleigh.
import * as THREE from 'three';
import { dancing, flat, glow, merge, mesh, part, scatter, shape, shared } from '../kit.js';
import { HALF } from './common.js';

const SNOW = 0xffffff, ICE = 0xa9e4ff, RED = 0xe8303a, WOOD = 0x8a5a33;

export const sky = {
  intro: { top: 0x5fb4f0, low: 0xffe9dc, fog: 0xe6f0fa, near: 45, far: 130, hemi: [0xf4fbff, 0x9db8dc, 1.9], sun: [0xfff0dc, 2.2], lamp: 0, air: [0xffffff, -1.6, 110] },
  forest: { top: 0x5fb4f0, low: 0xffe9dc, fog: 0xe6f0fa, near: 45, far: 130, hemi: [0xf4fbff, 0x9db8dc, 1.9], sun: [0xfff0dc, 2.2], lamp: 0, air: [0xffffff, -1.6, 110] },
  icecave: { top: 0x0b2a55, low: 0x2f86c4, fog: 0x2470ad, near: 24, far: 100, hemi: [0xb8ecff, 0x2a68a8, 1.9], sun: [0xc4eeff, 1.2], lamp: 14, air: [0xc8f6ff, -0.4, 130] },
  aurora: { top: 0x050b2c, low: 0x1d3f7a, fog: 0x1c3a72, near: 38, far: 130, hemi: [0x9fc4ff, 0x35508c, 1.9], sun: [0xbfd4ff, 1.5], lamp: 12, air: [0xffffff, -1.4, 100] },
  finale: { top: 0x101a55, low: 0xf08fb0, fog: 0xc88ab8, near: 50, far: 140, hemi: [0xffeaf4, 0x7a86c8, 1.9], sun: [0xffdcc0, 2.2], lamp: 0, air: [0xffffff, -1.2, 120] },
};

function shapes() {
  const spruce = merge([
    part(shape.tube(0.28, 0.36, 1.4, 6), WOOD, { at: [0, 0.7, 0] }),
    ...[[2.1, 2.4, 2.1], [1.65, 2.1, 3.7], [1.15, 1.9, 5.2]].flatMap(([r, h, y], i) => [
      part(shape.cone(r, h, 8), [0x2f7f5c, 0x37906a, 0x42a078][i], { at: [0, y, 0] }), part(shape.cone(r * 0.72, h * 0.6, 8), SNOW, { at: [0, y + h * 0.24, 0] }),
    ]),
  ]);
  // A white part gets the color of the cottage.
  const cottage = merge([
    part(shape.box(5, 3, 4), SNOW, { at: [0, 1.5, 0] }), part(shape.box(5.1, 0.3, 4.1), 0x6b4a3a, { at: [0, 0.15, 0] }),
    ...[-1, 1].map((s) => part(shape.box(3.5, 0.5, 5), 0xf6fbff, { at: [s * 1.45, 3.85, 0], turn: [0, 0, -s * 0.62] })),
    part(shape.cone(2.9, 1.7, 4), SNOW, { at: [0, 3.7, 0], turn: [0, HALF / 2, 0], size: [1, 1, 0.9] }),
    part(shape.box(0.7, 1.6, 0.7), 0x7a5a50, { at: [1.3, 4.8, 0.6] }), part(shape.box(0.9, 0.25, 0.9), 0xf6fbff, { at: [1.3, 5.7, 0.6] }),
    part(shape.box(1, 1.9, 0.1), 0xffffff, { at: [0, 1, 2.03] }),
  ]);
  const cottageLight = merge([-1.6, 1.6].map((x) => part(shape.box(1, 1, 0.12), SNOW, { at: [x, 1.75, 2.02] })).concat([-1, 1].map((s) => part(shape.box(0.12, 1, 1.2), SNOW, { at: [s * 2.52, 1.75, 0] }))));
  const reindeer = merge([
    part(shape.ball(0.8, 1), 0x9a6a45, { at: [0, 1.6, 0], size: [0.85, 0.85, 1.35] }), part(shape.ball(0.42, 1), 0xe9d6c0, { at: [0, 1.85, 0.75] }),
    part(shape.pill(0.24, 0.6), 0x9a6a45, { at: [0, 2.3, 0.95], turn: [0.5, 0, 0] }), part(shape.ball(0.4, 1), 0xa87650, { at: [0, 2.85, 1.3], size: [0.85, 0.85, 1.25] }),
    part(shape.ball(0.15, 1), RED, { at: [0, 2.82, 1.85] }), part(shape.box(0.6, 0.16, 0.5), RED, { at: [0, 2.2, 0.95], turn: [0.5, 0, 0] }),
    ...[-1, 1].flatMap((s) => [
      ...[-0.6, 0.6].map((z) => part(shape.tube(0.12, 0.1, 1.3, 6), 0x7a5236, { at: [s * 0.35, 0.65, z] })),
      part(shape.ball(0.08, 1), 0x181818, { at: [s * 0.25, 2.98, 1.6] }), part(shape.ball(0.16, 0), 0x9a6a45, { at: [s * 0.42, 3.05, 1.15], size: [1.5, 0.7, 0.6] }),
      part(shape.box(0.08, 1.1, 0.08), 0xd9b98c, { at: [s * 0.4, 3.65, 1.1], turn: [0, 0, -s * 0.45] }), part(shape.box(0.07, 0.6, 0.07), 0xd9b98c, { at: [s * 0.75, 3.75, 1.1], turn: [0, 0, -s * 1.1] }), part(shape.box(0.07, 0.5, 0.07), 0xd9b98c, { at: [s * 0.42, 4, 1.25], turn: [0.7, 0, 0] }),
    ]),
  ]);
  const crystal = merge([
    part(shape.gem(0.5), SNOW, { at: [0, 1.2, 0], size: [1, 2.6, 1] }), part(shape.gem(0.36), SNOW, { at: [0.55, 0.7, 0.1], turn: [0, 0, -0.45], size: [1, 2.3, 1] }), part(shape.gem(0.3), SNOW, { at: [-0.5, 0.55, 0.2], turn: [0, 0, 0.5], size: [1, 2.2, 1] }),
  ]);
  const lantern = merge([part(shape.tube(0.09, 0.12, 2.6, 6), 0x4a3a44, { at: [0, 1.3, 0] }), part(shape.cone(0.5, 0.4, 6), SNOW, { at: [0, 3.35, 0] })]);
  const mountain = merge([part(shape.cone(16, 24, 7), 0x7f9cc8, { at: [0, 11, 0] }), part(shape.cone(7.4, 11, 7), SNOW, { at: [0, 17.8, 0] })]);
  return { spruce, cottage, cottageLight, reindeer, crystal, lantern, mountain };
}

/** One curtain of northern lights beside the track. */
function curtain(z, x, green, violet) {
  const material = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending,
    uniforms: { uTime: shared.uTime, uBeat: shared.uBeat, a: { value: new THREE.Color(green) }, b: { value: new THREE.Color(violet) } },
    vertexShader: `uniform float uTime; varying vec2 vUv;
      void main() { vUv = uv; vec3 p = position; p.z += sin(uv.x * 14.0 + uTime * 0.5) * 6.0 + sin(uv.x * 5.0 - uTime * 0.3) * 8.0; gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0); }`,
    fragmentShader: `uniform float uTime, uBeat; uniform vec3 a, b; varying vec2 vUv;
      void main() {
        float rays = 0.55 + 0.45 * sin(vUv.x * 90.0 + sin(vUv.x * 23.0 + uTime) * 3.0);
        float fade = smoothstep(0.0, 0.18, vUv.y) * pow(1.0 - vUv.y, 1.3) * smoothstep(0.0, 0.12, vUv.x) * smoothstep(1.0, 0.88, vUv.x);
        gl_FragColor = vec4(mix(a, b, vUv.y * 1.3), fade * rays * (0.75 + uBeat * 0.35));
      }`,
  });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(150, 34, 60, 1).rotateY(HALF), material);
  m.position.set(x, 32, -z);
  m.userData.middle = z;
  return m;
}

export function build({ add, slab, tiles, side, along, rnd, range, stage, end, party }) {
  const g = shapes();
  const trees = dancing(0.05);
  const [caveFrom, caveTo] = range.icecave, [nightFrom, nightTo] = range.aurora;
  const track = [0xe4f4ff, 0xd2eafc, 0xf2faff];

  const land = (from, to, density) => {
    const near = (min, max) => { const z = along(from, to); const m = Math.abs(z + stage) < 14 ? 13 : min; return { x: side(m, Math.max(max, m + 8)), z, turn: [0, rnd(0, 6.3), 0] }; };
    const count = (n) => Math.round((to - from) * density * n);
    const homes = Array.from({ length: count(0.05) }, () => { const p = near(13, 24); return { ...p, s: rnd(0.95, 1.25), turn: [0, (p.x > 0 ? -1 : 1) * (HALF - 0.45), 0], color: [0xc8372f, 0xe0a53a, 0x3f7fb8, 0xc8372f][Math.floor(rnd(0, 4))] }; });
    add(
      slab(0xf4faff, from, to, 150, -0.12),
      tiles(from, to, 3, [2.85, 0.3, 2.94], track, 0, 0.5),
      scatter(g.spruce, trees, count(0.42), () => ({ ...near(9, 46), s: rnd(0.8, 1.7) })),
      scatter(shape.ball(1, 1), flat({ vertexColors: false }), count(0.3), () => ({ ...near(6.6, 30), y: -0.35, s: [rnd(0.8, 2.6), rnd(0.6, 1.2), rnd(0.8, 2)], color: 0xf2f9ff })),
      scatter(g.cottage, flat(), homes.length, (i) => homes[i]),
      scatter(g.cottageLight, glow(0xffc04a, 1.5), homes.length, (i) => ({ ...homes[i], color: SNOW }), { shadow: false }),
      scatter(g.reindeer, dancing(0.05), count(0.07), () => { const p = near(7.5, 12); return { ...p, turn: [0, (p.x > 0 ? -1 : 1) * rnd(0.4, 1.4), 0], s: rnd(0.85, 1.1) }; }),
    );
    const posts = Math.floor((to - from) / 12);
    const post = (i) => ({ x: (i % 2 ? 1 : -1) * (Math.abs(from + i * 12 - stage) < 13 ? 11.5 : 5.6), z: -(from + i * 12) });
    add(
      scatter(g.lantern, flat(), posts, post), scatter(shape.box(0.5, 0.6, 0.5), glow(0xffb63a, 1.7), posts, (i) => ({ ...post(i), y: 2.85 }), { shadow: false }),
      scatter(g.mountain, flat({ fog: true }), Math.ceil((to - from) / 45), (i) => ({ x: (i % 2 ? 1 : -1) * rnd(66, 78), z: -(from + i * 45), s: rnd(0.9, 1.5) }), { shadow: false }),
    );
  };
  land(-60, caveFrom, 1);
  land(nightFrom, end, 0.9);

  // The ice cave: blue walls, icicles, and crystals.
  const ice = new THREE.MeshStandardMaterial({ roughness: 0.25, flatShading: true });
  const shine = (color, power) => new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: power, flatShading: true, roughness: 0.2 });
  add(
    slab(0x7cc4ee, caveFrom, caveTo, 130, -0.12, 0, 0.3),
    tiles(caveFrom, caveTo, 3, [2.85, 0.3, 2.94], [0xbfeaff, 0xa6dcfa, 0xd6f4ff], 0, 0.2),
    scatter(shape.rock(1).toNonIndexed(), ice, 270, () => { const h = rnd(3, 8); return { x: side(14, 24), y: h * 0.4, z: along(caveFrom, caveTo), s: [rnd(3, 6), h, rnd(3, 6)], turn: [0, rnd(0, 3), 0], color: rnd() < 0.5 ? 0x5fb4e6 : 0x4a9ad4 }; }),
    scatter(shape.cone(1, 1, 6).toNonIndexed(), ice, 260, () => { const h = rnd(2, 8); return { x: rnd(-15, 15), y: 15 - h / 2, z: along(caveFrom, caveTo), s: [rnd(0.3, 1), h, rnd(0.3, 1)], turn: [Math.PI, 0, 0], color: 0xc4eeff }; }, { shadow: false }),
    scatter(shape.rock(1).toNonIndexed(), ice, 15 * 11, (i) => { const a = ((i % 11) / 10) * Math.PI; return { x: Math.cos(a) * 13, y: Math.sin(a) * 11, z: -(caveFrom + 8 + Math.floor(i / 11) * 24) + rnd(-1, 1), s: rnd(2, 3), turn: [rnd(0, 3), rnd(0, 3), 0], color: 0x74c4f0 }; }, { shadow: false }),
    ...[0x6ff0ff, 0xb59cff, 0xff9fe0].map((c) => scatter(g.crystal, shine(c, 0.7), 46, () => ({ x: side(6.8, 14), z: along(caveFrom, caveTo), s: rnd(0.6, 1.9), turn: [0, rnd(0, 6), rnd(-0.2, 0.2)] }), { shadow: false })),
  );

  for (let z = nightFrom, i = 0; z < end; z += 85, i++) add(curtain(z + 60, i % 2 ? 46 : -46, i % 3 ? 0x2bff9a : 0x35e8ff, i % 2 ? 0xb04dff : 0xff5fc0));
  party({ floor: 0xdff2ff, ring: 0x4ad8ff, guest: snowmanShape(true), colors: [SNOW] });
}

function snowmanShape(arms) {
  return merge([
    part(shape.ball(0.95, 2), 0xf6fbff, { at: [0, 0.8, 0] }), part(shape.ball(0.68, 2), SNOW, { at: [0, 2, 0] }), part(shape.ball(0.5, 2), SNOW, { at: [0, 2.95, 0] }),
    part(shape.cone(0.12, 0.55, 6), 0xff8a2a, { at: [0, 2.92, 0.68], turn: [HALF, 0, 0] }),
    ...[-1, 1].flatMap((s) => [part(shape.ball(0.08, 1), 0x1c1c28, { at: [s * 0.18, 3.1, 0.44] }), part(shape.ball(0.1, 1), 0xffb3b8, { at: [s * 0.3, 2.85, 0.4], size: [1, 0.7, 0.4] })]),
    ...[1.75, 2.1].map((y) => part(shape.ball(0.09, 1), 0x1c1c28, { at: [0, y, 0.66] })),
    part(shape.tube(0.5, 0.54, 0.24, 12), RED, { at: [0, 2.52, 0] }), part(shape.box(0.24, 0.75, 0.12), RED, { at: [0.34, 2.15, 0.6], turn: [-0.15, 0, 0.15] }),
    part(shape.tube(0.42, 0.42, 0.55, 12), 0x2f6fd0, { at: [0, 3.55, 0] }), part(shape.ball(0.2, 1), SNOW, { at: [0, 3.92, 0] }), part(shape.tube(0.48, 0.48, 0.18, 12), SNOW, { at: [0, 3.32, 0] }),
    ...(arms ? [-1, 1].map((s) => part(shape.box(0.09, 1.1, 0.09), WOOD, { at: [s * 0.95, 2.4, 0], turn: [0, 0, -s * 0.85] })) : []),
  ]);
}

/** The obstacles. `lane` stands in one lane. `jump` and `duck` go across the full track. */
export function createBlockers() {
  const snowman = snowmanShape(true);
  const wall = merge([-4, -2.4, -0.8, 0.8, 2.4, 4].flatMap((x, i) => [
    part(shape.box(1.54, 0.85, 1.1), i % 2 ? 0x8fd4f8 : ICE, { at: [x, 0.42, 0] }), part(shape.ball(0.5, 1), SNOW, { at: [x, 0.86, 0], size: [1.7, 0.4, 1.15] }),
  ]));
  const stripes = (s) => Array.from({ length: 7 }, (_, i) => part(shape.tube(0.3, 0.3, 0.56, 10), i % 2 ? RED : SNOW, { at: [s * 5.2, 0.28 + i * 0.56, 0] }));
  const arch = merge([
    ...stripes(-1), ...stripes(1), part(shape.box(10.8, 0.8, 0.9), ICE, { at: [0, 3.1, 0] }), part(shape.box(11.2, 0.35, 1.2), SNOW, { at: [0, 3.6, 0] }),
    ...Array.from({ length: 13 }, (_, i) => part(shape.cone(0.2, 0.5 + (i % 3) * 0.2, 5), 0xe2f8ff, { at: [-4.5 + i * 0.75, 2.5 - (i % 3) * 0.08, 0.1], turn: [Math.PI, 0, 0] })),
  ]);
  return {
    lane() {
      const g = new THREE.Group();
      g.add(mesh(snowman));
      g.userData.dance = (beat, now) => { g.scale.set(0.92 + beat * 0.07, 0.95 - beat * 0.1, 0.92); g.rotation.z = Math.sin(now * 3 + g.position.x) * 0.06; };
      return g;
    },
    jump() { const g = new THREE.Group(); g.add(mesh(wall)); g.userData.dance = (beat) => { g.scale.y = 1 + beat * 0.1; }; return g; },
    duck() { const g = new THREE.Group(); g.add(mesh(arch)); g.userData.dance = () => {}; return g; },
    gate: { post: RED, bar: ICE, extra: [SNOW] },
  };
}
