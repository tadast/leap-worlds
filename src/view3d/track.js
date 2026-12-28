// This file changes song time into places on the track. One unit is about 0.6 m for the explorer.
import { BAR, FINALE } from '../song.js';

export const LANE_X = { left: -3, center: 0, right: 3 };
export const PUSH_GAP = 1.9;                            // an obstacle stays this far in front of the explorer
const STOP_SECONDS = 4;                                 // the explorer slows down in the finale

/** `speed` is in units for each second. */
export function createTrack(speed) {
  return {
    speed,
    sectionRange: (s) => [s.start * BAR * speed, (s.start + s.bars) * BAR * speed],
    stage: FINALE * speed + (STOP_SECONDS * speed) / 2, // the place where the explorer stops
    /** The distance of the explorer from the start of the track. */
    distanceAt(t) {
      if (t <= FINALE) return Math.max(0, t) * speed;
      const u = Math.min(t - FINALE, STOP_SECONDS);
      return FINALE * speed + speed * (u - (u * u) / (2 * STOP_SECONDS));
    },
  };
}

/**
 * The distance of an obstacle. The explorer pushes the obstacle until the judge gives a result.
 * Thus a late jump still looks correct, and the explorer never goes through an obstacle.
 */
export function obstacleDistance(hitDistance, explorerDistance, heldDistance) {
  return heldDistance ?? Math.max(hitDistance, explorerDistance + PUSH_GAP);
}
