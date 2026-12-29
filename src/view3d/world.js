// This file builds the worlds, and it controls the sky, the light, and the fog.
// The explorer moves along -z, so a distance d is at z = -d.
import * as THREE from 'three';
import { BAR } from '../song.js';
import { createTrack } from './track.js';
import { createBuilder } from './worlds/common.js';
import * as jungle from './worlds/jungle.js';
import * as mall from './worlds/mall.js';
import * as snow from './worlds/snow.js';
import * as garden from './worlds/garden.js';
import * as egypt from './worlds/egypt.js';
import * as halloween from './worlds/halloween.js';
import * as birthday from './worlds/birthday.js';

const PARTS = { jungle, mall, snow, garden, egypt, halloween, birthday };

/** Changes the color numbers of a sky into color objects. */
const colors = (sky) => Object.fromEntries(Object.entries(sky).map(([id, s]) => [id, {
  ...s,
  top: new THREE.Color(s.top), low: new THREE.Color(s.low), fog: new THREE.Color(s.fog),
  hemi: [new THREE.Color(s.hemi[0]), new THREE.Color(s.hemi[1]), s.hemi[2]],
  sun: [new THREE.Color(s.sun[0]), s.sun[1]],
  air: [new THREE.Color(s.air[0]), s.air[1], s.air[2]],
}]));

/** Builds the scenery of one world. `world` is the plan from worlds.js. */
export function createWorldView(world) {
  const { sky, build, createBlockers } = PARTS[world.id];
  const track = createTrack(world.speed);
  const builder = createBuilder(world, track, 4242);
  build(builder);
  const chunks = [];
  builder.root.traverse((m) => { if (m.userData.middle !== undefined) chunks.push(m); });
  const trip = world.trip && { ride: world.trip.ride, range: track.sectionRange(world.sections.find((s) => s.id === world.trip.section)) };
  return { world, track, chunks, trip, far: builder.far, root: builder.root, sky: colors(sky), blockers: createBlockers() };
}

export function createSky(scene) {
  // The sky, the light, and the fog change at the border of each level.
  const sky = new THREE.Mesh(new THREE.SphereGeometry(170, 24, 12), new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false,
    uniforms: { top: { value: new THREE.Color() }, low: { value: new THREE.Color() } },
    vertexShader: 'varying float vY; void main() { vY = normalize(position).y; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: 'uniform vec3 top, low; varying float vY; void main() { gl_FragColor = vec4(mix(low, top, smoothstep(-0.02, 0.45, vY)), 1.0); }',
  }));
  sky.renderOrder = -1;
  const hemi = new THREE.HemisphereLight();
  const sun = new THREE.DirectionalLight();
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  Object.assign(sun.shadow.camera, { left: -24, right: 24, top: 34, bottom: -22, near: 1, far: 90 });
  sun.shadow.bias = -0.0006;
  sun.shadow.normalBias = 0.04;
  const lamp = new THREE.PointLight(0xffd9a0, 0, 30, 1.6);
  scene.fog = new THREE.Fog(0xffffff, 40, 120);
  scene.add(sky, hemi, sun, sun.target, lamp);

  const mix = THREE.MathUtils.lerp;
  return {
    sun,
    /** `view` is the world that the player sees now. */
    update({ view, t, distance, x, air, front }) {
      const { sections } = view.world, SKY = view.sky;
      const i = Math.max(0, sections.findLastIndex((s) => t >= s.start * BAR - 0.9));
      const now = SKY[sections[i].id];
      const old = SKY[sections[Math.max(0, i - 1)].id];
      const k = THREE.MathUtils.smoothstep(t, sections[i].start * BAR - 0.9, sections[i].start * BAR + 0.7);
      const u = sky.material.uniforms;
      u.top.value.lerpColors(old.top, now.top, k);
      u.low.value.lerpColors(old.low, now.low, k);
      scene.fog.color.lerpColors(old.fog, now.fog, k);
      scene.fog.near = mix(old.near, now.near, k);
      scene.fog.far = mix(old.far, now.far, k);
      hemi.color.lerpColors(old.hemi[0], now.hemi[0], k);
      hemi.groundColor.lerpColors(old.hemi[1], now.hemi[1], k);
      hemi.intensity = mix(old.hemi[2], now.hemi[2], k);
      sun.color.lerpColors(old.sun[0], now.sun[0], k);
      sun.intensity = mix(old.sun[1], now.sun[1], k);
      lamp.intensity = mix(old.lamp, now.lamp, k);
      air.uColor.value.lerpColors(old.air[0], now.air[0], k);
      air.uRise.value = now.air[1];
      air.uSize.value = mix(old.air[2], now.air[2], k);
      for (const m of view.chunks) m.visible = m.userData.middle > distance - 45 && m.userData.middle < distance + scene.fog.far + 20;
      sky.position.set(0, 0, -distance);
      view.far.position.z = -distance;
      sun.position.set(12, 30 - front * 8, -distance + 10 - front * 32); // `front` 1 puts light on the face
      sun.target.position.set(0, 0, -distance - 10);
      lamp.position.set(x, 4.5, -distance + 1.5);
    },
  };
}
