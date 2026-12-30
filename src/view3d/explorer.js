// The explorer moves the character that the player selects. The front of the explorer looks to -z.
import * as THREE from 'three';
import { BEAT } from '../song.js';
import { LANE_X } from './track.js';
import { damp, flat, merge } from './kit.js';
import { RIDES } from './rides.js';
import { createBucket } from './bucket.js';
import * as kitty from './characters/kitty.js';
import * as dino from './characters/dino.js';
import * as cape from './characters/cape.js';
import * as alien from './characters/alien.js';
import * as pirate from './characters/pirate.js';
import * as butterfly from './characters/butterfly.js';
import * as guitar from './characters/guitar.js';
import * as fox from './characters/fox.js';
import * as ghost from './characters/ghost.js';
import * as cupcake from './characters/cupcake.js';

const JUMP_HEIGHT = 2.1;
const JUMP_SECONDS = 0.62;
const GET_ON = 3, GET_OFF = 12; // distances: the jump before a trip, and the end of the trip before the next part

const FIGURES = { kitty, dino, cape, alien, pirate, butterfly, guitar, fox, ghost, cupcake };

/** Builds the body of a character from its parts. The file `characters/common.js` explains the parts. */
function createFigure({ torso, head, arm, leg, sway }, material) {
  const mesh = (parts) => {
    const m = new THREE.Mesh(merge(parts), material);
    m.castShadow = true;
    return m;
  };
  const joint = (at, parts) => {
    const g = new THREE.Group();
    g.position.set(...at);
    g.add(mesh(parts));
    return g;
  };
  const figure = {
    root: new THREE.Group(),
    torso: joint([0, 0, 0], torso),
    head: joint([0, 1.86, 0], head),
    arms: [-1, 1].map((side) => joint([side * 0.36, 1.38, 0], arm(side))),
    legs: [-1, 1].map((side) => joint([side * 0.16, 0.78, 0], leg(side))),
    sway: sway.map(({ on, at, parts, rest, sit = rest }) => ({ on, rest, sit, group: joint(at, parts) })),
  };
  figure.sway.forEach(({ on, group }) => figure[on].add(group));
  figure.root.add(figure.torso, figure.head, ...figure.arms, ...figure.legs);
  return figure;
}

