// This module compares the state of the player with the schedule and keeps the score.
import { isLane } from './moves.js';

export const POINTS = { hit: 100, miss: 25 };
const WINDOW = 0.5;      // seconds before and after the hit
const LANE_EARLY = 0.1;  // the player can wait in the correct lane, so the reward comes on the beat

export function createJudge(moves, onResult = () => {}) {
  let index = 0, score = 0, hits = 0;

  function resolve(hit) {
    const move = moves[index++];
    score += hit ? POINTS.hit : POINTS.miss;
    if (hit) hits += 1;
    onResult({ move, hit, score, hits });
  }

  return {
    /** `t` is the song time of the action. `player` has the current `lane` and `action`. */
    update(t, player) {
      while (index < moves.length && t > moves[index].hitAt + WINDOW) resolve(false);
      const move = moves[index];
      if (!move) return;
      const early = isLane(move.type) ? LANE_EARLY : WINDOW;
      if (t < move.hitAt - early) return;
      if (player.lane === move.type || player.action === move.type) resolve(true);
    },
    get score() { return score; },
    get hits() { return hits; },
  };
}
