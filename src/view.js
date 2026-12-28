// The view has two layers: the 3D scene and the page elements above it.
import { ITEMS, LABEL, colorOf } from './moves.js';
import { createScene } from './view3d/scene.js';

const $ = (id) => document.getElementById(id);
const TURN = { left: -90, right: 90, jump: 0, duck: 180 };
const css = (color) => `#${color.toString(16).padStart(6, '0')}`;
const PRAISE = ['Yes!', 'Wow!', 'Super!', 'Great!'];

export function createView() {
  const scene = createScene($('scene'));
  let shownMove = null, shownSection = null;

  function restart(el, name) {
    el.classList.remove('hit', 'miss', 'on');
    void el.offsetWidth; // starts the animation again
    if (name) el.classList.add(name);
  }

  return {
    get quality() { return scene.quality; },
    load: scene.load,
    show: scene.show,
    /** Prepares the view for the moves of a new game. */
    reset(moves) {
      scene.reset(moves);
      shownSection = null;
      $('cue').hidden = true;
      shownMove = null;
      restart($('feedback'));
      restart($('banner'));
    },
    /** Call this for each frame. */
    render({ t, duration, section, move, player, score, mode }) {
      scene.draw({ t, mode, section: section.id, player });
      if (mode !== 'play') return;
      $('score').textContent = score;
      $('progress').style.transform = `scaleX(${Math.min(1, Math.max(0, t / duration))})`;

      if (section !== shownSection) {
        shownSection = section;
        $('banner').classList.toggle('low', section.slots.some((s) => s.set)); // the picture of the thing is above
        const [level, name] = section.name.includes(':') ? section.name.split(': ') : ['', section.name];
        $('section').textContent = section.name;
        $('banner-level').textContent = level;
        $('banner-name').textContent = name;
        restart($('banner'), 'on');
      }
      if (move !== shownMove) {
        shownMove = move;
        $('cue').hidden = !move;
        if (move) {
          $('cue').style.setProperty('--move', css(colorOf(move)));
          $('cue').classList.toggle('pick', !!move.item);
          $('cue-word').textContent = move.item ? move.item[0].toUpperCase() + move.item.slice(1) : LABEL[move.type][1];
          const balloon = ITEMS[move.item]?.set === 'color';
          $('cue-balloon').style.display = balloon ? '' : 'none';
          $('cue-icon').textContent = move.item && !balloon ? ITEMS[move.item].icon : '';
          $('cue-arrow').style.display = move.item || move.type === 'center' ? 'none' : '';
          $('cue-dot').style.display = !move.item && move.type === 'center' ? '' : 'none';
          $('cue-arrow').setAttribute('transform', `rotate(${TURN[move.type] ?? 0} 50 50)`);
        }
      }
      if (move) {
        const left = Math.max(0, (move.hitAt - t) / (move.hitAt - move.cueAt));
        $('ring').style.transform = `scale(${1 + left * 0.45})`;
      }
    },
    celebrate: () => scene.celebrate(),
    /** Call this for each result of the judge. */
    feedback(result) {
      scene.result(result);
      const el = $('feedback');
      el.textContent = result.hit ? `${PRAISE[Math.floor(Math.random() * PRAISE.length)]} +100` : 'Good try! +25';
      restart(el, result.hit ? 'hit' : 'miss');
    },
  };
}
