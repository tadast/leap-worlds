// The explorer is a girl with brown hair and a kitty dress. The front of the explorer looks to -z.
import * as THREE from 'three';
import { BEAT } from '../song.js';
import { LANE_X } from './track.js';
import { damp, flat, merge, part, shape } from './kit.js';
import { RIDES } from './rides.js';

const JUMP_HEIGHT = 2.1;
const JUMP_SECONDS = 0.62;
const SKIN = 0xffe4d2, HAIR = 0x7b4a2b, HAIR_LIGHT = 0x935c38, BLUSH = 0xff9f9a;
const PINK = 0xff6fae, SUN = 0xffd23f, MINT = 0x35d0b8, VIOLET = 0x9b6bff, SHOE = 0xff4f8b;

/** A white kitty face for the dress. `z` is 1 for the back and -1 for the front. */
function kitty(y, distance, z, scale, tilt) {
  const at = (x, up, out) => [x * scale, y + up * scale, z * (distance + out * scale - up * scale * Math.tan(tilt))];
  const DARK = 0x3a2a3a;
  return [
    part(shape.ball(0.3 * scale, 2), 0xffffff, { at: at(0, 0, 0), size: [1.15, 1, 0.3] }),
    ...[-1, 1].flatMap((side) => [
      part(shape.cone(0.12 * scale, 0.24 * scale, 4), 0xffffff, { at: at(side * 0.2, 0.3, 0), turn: [0, 0, -side * 0.3], size: [1, 1, 0.5] }),
      part(shape.cone(0.06 * scale, 0.13 * scale, 4), PINK, { at: at(side * 0.2, 0.29, 0.06), turn: [0, 0, -side * 0.3], size: [1, 1, 0.5] }),
      part(shape.ball(0.045 * scale, 1), DARK, { at: at(side * 0.13, 0.03, 0.1), size: [1, 1.3, 0.6] }),
      part(shape.box(0.16 * scale, 0.018 * scale, 0.02), DARK, { at: at(side * 0.3, -0.05, 0.07), turn: [0, 0, side * 0.12] }),
      part(shape.box(0.16 * scale, 0.018 * scale, 0.02), DARK, { at: at(side * 0.3, -0.11, 0.07), turn: [0, 0, -side * 0.12] }),
    ]),
    part(shape.ball(0.04 * scale, 1), PINK, { at: at(0, -0.06, 0.11), size: [1.3, 0.9, 0.6] }),
  ];
}

