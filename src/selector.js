// This module changes the motion of the player into steps through the level menu.
const REPEAT_SECONDS = 1.4; // a player who stays at one side goes through the levels slowly

export function createSelector() {
  let lane = 'center', since = 0, armed = false;
  return {
    /** Gives -1 or 1 for a step to one side, 'choose' for a jump, and 0 for no change. */
    update(t, player) {
      if (player.action === 'jump' && armed) { armed = false; return 'choose'; }
      if (player.action === 'none') armed = true; // an old jump must end before a new one counts
      const changed = player.lane !== lane;
      if (!changed && t - since < REPEAT_SECONDS) return 0;
      lane = player.lane;
      since = t;
      return lane === 'left' ? -1 : lane === 'right' ? 1 : 0;
    },
  };
}
