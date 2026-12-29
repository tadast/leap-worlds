import { createMoves, SONG_SECONDS, sectionAt } from './song.js';
import { WORLDS } from './worlds.js';
import { CHARACTERS } from './characters.js';
import { isLane, wordOf } from './moves.js';
import { createJudge } from './judge.js';
import { createSelector } from './selector.js';
import { loadVoices, renderSong, createPlayer } from './music.js';
import { createKeyboardInput, createCameraInput } from './input.js';
import { createView } from './view.js';
import { explainCameraError } from './camera.js';

const $ = (id) => document.getElementById(id);
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const STAND = { lane: 'center', action: 'none', visible: true };

const voicesReady = loadVoices();
voicesReady.catch(() => {}); // `begin` shows the error
const view = createView();
let audio, player, input, judge, selector, moves = [], world = WORLDS[0], character = CHARACTERS[0];
let mode = 'menu'; // menu, prepare, select, play, end
let paused = false;

function message(main, small = '') {
  $('message').hidden = !main;
  $('message-main').textContent = main;
  $('message-small').textContent = small;
}

function show(screen) {
  for (const id of ['menu', 'end', 'pause', 'select']) $(id).hidden = id !== screen;
  $('game').hidden = screen === 'menu';
  $('stage').classList.toggle('menus', mode === 'select' || mode === 'end');
}

// One loop draws all the modes, so the 3D world is also alive behind the menu.
function frame() {
  requestAnimationFrame(frame);
  if (paused) return;
  const playing = mode === 'play';
  const t = playing || mode === 'end' ? player.time() : 0;
  const state = input && mode !== 'menu' ? input.state() : STAND;
  if (playing) {
    judge.update(t - input.latency, state);
    $('lost').hidden = state.visible;
    if (t > SONG_SECONDS + 0.5) finish();
  }
  if (selector) navigate(state);
  view.render({
    t, mode, duration: SONG_SECONDS, section: sectionAt(world, t), player: state, score: judge?.score ?? 0,
    move: playing ? moves.findLast((m) => t >= m.cueAt && t < m.hitAt + 0.4) ?? null : null,
  });
}

async function begin(createInput, button) {
  const label = button.textContent;
  const buttons = document.querySelectorAll('#menu button');
  buttons.forEach((b) => (b.disabled = true));
  button.textContent = 'Please wait…';
  $('error').textContent = '';
  try {
    audio ??= new AudioContext(); // a click must create it
    input = await createInput();
    player = createPlayer(audio, await voicesReady);
    if (input.latency) for (let s = 5; s > 0; s--) { message(String(s), 'Adults: leave the picture'); await wait(1000); }
    await chooseAll();
  } catch (e) {
    console.error(e);
    $('video').srcObject?.getTracks().forEach((track) => track.stop());
    mode = 'menu';
    message('');
    show('menu');
    $('error').textContent = explainCameraError(e);
  } finally {
    buttons.forEach((b) => (b.disabled = false));
    button.textContent = label;
  }
}

/** The camera must see the player in the middle before the player can move. */
async function calibrate() {
  mode = 'prepare';
  selector = null;
  stopResults();
  player.stop();
  show(null);
  $('section').textContent = '';
  if (input.latency) player.say('middle');
  await input.prepare((progress, visible) => message('🧍', visible ? `Stand in the middle · ${Math.round(progress * 100)}%` : 'I cannot see you. Move back a little.'));
  message('');
}

// The player chooses in two menus: first the character, and then the level.
const MENUS = {
  characters: {
    options: CHARACTERS, sentence: 'choose', current: () => character,
    set(next) { character = next; view.become(character); },
    async done() { openMenu(MENUS.levels); },
  },
  levels: {
    options: WORLDS, sentence: 'level', current: () => world,
    set(next) { world = next; view.show(world); },
    done: play,
  },
};
let menu;

/** In a menu, a duck shows the next card, and a jump chooses. */
function openMenu(next) {
  menu = next;
  mode = 'select';
  $('cards').replaceChildren(...menu.cards);
  highlight(menu.current(), false);
  show('select');
  player.say(menu.sentence);
  selector = createSelector();
}

async function chooseAll() {
  await calibrate();
  openMenu(MENUS.characters);
}

function highlight(option, speak = true) {
  menu.set(option);
  // The cards are in a circle: the chosen one is in the middle, and the next one is on the right.
  const count = menu.cards.length;
  menu.cards.forEach((card, i) => {
    const after = (i - menu.options.indexOf(option) + count) % count;
    const place = after > count / 2 ? after - count : after;
    card.style.setProperty('--place', place);
    card.className = place === 0 ? 'on' : place === 1 ? 'next' : place === Math.floor(count / 2) ? 'last' : '';
  });
  if (!speak) return;
  player.tick();
  if (option.title) player.say(option.id); // the characters have no names
}

function navigate(state) {
  if (mode === 'select') $('lost').hidden = state.visible;
  const choice = selector.update(state);
  if (choice === 'choose') {
    run(mode === 'end' ? chooseAll : choose);
  } else if (choice === 'next' && mode === 'select') {
    highlight(menu.options[(menu.options.indexOf(menu.current()) + 1) % menu.options.length]);
  }
}