export function createExplorer() {
  const material = flat({ roughness: 0.7 });
  const mesh = (parts, at = [0, 0, 0]) => {
    const m = new THREE.Mesh(merge(parts), material);
    m.position.set(...at);
    m.castShadow = true;
    return m;
  };
  const root = new THREE.Group();
  const body = new THREE.Group(); // moves up and down, and becomes short for a duck
  root.add(body);

  // The skirt has rows of color, and it is wide at the bottom.
  const dress = mesh([
    part(shape.tube(0.25, 0.3, 0.42, 12), PINK, { at: [0, 1.27, 0] }),
    part(shape.tube(0.16, 0.24, 0.08, 12), 0xffffff, { at: [0, 1.5, 0] }),
    part(shape.tube(0.31, 0.31, 0.07, 12), 0xffffff, { at: [0, 1.08, 0] }),
    part(shape.tube(0.3, 0.44, 0.17, 14), MINT, { at: [0, 0.98, 0] }),
    part(shape.tube(0.45, 0.57, 0.16, 14), SUN, { at: [0, 0.83, 0] }),
    part(shape.tube(0.58, 0.69, 0.15, 14), VIOLET, { at: [0, 0.69, 0] }),
    ...kitty(0.86, 0.5, 1, 0.95, 0.65),
    ...kitty(1.27, 0.28, -1, 0.6, 0),
  ]);
  const head = new THREE.Group();
  head.position.y = 1.86;
  head.add(mesh([
    part(shape.ball(0.38, 2), SKIN),
    ...[-1, 1].flatMap((side) => [
      part(shape.ball(0.066, 1), 0x3b2415, { at: [side * 0.14, 0.01, -0.35], size: [1, 1.25, 0.7] }),
      part(shape.ball(0.022, 0), 0xffffff, { at: [side * 0.14 + 0.02, 0.04, -0.4] }),
      part(shape.ball(0.06, 1), BLUSH, { at: [side * 0.23, -0.1, -0.295], size: [1.1, 0.7, 0.4] }),
      // The hair at the sides goes down to the shoulders.
      part(shape.pill(0.13, 0.42), HAIR, { at: [side * 0.36, -0.2, 0.04], turn: [0, 0, side * 0.08] }),
      part(shape.ball(0.15, 1), HAIR_LIGHT, { at: [side * 0.4, -0.46, 0.05], size: [1, 0.8, 1] }),
      part(shape.ball(0.2, 1), HAIR, { at: [side * 0.17, 0.27, -0.24], size: [1.15, 0.6, 0.75], turn: [0, 0, side * -0.35] }),
    ]),
    part(new THREE.TorusGeometry(0.11, 0.024, 5, 10, Math.PI), 0xc2455a, { at: [0, -0.1, -0.35], turn: [0.2, 0, Math.PI] }),
    part(shape.ball(0.44, 2), HAIR, { at: [0, 0.08, 0.08], size: [1, 0.96, 0.9] }),
  ]));
  // The hair at the back moves with each step.
  const hair = new THREE.Group();
  hair.position.set(0, 0.05, 0.25);
  hair.add(mesh([
    part(shape.ball(0.4, 2), HAIR, { at: [0, -0.2, 0], size: [1, 0.95, 0.5] }),
    ...[-0.27, -0.09, 0.09, 0.27].map((x, i) => part(shape.ball(0.16, 1), i % 2 ? HAIR : HAIR_LIGHT, { at: [x, -0.5, 0.02], size: [0.9, 0.85, 0.9] })),
  ]));
  head.add(hair);

  const limb = (x, y, parts) => {
    const g = new THREE.Group();
    g.position.set(x, y, 0);
    g.add(mesh(parts));
    return g;
  };
  const arm = (x) => limb(x, 1.38, [
    part(shape.ball(0.17, 1), SUN, { at: [0, -0.02, 0], size: [1, 0.9, 1] }),
    part(shape.pill(0.085, 0.42), SKIN, { at: [0, -0.32, 0] }),
    part(shape.ball(0.11), SKIN, { at: [0, -0.6, 0] }),
  ]);
  const leg = (x) => limb(x, 0.78, [
    part(shape.pill(0.105, 0.42), SKIN, { at: [0, -0.3, 0] }),
    part(shape.tube(0.12, 0.115, 0.14, 8), 0xffffff, { at: [0, -0.54, 0] }),
    part(shape.box(0.22, 0.16, 0.36), SHOE, { at: [0, -0.7, -0.06] }),
  ]);
  const arms = [arm(-0.36), arm(0.36)];
  const legs = [leg(-0.16), leg(0.16)];
  body.add(dress, head, ...arms, ...legs);

  const rides = {};
  let ride = null, vehicle = null, park = 0;
  let x = 0, crouch = 0, spin = 0, jumpFrom = null, jumpTo = 0, duckUntil = 0, lastAction = 'none', clock = 0, height = 0;

  function jump(until = 0) {
    if (jumpFrom === null) jumpFrom = clock;
    jumpTo = Math.max(jumpTo, clock + (jumpFrom === clock ? JUMP_SECONDS : 0), until);
  }

  return {
    root,
    get x() { return x; },
    get height() { return height; },
    /** Selects the ride: 'run' or a name from rides.js. */
    ride(name) {
      if (vehicle) root.remove(vehicle);
      ride = RIDES[name];
      vehicle = ride && (rides[name] ??= ride.create());
      if (vehicle) root.add(vehicle);
      park = 0;
    },
    reset() { park = 0; x = 0; crouch = 0; spin = 0; jumpFrom = null; jumpTo = 0; duckUntil = 0; lastAction = 'none'; },
    /** Keeps the jump or the duck until the obstacle is behind the explorer. */
    hold(type, seconds) {
      if (type === 'jump') jump(clock + seconds);
      if (type === 'duck') duckUntil = clock + seconds;
    },
    update(dt, { t, now, player, mode, section, distance }) {
      clock += dt;
      const lane = mode === 'select' || mode === 'end' || section === 'finale' && t > 82 ? 'center' : player.lane;
      const target = LANE_X[lane] ?? 0;
      const before = x;
      x = damp(x, target, 13, dt);
      const lean = THREE.MathUtils.clamp((x - before) / Math.max(dt, 0.001) * 0.025, -0.4, 0.4);

      if (player.action === 'jump' && lastAction !== 'jump') jump();
      lastAction = player.action;
      height = 0;
      if (jumpFrom !== null) {
        const u = (clock - jumpFrom) / (jumpTo - jumpFrom);
        if (u >= 1) { jumpFrom = null; jumpTo = 0; } else height = JUMP_HEIGHT * Math.min(1, 4.6 * u * (1 - u));
      }
      const ducking = player.action === 'duck' || clock < duckUntil;
      crouch = damp(crouch, ducking ? 1 : 0, 20, dt);

      const running = mode === 'play' && t > 0 && section !== 'finale';
      const dancing = mode === 'end' || section === 'finale';
      const beat = (running || dancing ? t : now) / BEAT;
      const swing = Math.sin(beat * Math.PI * 2);
      const bounce = Math.abs(Math.sin(beat * Math.PI));

      let armX = [0, 0], armZ = [0.15, -0.15], legX = [0, 0], up = bounce * 0.06;
      if (running) {
        armX = [-swing * 0.9, swing * 0.9];
        legX = [swing * 0.95, -swing * 0.95];
        up = Math.abs(swing) * 0.14;
        if (section === 'intro') { armX[1] = 0; armZ[1] = 2.6 + 0.4 * Math.sin(beat * Math.PI); }
      } else if (dancing) {
        up = bounce * 0.4;
        const side = Math.sin(beat * Math.PI) * 0.5;
        armZ = [-(2.6 + side), 2.6 - side];
        legX = [side * 0.6, -side * 0.6];
      } else { // waves hello before the game
        armZ[1] = 2.6 + 0.4 * Math.sin(now * 7);
      }
      // The explorer sits or stands on the ride. For the dance, the explorer gets off.
      park = damp(park, ride && dancing && t > 82.5 ? 1 : 0, 3, dt);
      const lift = ride ? ride.lift * (1 - park) : 0;
      if (ride && park < 0.5) {
        const moves = running && section !== 'intro';
        up *= 0.35;
        legX = [ride.legs, ride.legs];
        if (ride.kick && running) { legX[1] = swing * ride.kick; up = Math.abs(swing) * 0.05; }
        armX = [ride.arms, moves ? ride.arms : 0];
        armZ = [0.12, moves ? -0.12 : 2.6 + 0.4 * Math.sin(beat * Math.PI)];
        if (dancing) { armX = [0, 0]; armZ = [-2.6 - swing * 0.2, 2.6 - swing * 0.2]; }
      } else if (height > 0) { armZ = [-2.4, 2.4]; armX = [0, 0]; legX = [0.7, -0.5]; }

      arms.forEach((a, i) => a.rotation.set(armX[i], 0, armZ[i]));
      legs.forEach((l, i) => { l.rotation.x = legX[i] * (1 - crouch * 0.4); });
      body.position.y = height + lift + up * (1 - crouch);
      body.scale.set(1 + crouch * 0.14, 1 - crouch * 0.42, 1 + crouch * 0.14);
      body.rotation.x = running && !ride ? -0.1 - crouch * 0.12 : 0;
      head.rotation.x = running ? 0.08 : 0;
      hair.rotation.x = -0.1 - up * 1.2 - height * 0.12;
      dress.rotation.y = Math.sin(beat * Math.PI) * (running ? 0.08 : 0.2);
      head.rotation.z = Math.sin(beat * Math.PI) * 0.07;

      spin = damp(spin, dancing && t > 83 ? 1 : 0, 3, dt);
      root.position.set(x, 0, -distance);
      root.rotation.set(0, spin * Math.sin(beat * Math.PI / 4) * 0.5, -lean);
      if (vehicle) {
        vehicle.position.set(park * 2.3, height, park * 0.6);
        vehicle.rotation.set(height * 0.07, -lean * 1.1 * (1 - park) + park * 0.7, 0); // the ride turns into the lane
        vehicle.userData.roll(distance);
        root.rotation.y -= lean * 0.5;
      }
    },
  };
}
