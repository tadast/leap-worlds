// This file joins the 3D parts and draws each frame.
import * as THREE from 'three';
import { BEAT } from '../song.js';
import { colorOf } from '../moves.js';
import { damp, shared } from './kit.js';
import { createSky, createWorldView } from './world.js';
import { createExplorer } from './explorer.js';
import { createObstacles } from './obstacles.js';
import { createEffects } from './effects.js';

// Detections in one second for each quality step. A slower rate can miss a jump.
const MIN_DETECTIONS = [0, 15, 20];

// `angle` 0 is behind the explorer, and PI is in front.
const CAMERA = {
  menu: { angle: 2.75, radius: 6.2, height: 2.3, look: 1.35, ahead: 0, shift: 1.9 },
  narrow: { angle: 2.9, radius: 9, height: 2.3, look: -1.8, ahead: 0, shift: 0 }, // the menu on a narrow screen
  select: { angle: Math.PI, radius: 8, height: 2.3, look: 0.1, ahead: 0, shift: 0 },
  stand: { angle: Math.PI, radius: 8.5, height: 2.3, look: 3, ahead: 0, shift: 0 }, // the text is above the character
  prepare: { angle: 0, radius: 7, height: 4, look: 1.6, ahead: 6, shift: 0 },
  play: { angle: 0, radius: 7.6, height: 4.9, look: 1.5, ahead: 8, shift: 0 },
  end: { angle: 2.9, radius: 6.8, height: 2.4, look: 1.7, ahead: 0, shift: 2.1 },
  finale: { angle: Math.PI, radius: 7.4, height: 2.7, look: 1.9, ahead: 0, shift: 0 },
};

export function createScene(canvas) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.toneMapping = THREE.NeutralToneMapping;
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(60, 1, 0.1, 190);
  const effects = createEffects();
  const sky = createSky(scene);
  const views = new Map();
  let view = null;
  const explorer = createExplorer();
  const obstacles = createObstacles(effects);
  scene.add(explorer.root, obstacles.root, effects.root);

  // The camera detection uses the same GPU, and the game needs it more than the picture.
  // Thus the quality goes down one step when the picture or the detection is slow.
  let quality = 2, slow = 0, odd = false;
  function resize() {
    const { clientWidth: w, clientHeight: h } = canvas;
    if (!w || !h) return;
    renderer.setPixelRatio(Math.min(devicePixelRatio, [0.75, 1, 1.5][quality]));
    renderer.setSize(w, h, false);
    sky.sun.castShadow = quality > 0;
    odd = false; // a new size makes the canvas empty, so the next frame must draw
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }
  new ResizeObserver(resize).observe(canvas);
  resize();

  const menuPose = () => (camera.aspect < 1 ? 'narrow' : 'menu');
  const rig = { ...CAMERA[menuPose()] };
  let last = performance.now(), distance = 0, player = { lane: 'center', action: 'none' }, now = 0;
  const at = new THREE.Vector3();

  /** Builds a world one time and keeps it. The GPU also gets the materials, so the first picture is not slow. */
  function load(world) {
    if (!views.has(world.id)) {
      const v = createWorldView(world);
      v.root.visible = v === view;
      scene.add(v.root);
      renderer.compile(v.root, camera, scene);
      views.set(world.id, v);
    }
    return views.get(world.id);
  }

  return {
    load,
    /** Shows a world with its ride. */
    show(world) {
      const next = load(world);
      explorer.ride(world.ride, next.trip);
      if (view === next) return;
      if (view) view.root.visible = false;
      view = next;
      view.root.visible = true;
      obstacles.clear();
      effects.clear();
      explorer.reset();
    },
    /** Changes the character. The new one stands on the ground, so the player sees all of it. */
    become(character) {
      explorer.become(character.id);
      explorer.ride('run');
    },
    get quality() { return quality; },
    reset(moves) {
      quality = 2; // each game tries the best quality again
      slow = 0;
      resize();
      obstacles.load(moves, view);
      effects.clear();
      explorer.reset();
      distance = 0;
    },
    celebrate: () => effects.celebrate(at.set(0, 0, -view.track.stage), view.world.shower),
    /** The judge gave a result for a move. */
    result(r) {
      const leap = obstacles.resolve(r, distance, player) || r.move.item;
      if (r.hit) {
        if (r.move.item) explorer.collect();
        explorer.hold(leap ? 'jump' : r.move.type, leap ? 0.4 : 0.35); // jumps to take the thing
        effects.burst(at.set(explorer.x, 1.6 + explorer.height, -distance - 1), colorOf(r.move), 34, 9);
      } else {
        effects.burst(at.set(explorer.x, 1, -distance - 1.5), 0xfff3d0, 10, 5);
      }
    },
    draw({ t, mode, section, player: state }) {
      const time = performance.now();
      const frame = time - last;
      last = time;
      const dt = Math.min(frame / 1000, 0.05);
      now += dt;
      player = state;
      // The start menu has no detection. A change of the quality is only a disturbance there.
      if (mode !== 'menu' && frame < 250) slow = damp(slow, frame > 24 || state.rate < MIN_DETECTIONS[quality] ? 1 : 0, 0.6, dt);
      if (slow > 0.6 && quality > 0) { quality -= 1; slow = 0; resize(); }

      distance = view.track.distanceAt(t);
      shared.uTime.value = now;
      shared.uDistance.value = distance;
      shared.uBeat.value = t > 0 ? Math.exp(-(t / BEAT % 1) * 4) : 0; // without music, a beat looks like a shake
      explorer.update(dt, { t, now, player, mode, section, distance, bucket: view.world.bucket?.includes(section) });
      obstacles.update(dt, { distance, now, t, explorerX: explorer.x, explorerHeight: explorer.height });
      effects.update(dt, -distance);
      sky.update({ view, t, distance, x: explorer.x, air: effects.air, front: Math.min(1, rig.angle / 2.7) });

      const goal = CAMERA[mode === 'play' && section === 'finale' && t > 82.5 ? 'finale' : mode === 'menu' ? menuPose() : mode];
      for (const k of Object.keys(rig)) rig[k] = damp(rig[k], goal[k], mode === 'menu' || mode === 'select' ? 5 : 2.2, dt);
      const x = explorer.x * 0.55;
      camera.position.set(x + Math.sin(rig.angle) * rig.radius, rig.height + shared.uBeat.value * 0.05, -distance + Math.cos(rig.angle) * rig.radius);
      camera.lookAt(x + rig.shift, rig.look, -distance - rig.ahead);
      // The lowest quality draws each second frame only. The detection then gets more of the GPU.
      odd = !odd;
      if (quality > 0 || odd) renderer.render(scene, camera);
    },
  };
}
