// This file is the plan of all the worlds. The player selects one world for each game.
// Each world has an introduction, three parts, and a dance. All the songs have the same length.
import { LANES, ACTIONS } from './moves.js';

// A slot is one place in a part for a random move. `bar` is the bar of the announcement.
const steady = (every, count, types) => Array.from({ length: count }, (_, i) => ({ bar: i * every, types }));
// In a pick slot, three things hang in the three lanes, and the player goes to the thing that the voice names.
const picks = (set, count) => Array.from({ length: count }, (_, i) => ({ bar: i * 2, types: LANES, set }));
// In a maze, the free way changes its lane, and some obstacles are across the full way.
const maze = [LANES, LANES, ACTIONS, LANES, ACTIONS, LANES].map((types, i) => ({ bar: i * 2, types }));
const picksAndActions = (sets) => sets.flatMap((set, i) => [{ bar: i * 3, types: LANES, set }, { bar: i * 3 + 2, types: ACTIONS }]);

const world = (id, title, icon, options, parts) => ({
  id, title, icon, ...options,
  sections: [
    { id: 'intro', name: 'Wave and bounce!', start: 0, bars: 4, slots: [] },
    ...parts.map(([part, name, slots], i) => ({ id: part, name: `Part ${i + 1}: ${name}`, start: 4 + i * 12, bars: 12, slots })),
    { id: 'finale', name: 'Dance!', start: 40, bars: 4, slots: [] },
  ],
});

// `speed` is in units for each second. `trip` is a second ride for one part only. In the parts of `bucket`,
// the explorer carries a bucket for the candy. `sounds` has the sound of a hit for the parts where the player hits a thing.
// `shower` names the things that fall from the sky at the end. The music of each world is in `soundtracks.js`.
export const WORLDS = [
  world('jungle', 'Lava Jungle', '🌋', { ride: 'run', speed: 12 }, [
    ['river', 'River', steady(2, 6, LANES)],
    ['caves', 'Caves', steady(2, 6, ACTIONS)],
    ['volcano', 'Volcano', steady(1, 12, [...LANES, ...ACTIONS])],
  ]),
  world('mall', 'Shopping Mall', '🛒', { ride: 'cart', speed: 10 }, [
    ['hall', 'Cart race', steady(2, 6, LANES)],
    ['toys', 'Toy shop', picks('animal', 6)],
    ['sale', 'Big sale', steady(1, 12, [...LANES, ...ACTIONS])],
  ]),
  world('snow', 'Snow Ride', '🛷', { ride: 'sleigh', speed: 15 }, [
    ['forest', 'Snow forest', steady(2, 6, LANES)],
    ['icecave', 'Ice cave', steady(2, 6, ACTIONS)],
    ['aurora', 'Northern lights', steady(1, 12, [...LANES, ...ACTIONS])],
  ]),
  world('garden', 'Fruit Garden', '🍎', { ride: 'scooter', speed: 7.5 }, [
    ['orchard', 'Pick the fruit', picks('fruit', 6)],
    ['balloons', 'Catch the balloon', picks('color', 6)],
    ['farm', 'Pick and jump', picksAndActions(['fruit', 'animal', 'color', 'fruit'])],
  ]),
  world('egypt', 'Ancient Egypt', '🐪', { ride: 'camel', speed: 9 }, [
    ['desert', 'Desert', steady(2, 6, LANES)],
    ['pyramid', 'Treasure hunt', picksAndActions(['treasure', 'treasure', 'treasure', 'treasure'])],
    ['nile', 'River Nile', steady(1, 12, [...LANES, ...ACTIONS])],
  ]),
  world('halloween', 'Halloween', '🎃', { ride: 'run', speed: 9, trip: { ride: 'train', section: 'train' }, bucket: ['intro', 'village', 'finale'] }, [
    ['village', 'Trick or treat', picks('candy', 6)],
    ['train', 'Ghost train', steady(2, 6, ACTIONS)],
    ['house', 'Haunted house', steady(1, 12, [...LANES, ...ACTIONS])],
  ]),
  world('birthday', 'Birthday Party', '🎂', { ride: 'run', speed: 10, shower: 'birthday', sounds: { meadow: { lane: 'smash', jump: 'pop', duck: 'blow' } } }, [
    ['town', 'Birthday town', picks('party', 6)],
    ['cake', 'Inside the cake', maze],
    ['meadow', 'Party outside the town', steady(1, 12, [...LANES, ...ACTIONS])],
  ]),
];
export const worldOf = (id) => WORLDS.find((w) => w.id === id);
