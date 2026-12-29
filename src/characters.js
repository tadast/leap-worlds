// This file is the list of the characters. The player selects one character before the level.
// The shape of each character is in `view3d/characters/`. The characters have no names: `text` tells what the picture shows.
const character = (id, text) => ({ id, text, picture: `images/characters/${id}.jpg` });

export const CHARACTERS = [
  character('kitty', 'A girl with brown hair and a kitty dress'),
  character('dino', 'A boy with black curls and a dinosaur suit'),
  character('cape', 'A girl with black braids and a star cape'),
  character('alien', 'A green alien with one big eye and a jet pack'),
  character('pirate', 'A boy with blond hair and a red bandana'),
  character('butterfly', 'A girl with black hair puffs and butterfly wings'),
  character('guitar', 'A boy with black hair and a guitar on his back'),
  character('fox', 'A fox with a blue scarf and a big tail'),
  character('ghost', 'A small white ghost with a purple hat and orange boots'),
  character('cupcake', 'A birthday cupcake that winks, with a big smile and a party hat'),
];
