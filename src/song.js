// This file changes the plan of a world into moves. All times are in seconds from the start of the song.
import { ITEMS, LANES, isLane } from './moves.js';

export const BPM = 120;
export const BEAT = 60 / BPM;
export const BAR = 4 * BEAT;
export const SONG_BARS = 44;
export const SONG_SECONDS = SONG_BARS * BAR;
export const FINALE = 40 * BAR;

const LEAD = BAR;             // from the announcement to the hit
export const PICK_LEAD = 6 * BEAT; // the player must first find the thing

const any = (list, random) => list[Math.floor(random() * list.length)];

/** Selects random moves for one part. `lane` is the lane at the start of the part. */
function randomTypes(slots, lane, random) {
  const needed = [...new Set(slots.flatMap((s) => s.types))];
  for (;;) {
    const list = [];
    let now = lane;
    for (const { types } of slots) {
      const [a, b] = [list.at(-1), list.at(-2)];
      const type = any(types.filter((x) => x !== now             // a lane move must change the lane
        && !(x === a && (types.length > 2 || x === b))), random); // no long rows of the same move
      if (isLane(type)) now = type;
      list.push(type);
    }
    // Each type must occur, or the function tries again.
    if (needed.every((x) => list.includes(x))) return { list, lane: now };
  }
}

/** Selects the thing to pick and two other things, one for each lane. */
function randomItems(set, lane, before, random) {
  const names = Object.keys(ITEMS).filter((x) => ITEMS[x].set === set);
  const item = any(names.filter((x) => x !== before), random);
  const items = { [lane]: item };
  for (const other of LANES) items[other] ??= any(names.filter((x) => !Object.values(items).includes(x)), random);
  return { item, items };
}

/** Makes the moves for one game. Each game is different. */
export function createMoves(world, random = Math.random) {
  let lane = 'center', before = null;
  return world.sections.flatMap((s) => {
    const part = randomTypes(s.slots, lane, random);
    lane = part.lane;
    return s.slots.map((slot, i) => {
      const cueAt = (s.start + slot.bar) * BAR;
      const move = { type: part.list[i], section: s.id, cueAt, hitAt: cueAt + (slot.set ? PICK_LEAD : LEAD) };
      if (!slot.set) return move;
      const pick = randomItems(slot.set, move.type, before, random);
      before = pick.item;
      return { ...move, ...pick };
    });
  });
}

export const sectionAt = (world, t) => world.sections.findLast((s) => t >= s.start * BAR) ?? world.sections[0];
