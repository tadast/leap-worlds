// This file is the plan of all the worlds. The player selects one world for each game.
// Each world has an introduction, three parts, and a dance. All the songs have the same length.
import { LANES, ACTIONS } from './moves.js';

// A slot is one place in a part for a random move. `bar` is the bar of the announcement.
const steady = (every, count, types) => Array.from({ length: count }, (_, i) => ({ bar: i * every, types }));
// In a pick slot, three things hang in the three lanes, and the player goes to the thing that the voice names.
const picks = (set, count) => Array.from({ length: count }, (_, i) => ({ bar: i * 2, types: LANES, set }));
const picksAndActions = (sets) => sets.flatMap((set, i) => [{ bar: i * 3, types: LANES, set }, { bar: i * 3 + 2, types: ACTIONS }]);

const world = (id, title, icon, options, parts) => ({
  id, title, icon, ...options,
  sections: [
    { id: 'intro', name: 'Wave and bounce!', start: 0, bars: 4, slots: [] },
    ...parts.map(([part, name, slots], i) => ({ id: part, name: `Part ${i + 1}: ${name}`, start: 4 + i * 12, bars: 12, slots })),
    { id: 'finale', name: 'Dance!', start: 40, bars: 4, slots: [] },
  ],
});

// `speed` is in units for each second. `key` moves the song up or down, in half tones.
export const WORLDS = [
  world('jungle', 'Lava Jungle', '🌋', { ride: 'run', speed: 12, key: 0, lead: 'marimba' }, [
    ['river', 'River', steady(2, 6, LANES)],
    ['caves', 'Caves', steady(2, 6, ACTIONS)],
    ['volcano', 'Volcano', steady(1, 12, [...LANES, ...ACTIONS])],
  ]),
  world('mall', 'Shopping Mall', '🛒', { ride: 'cart', speed: 10, key: 2, lead: 'organ' }, [
    ['hall', 'Cart race', steady(2, 6, LANES)],
    ['toys', 'Toy shop', picks('animal', 6)],
    ['sale', 'Big sale', steady(1, 12, [...LANES, ...ACTIONS])],
  ]),
  world('snow', 'Snow Ride', '🛷', { ride: 'sleigh', speed: 15, key: 5, lead: 'bell' }, [
    ['forest', 'Snow forest', steady(2, 6, LANES)],
    ['icecave', 'Ice cave', steady(2, 6, ACTIONS)],
    ['aurora', 'Northern lights', steady(1, 12, [...LANES, ...ACTIONS])],
  ]),
  world('garden', 'Fruit Garden', '🍎', { ride: 'scooter', speed: 7.5, key: -3, lead: 'pluck' }, [
    ['orchard', 'Pick the fruit', picks('fruit', 6)],
    ['balloons', 'Catch the balloon', picks('color', 6)],
    ['farm', 'Pick and jump', picksAndActions(['fruit', 'animal', 'color', 'fruit'])],
  ]),
  world('egypt', 'Ancient Egypt', '🐪', { ride: 'camel', speed: 9, key: 2, lead: 'reed' }, [
    ['desert', 'Desert', steady(2, 6, LANES)],
    ['pyramid', 'Treasure hunt', picksAndActions(['treasure', 'treasure', 'treasure', 'treasure'])],
    ['nile', 'River Nile', steady(1, 12, [...LANES, ...ACTIONS])],
  ]),
];
export const worldOf = (id) => WORLDS.find((w) => w.id === id);
