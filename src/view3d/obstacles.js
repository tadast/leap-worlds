// Each move has one obstacle group. A row of gems shows the correct way, but not when the player must pick a thing.
import * as THREE from 'three';
import { BEAT } from '../song.js';
import { COLOR, ITEMS, LANES, isLane } from '../moves.js';
import { LANE_X, obstacleDistance } from './track.js';
import { createItem } from './items.js';
import { damp, flat, glow, merge, mesh, part, shape } from './kit.js';

const VISIBLE_AHEAD = 110;
const ITEM_HEIGHT = 3.35, BAR_HEIGHT = 5.3;

export function createObstacles(effects) {
  const root = new THREE.Group();
  const gemGeometry = shape.gem(0.34);
  const gemMaterials = Object.fromEntries(Object.entries(COLOR).map(([type, c]) => [type, glow(c, 1.5)]));
  const gemPath = {
    jump: (d) => 1.1 + 2.1 * Math.max(0, 1 - (d / 5) ** 2),
    duck: () => 0.55,
  };
  const string = part(shape.box(0.05, 1, 0.05), 0xffffff, { at: [0, 0.5, 0] });
  const stringMaterial = flat();
  let items = [], speed = 12, blockers, gateShape;

  /** The frame that holds the things to pick. */
  const frame = ({ post, bar, extra }) => merge([
    ...[-1, 1].map((s) => part(shape.tube(0.2, 0.26, BAR_HEIGHT + 0.2, 8), post, { at: [s * 5.5, BAR_HEIGHT / 2, 0] })),
    part(shape.box(11.4, 0.34, 0.4), bar, { at: [0, BAR_HEIGHT, 0] }),
    ...Array.from({ length: 12 }, (_, i) => part(shape.ball(0.36, 1), extra[i % extra.length], { at: [-5.5 + i, BAR_HEIGHT + 0.15 + (i % 2) * 0.16, 0.12] })),
  ]);

  function pickGate(move, group) {
    const balloon = ITEMS[move.item].set === 'color'; // balloons fly, so they need no frame
    if (!balloon) group.add(mesh(gateShape));
    return LANES.map((lane) => {
      const g = new THREE.Group();
      const thing = createItem(move.items[lane]);
      g.add(thing);
      g.position.set(LANE_X[lane], ITEM_HEIGHT, 0);
      let line = null;
      if (!balloon) {
        line = new THREE.Mesh(string, stringMaterial);
        line.position.set(LANE_X[lane], BAR_HEIGHT, -0.05);
        group.add(line);
      }
      group.add(g);
      return { lane, g, line, size: 0.01, right: lane === move.type };
    });
  }

  function build(move) {
    const group = new THREE.Group();
    root.add(group);
    const item = { move, hit: move.hitAt * speed, group, blockers: [], gems: [], picks: null, held: null, pops: [], target: null, result: null, age: 0 };
    if (move.item) {
      item.picks = pickGate(move, group);
      return item;
    }
    if (isLane(move.type)) {
      for (const lane of LANES) {
        if (lane === move.type) continue;
        const b = blockers.lane(move.section);
        if (!b) continue;
        b.position.x = LANE_X[lane];
        b.userData.lane = lane;
        item.blockers.push(b);
      }
    } else {
      item.blockers.push(blockers[move.type](move.section));
    }
    // A world can add a target: a thing that the player hits, or a wall with a free way. The other obstacles are then optional.
    item.target = blockers.target?.(move) ?? null;
    if (item.target) group.add(item.target);
    item.blockers = item.blockers.filter(Boolean);
    item.blockers.forEach((b) => { b.userData.home = b.position.clone(); });
    if (item.blockers.length) group.add(...item.blockers);
    item.gems = [-5, -2.5, 0, 2.5, 5].map((d) => {
      const gem = new THREE.Mesh(gemGeometry, gemMaterials[move.type]);
      gem.userData = { distance: item.hit + d, y: (gemPath[move.type] ?? (() => 1.1))(d) };
      gem.position.set(LANE_X[move.type] ?? 0, gem.userData.y, -(item.hit + d));
      root.add(gem);
      return gem;
    });
    return item;
  }

  /** The correct thing flies to the explorer. The gate goes up, so that it does not touch the camera. */
  function updatePick(item, dt, { now, t, beat, explorerX, explorerHeight }) {
    const { age } = item;
    item.group.position.y = item.result && !item.result.hit ? Math.max(0, age - 0.25) ** 2 * 26 : age ** 2 * 26;
    const far = Math.max(0, item.hit - item.distance);
    for (const p of item.picks) {
      // The things are large when they are far away, so the player can see them from the start.
      const shown = t >= item.move.cueAt ? Math.min(1.72, 1.05 + far * 0.036) : 0;
      const wrong = item.result && !p.right;
      p.size = damp(p.size, wrong ? 0 : shown, wrong ? 9 : 14, dt);
      p.g.visible = p.size > 0.02;
      if (p.line) { // the string goes from the bar to the top of the thing
        p.line.visible = p.g.visible && !(p.right && item.result?.hit);
        p.line.scale.y = -Math.max(0.05, BAR_HEIGHT - ITEM_HEIGHT - p.size * 0.8);
      }
      const swing = Math.sin(now * 2.4 + LANE_X[p.lane]) * 0.12;
      p.g.rotation.set(0, Math.sin(now * 1.6 + p.lane.length) * 0.35, swing);
      let size = p.size * (1 + beat * 0.08);
      p.g.position.set(LANE_X[p.lane], ITEM_HEIGHT, 0);
      if (item.result && p.right) {
        if (item.result.hit) { // a short hop, then to the hands of the explorer
          const u = Math.min(1, age / 0.55);
          p.g.position.set(
            LANE_X[p.lane] + (explorerX - LANE_X[p.lane]) * u,
            ITEM_HEIGHT + Math.sin(u * Math.PI) * 1.2 - (ITEM_HEIGHT - 2.1 - explorerHeight) * u - item.group.position.y,
            (item.distance - item.explorer - 0.5) * u, // the gate is behind the explorer soon
          );
          p.g.rotation.y = u * 9;
          size *= 1 - u * 0.75;
          if (u >= 1) p.g.visible = false;
        } else size *= 1.15 + Math.sin(age * 16) * 0.2; // shows the correct answer
      }
      p.g.scale.setScalar(Math.max(0.001, size));
    }
  }

  return {
    root,
    /** Builds the obstacles for the moves of a new game. */
    load(moves, view) {
      root.clear();
      speed = view.track.speed;
      blockers = view.blockers;
      gateShape = moves.some((m) => m.item) ? frame(blockers.gate) : null;
      items = moves.map(build);
    },
    clear() { root.clear(); items = []; },
    /** The judge gave a result. After a miss, the obstacle jumps out of the way. Gives true if the explorer must jump to the target. */
    resolve(result, distance, player) {
      const item = items.find((i) => i.move === result.move);
      item.held = obstacleDistance(item.hit, distance, null);
      item.result = result;
      const { bursts = [], leap = false } = item.target?.userData ?? {};
      if (result.hit) {
        for (const { x, y, color } of bursts) effects.burst(new THREE.Vector3(x, y, -item.held), color, 12, 6);
        return leap;
      }
      item.pops = item.blockers
        .filter((b) => !b.userData.lane || b.userData.lane === player.lane)
        .map((b) => ({ b, age: 0, side: (b.position.x || (Math.random() < 0.5 ? -1 : 1)) > 0 ? 1 : -1 }));
      return false;
    },
    update(dt, { distance, now, t, explorerX, explorerHeight }) {
      const beat = Math.exp(-(((Math.max(0, t) / BEAT) % 1)) * 4);
      for (const item of items) {
        if (item.result) item.age += dt;
        // The player must see the end of a target, so it stays in front of the explorer for a short time.
        if (item.result && item.age < (item.target?.userData.stay ?? 0)) item.held = obstacleDistance(item.held, distance, null);
        const d = obstacleDistance(item.hit, distance, item.held);
        const near = d - distance < VISIBLE_AHEAD && d - distance > -14;
        item.group.visible = near;
        if (near) {
          item.group.position.z = -d;
          item.distance = d;
          item.explorer = distance;
          if (item.picks) updatePick(item, dt, { now, t, beat, explorerX, explorerHeight });
          for (const b of item.blockers) b.userData.dance(beat, now, d - distance);
          item.target?.userData.dance(beat, now, item.age, item.result?.hit);
          for (const p of item.pops) {
            p.age += dt;
            p.b.position.set(p.b.userData.home.x + p.side * 9 * p.age, 9 * p.age - 11 * p.age ** 2 + 0.2, -10 * p.age);
            p.b.rotation.set(p.age * 5, 0, -p.side * p.age * 6);
            p.b.visible = p.age < 1.2;
          }
        }
        for (const gem of item.gems) {
          const ahead = gem.userData.distance - distance;
          gem.visible = !gem.userData.taken && ahead < VISIBLE_AHEAD && ahead > -8;
          if (!gem.visible) continue;
          gem.rotation.y = now * 3;
          gem.scale.setScalar(1 + beat * 0.25);
          const sameLane = !isLane(item.move.type) || Math.abs(gem.position.x - explorerX) < 1.6;
          if (!isLane(item.move.type)) gem.position.x = explorerX;
          if (t > 0 && ahead < 0.3 && sameLane) {
            gem.userData.taken = true;
            effects.burst(gem.position, COLOR[item.move.type], 6, 4);
          }
        }
      }
    },
  };
}
