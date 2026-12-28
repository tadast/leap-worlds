// This module changes the motion of the player into choices in the level menu.

export function createSelector() {
  let armed = false;
  return {
    /** Gives 'choose' for a jump, 'next' for a duck, and null for no change. */
    update({ action }) {
      if (action === 'none') armed = true; // an old jump must end before a new one counts
      else if (armed) { armed = false; return action === 'jump' ? 'choose' : 'next'; }
      return null;
    },
  };
}
