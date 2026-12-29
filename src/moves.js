export const LANES = ['left', 'center', 'right'];
export const ACTIONS = ['jump', 'duck'];
export const LABEL = {
  left: ['⬅️', 'Left'], center: ['⏺️', 'Center'], right: ['➡️', 'Right'],
  jump: ['⬆️', 'Jump'], duck: ['⬇️', 'Duck'],
};
// Each move has one color in all parts of the game, for children who cannot read.
export const COLOR = { left: 0x2f9bff, center: 0xffc928, right: 0xff4f8b, jump: 0x3ddc6b, duck: 0xa96bff };
export const isLane = (type) => LANES.includes(type);

// The things that the player can pick. Each one has a voice file with the same name.
const item = (set, icon, color) => ({ set, icon, color });
export const ITEMS = {
  apple: item('fruit', '🍎', 0xe8303a), banana: item('fruit', '🍌', 0xffd93b), orange: item('fruit', '🍊', 0xff8c1a),
  grapes: item('fruit', '🍇', 0x8a3ffc), strawberry: item('fruit', '🍓', 0xff3b5c), pear: item('fruit', '🍐', 0xb5d63a),
  red: item('color', '🎈', 0xf03038), blue: item('color', '🎈', 0x2478ff), yellow: item('color', '🎈', 0xffd21f),
  green: item('color', '🎈', 0x22b14c), purple: item('color', '🎈', 0x9038f0),
  cat: item('animal', '🐱', 0xffb340), dog: item('animal', '🐶', 0xc98f55), bunny: item('animal', '🐰', 0xf6f1f4),
  frog: item('animal', '🐸', 0x58c04a), pig: item('animal', '🐷', 0xff9dba), bear: item('animal', '🐻', 0x8a5a34),
  star: item('treasure', '⭐', 0xffc62e), heart: item('treasure', '❤️', 0xf02846), moon: item('treasure', '🌙', 0xffe27a),
  key: item('treasure', '🔑', 0xffb81f), crown: item('treasure', '👑', 0xffc62e), diamond: item('treasure', '💎', 0x3cc8ff),
  candy: item('candy', '🍬', 0xff4fa3), lollipop: item('candy', '🍭', 0xff5a4f), cookie: item('candy', '🍪', 0xd9a066),
  cupcake: item('candy', '🧁', 0xff9fd0), donut: item('candy', '🍩', 0xa06bff), chocolate: item('candy', '🍫', 0x7a4526),
  present: item('party', '🎁', 0xf0384f), cake: item('party', '🎂', 0xff8fc0), candle: item('party', '🕯️', 0xffc93c),
  drum: item('party', '🥁', 0x2f9bff), trumpet: item('party', '🎺', 0xffb81f), balloon: item('party', '🎈', 0xa06bff),
};
/** The word that the voice says for a move. */
export const wordOf = (move) => move.item ?? move.type;
export const colorOf = (move) => (move.item ? ITEMS[move.item].color : COLOR[move.type]);