/** Starts a change of the screen. An error must be visible to the adult. */
function run(action) {
  selector = null;
  action().catch((e) => { console.error(e); message('😕', 'Load the page again.'); });
}

async function choose() {
  menu.cards[menu.options.indexOf(menu.current())].classList.add('chosen');
  player.hit(true);
  await wait(550);
  await menu.done();
}

async function play() {
  mode = 'prepare';
  judge = null;
  player.stop();
  // Each game has different moves, so each game needs its own song.
  moves = createMoves(world);
  view.reset(moves);
  $('score').textContent = 0;
  $('section').textContent = world.title;
  $('progress').style.transform = 'scaleX(0)';
  show(null);
  message(world.icon, world.title);
  player.say('ready');
  const [song] = await Promise.all([voicesReady.then((voices) => renderSong(voices, world, moves)), wait(1600)]);
  message('');
  start(song);
}

function start(song) {
  judge = createJudge(moves, (result) => {
    view.feedback(result);
    const t = player.time();
    const speaking = moves.some((m) => t > m.cueAt - 0.1 && t < m.cueAt + player.length(wordOf(m)));
    const { type, section } = result.move;
    if (result.hit) player.hit(speaking, world.sounds?.[section]?.[isLane(type) ? 'lane' : type]); else player.miss(speaking);
  });
  player.start(song);
  mode = 'play';
  if (document.hidden) setPaused(true);
}

// Every game gives at least 3 stars.
const starsFor = (hits, total) => 3 + (hits >= total * 0.5) + (hits >= total * 0.85);

let resultTimers = [];
function stopResults() {
  resultTimers.forEach(clearTimeout);
  resultTimers = [];
}

function finish() {
  mode = 'end';
  const { score, hits } = judge;
  $('cue').hidden = true;
  $('lost').hidden = true;
  $('final-hits').textContent = `${hits} of ${moves.length} moves on the beat`;
  $('final-score').textContent = 0;
  const stars = [...$('stars').children];
  stars.forEach((s) => s.classList.remove('on'));
  show('end');
  view.celebrate();
  player.celebrate();

  // The score counts up after the sentence, and then the stars come one by one.
  const later = (ms, action) => resultTimers.push(setTimeout(action, ms));
  const STEPS = 24;
  for (let i = 1; i <= STEPS; i++) later(1700 + i * 40, () => { $('final-score').textContent = Math.round((score * i) / STEPS); });
  for (let i = 0; i < starsFor(hits, moves.length); i++) later(3000 + i * 420, () => { stars[i].classList.add('on'); player.star(i); });

  // The player often jumps for joy at the start, so a jump counts only after the stars.
  $('jump-hint').classList.remove('on');
  later(6200, () => { player.say('again'); $('jump-hint').classList.add('on'); selector = createSelector(); });
}

async function setPaused(value) {
  if (mode !== 'play' || paused === value) return;
  paused = value;
  if (value) await player.pause(); else await player.resume();
  show(value ? 'pause' : null);
}

$('play-camera').onclick = (e) => begin(() => createCameraInput($('video')), e.currentTarget);
$('play-keyboard').onclick = (e) => begin(async () => createKeyboardInput(), e.currentTarget);
$('again').onclick = () => { if (mode === 'end') run(async () => { await calibrate(); await play(); }); };
$('levels').onclick = () => { if (mode === 'end') run(async () => { await calibrate(); openMenu(MENUS.levels); }); };
$('characters').onclick = () => { if (mode === 'end') run(chooseAll); };
// A click on a card also works, for adults.
for (const m of Object.values(MENUS)) m.cards = m.options.map((option) => {
  const card = document.createElement('button');
  if (option.picture) card.append(Object.assign(new Image(), { src: option.picture, alt: option.text }));
  else card.append(Object.assign(document.createElement('span'), { textContent: option.icon }), option.title);
  card.onclick = () => { if (mode === 'select' && selector) { highlight(option, false); run(choose); } };
  return card;
});
$('pause-button').onclick = () => setPaused(true);
$('continue').onclick = () => setPaused(false);
document.querySelectorAll('.quit').forEach((b) => (b.onclick = () => location.reload()));
addEventListener('keydown', (e) => { if (e.key === 'Escape') setPaused(!paused); });
// The browser stops the frames of a hidden page, so the song must stop too.
document.addEventListener('visibilitychange', () => {
  if (document.hidden) setPaused(true);
  if (mode === 'end') { if (document.hidden) player.pause(); else player.resume(); }
});

view.become(character);
view.show(world);
requestAnimationFrame(frame);
// The other worlds load one at a time, so the page can draw between them.
const waiting = WORLDS.slice(1);
(function loadNext() {
  const next = waiting.shift();
  if (next) setTimeout(() => { view.load(next); loadNext(); }, 200);
})();
// The buttons are off in the HTML, so a click cannot get lost before this file runs.
document.querySelectorAll('#menu button').forEach((b) => (b.disabled = false));