export function createExplorer() {
  const material = flat({ roughness: 0.7 });
  const root = new THREE.Group();
  const body = new THREE.Group(); // moves up and down, and becomes short for a duck
  root.add(body);

  const figures = {};
  let figure = null;
  const rides = {};
  let ride = null, vehicle = null, park = 0;
  let trip = null, stop = 0, seat = 1; // `stop` is 0 before the trip, 1 on the trip, and 2 after it
  const bucket = createBucket();
  let candy = 0;
  let x = 0, crouch = 0, spin = 0, jumpFrom = null, jumpTo = 0, duckUntil = 0, lastAction = 'none', clock = 0, height = 0;

  function jump(until = 0) {
    if (jumpFrom === null) jumpFrom = clock;
    jumpTo = Math.max(jumpTo, clock + (jumpFrom === clock ? JUMP_SECONDS : 0), until);
  }

  /** The ride of a trip waits on the road. The explorer jumps on it, and later jumps off. */
  function travel(distance, playing) {
    const [from, end] = trip.range, to = end - GET_OFF;
    const next = distance < from - GET_ON ? 0 : distance < to ? 1 : 2;
    if (playing && next === stop + 1) jump();
    stop = next;
    ride = distance >= from && distance < to ? RIDES[trip.ride] : null;
    vehicle.visible = distance > from - 80 && distance < to + 14;
    return { ahead: from - distance, after: (distance - to) / 10, up: THREE.MathUtils.clamp((distance - from - GET_ON) / GET_ON, 0, 1) };
  }

  return {
    root,
    get x() { return x; },
    get height() { return height; },
    /** Selects the character. `id` comes from characters.js. */
    become(id) {
      if (figure) body.remove(figure.root);
      figure = figures[id] ??= createFigure(FIGURES[id].create(), material);
      body.add(figure.root);
      figure.arms[0].add(bucket);
    },
    /** Selects the ride: 'run' or a name from rides.js. A trip has its own ride for a part of the road. */
    ride(name, newTrip = null) {
      if (vehicle) root.remove(vehicle);
      trip = newTrip;
      ride = RIDES[name];
      const shown = trip?.ride ?? name;
      vehicle = RIDES[shown] && (rides[shown] ??= RIDES[shown].create());
      if (vehicle) { root.add(vehicle); vehicle.visible = !trip; }
      park = 0;
    },
    /** Puts one more piece of candy into the bucket. */
    collect() { bucket.userData.fill(++candy); },
    reset() { bucket.userData.fill(candy = 0); stop = 0; seat = 1; park = 0; x = 0; crouch = 0; spin = 0; jumpFrom = null; jumpTo = 0; duckUntil = 0; lastAction = 'none'; },
    /** Keeps the jump or the duck until the obstacle is behind the explorer. */
    hold(type, seconds) {
      if (type === 'jump') jump(clock + seconds);
      if (type === 'duck') duckUntil = clock + seconds;
    },
    update(dt, { t, now, player, mode, section, distance, bucket: carries = false }) {
      clock += dt;
      const way = trip && travel(distance, mode === 'play');
      if (trip) seat = damp(seat, ride ? 1 : 0, 12, dt);
      const lane = mode === 'stand' || mode === 'select' || mode === 'end' || section === 'finale' && t > 82 ? 'center' : player.lane;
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
      const lift = trip ? RIDES[trip.ride].lift * seat : ride ? ride.lift * (1 - park) : 0;
      if (ride && park < 0.5) {
        const moves = running && section !== 'intro';
        up *= 0.35;
        legX = [ride.legs, ride.legs];
        if (ride.kick && running) { legX[1] = swing * ride.kick; up = Math.abs(swing) * 0.05; }
        armX = [ride.arms, moves ? ride.arms : 0];
        armZ = [0.12, moves ? -0.12 : 2.6 + 0.4 * Math.sin(beat * Math.PI)];
        if (dancing) { armX = [0, 0]; armZ = [-2.6 - swing * 0.2, 2.6 - swing * 0.2]; }
      } else if (height > 0) { armZ = [-2.4, 2.4]; armX = [0, 0]; legX = [0.7, -0.5]; }

      const { arms, legs, head, torso, sway } = figure;
      arms.forEach((a, i) => a.rotation.set(armX[i], 0, armZ[i]));
      bucket.visible = carries;
      bucket.position.set(-0.1, -0.6, 0);
      bucket.quaternion.copy(arms[0].quaternion).invert(); // the bucket always hangs down
      legs.forEach((l, i) => { l.rotation.x = legX[i] * (1 - crouch * 0.4); });
      body.position.y = height + lift + up * (1 - crouch);
      body.scale.set(1 + crouch * 0.14, 1 - crouch * 0.42, 1 + crouch * 0.14);
      body.rotation.x = running && !ride ? -0.1 - crouch * 0.12 : 0;
      head.rotation.x = running ? 0.08 : 0;
      const sitting = ride?.legs ? 1 - park : 0;
      for (const s of sway) s.group.rotation.x = s.rest + (s.sit - s.rest) * sitting - up * 1.2 - height * 0.12;
      torso.rotation.y = Math.sin(beat * Math.PI) * (running ? 0.08 : 0.2);
      head.rotation.z = Math.sin(beat * Math.PI) * 0.07;

      spin = damp(spin, dancing && t > 83 ? 1 : 0, 3, dt);
      root.position.set(x, 0, -distance);
      root.rotation.set(0, spin * Math.sin(beat * Math.PI / 4) * 0.5, -lean);
      if (way && !ride) { // the train waits, or it flies away
        const u = Math.max(0, way.after);
        vehicle.position.set(-6 * u, 9 * u * u, -Math.max(0, way.ahead) - 2 * u);
        vehicle.rotation.set(0.5 * u, 0, 0.4 * u);
        vehicle.userData.roll(distance);
      } else if (vehicle) {
        vehicle.position.set(park * 2.3, height * (way?.up ?? 1), park * 0.6);
        vehicle.rotation.set(height * 0.07, -lean * 1.1 * (1 - park) + park * 0.7, 0); // the ride turns into the lane
        vehicle.userData.roll(distance);
        root.rotation.y -= lean * 0.5;
      }
    },
  };
}
