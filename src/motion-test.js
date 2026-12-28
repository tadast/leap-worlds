import { createDetector } from './detector.js';
import { openCamera, loadPose, trackPose, explainCameraError } from './camera.js';
import { LABEL } from './moves.js';

const $ = (id) => document.getElementById(id);
// Each lane move starts in a different lane, so an old position cannot count as a correct move.
const SEQUENCE = ['left', 'center', 'jump', 'right', 'duck', 'center', 'jump', 'left', 'duck', 'right'];
const MOVE_MS = 2600;
const REST_MS = 900;
const PASS = 0.9;

const video = $('video'), overlay = $('overlay'), ctx = overlay.getContext('2d');
let connections = [], delegate = '', state = null, fps = 0, inference = 0, lastFrame = 0;
let step = null;    // the test move that is active now
let running = false;
let results = [];

const detector = createDetector({
  onMove({ type, t }) {
    flash(type);
    if (!step) return;
    if (type === step.type && step.time === null) step.time = t - step.start;
    else if (type !== step.type) step.others.push(type);
  },
});

function flash(type) {
  const el = $('flash');
  el.textContent = `${LABEL[type][0]} ${LABEL[type][1]}`;
  el.classList.remove('on');
  void el.offsetWidth; // starts the animation again
  el.classList.add('on');
}

function setPrompt(main = '', small = '') {
  $('prompt').replaceChildren(main);
  if (small) $('prompt').append(Object.assign(document.createElement('small'), { textContent: small }));
}

function say(text) {
  if (!('speechSynthesis' in window)) return;
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.lang = 'en-US';
  u.rate = 1.1;
  speechSynthesis.speak(u);
}

const wait = (ms) => new Promise((r) => setTimeout(r, ms));

function onFrame({ landmarks, t, aspect, inferenceMs }) {
  state = detector.update(landmarks, t, aspect);
  if (lastFrame) fps += (1000 / (t - lastFrame) - fps) * 0.05;
  inference += (inferenceMs - inference) * 0.05;
  lastFrame = t;
  draw(landmarks, aspect);
  $('hint').textContent = state.visible ? '' : 'I cannot see the shoulders. Move back a little.';
  $('stats').textContent = `${fps.toFixed(0)} frames/s · ${inference.toFixed(0)} ms per frame on ${delegate}`
    + (state.rise === undefined ? '' : ` · side ${state.offset.toFixed(2)} · height ${state.rise.toFixed(2)}`);
}

function draw(landmarks, aspect) {
  const w = (overlay.width = video.videoWidth), h = (overlay.height = video.videoHeight);
  if (state.base) {
    const { laneEnter } = detector.config;
    const edge = (sign) => ((state.base.x + sign * laneEnter * state.base.torso) / aspect) * w;
    const [a, b] = [edge(-1), edge(1)];
    const area = { left: [0, a], center: [a, b], right: [b, w] }[state.lane];
    ctx.fillStyle = 'rgb(55 214 122 / .22)';
    ctx.fillRect(area[0], 0, area[1] - area[0], h);
    ctx.strokeStyle = 'rgb(255 246 224 / .7)';
    ctx.lineWidth = 2;
    for (const x of [a, b]) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke(); }
  }
  if (!landmarks) return;
  const px = (p) => [(1 - p.x) * w, p.y * h];
  ctx.strokeStyle = state.action === 'none' ? '#fff6e0' : '#ff6b2c';
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  for (const { start, end } of connections) {
    if (landmarks[start].visibility < 0.5 || landmarks[end].visibility < 0.5) continue;
    ctx.beginPath(); ctx.moveTo(...px(landmarks[start])); ctx.lineTo(...px(landmarks[end])); ctx.stroke();
  }
}

async function calibrate() {
  detector.calibrate();
  state = null;
  say('Stand in the middle');
  while (state?.phase !== 'ready') {
    setPrompt('🧍', `Stand in the middle · ${Math.round((state?.progress ?? 0) * 100)}%`);
    await wait(100);
  }
  setPrompt();
}

// One action runs at a time. The buttons stay off until it ends.
async function exclusive(action) {
  if (running) return;
  running = true;
  $('run').disabled = $('recalibrate').disabled = true;
  try { await action(); } finally {
    running = false;
    $('run').disabled = $('recalibrate').disabled = false;
  }
}

function toggleResults(show) {
  $('results').hidden = !show;
  $('bar').hidden = show;
}

async function runTest() {
  toggleResults(false);
  for (let s = 5; s > 0; s--) { setPrompt(String(s), 'Adults: leave the picture'); await wait(1000); }
  await calibrate();
  results = [];
  for (const type of SEQUENCE) {
    setPrompt(...LABEL[type]);
    say(LABEL[type][1]);
    // A child who moves back to the lane too early is already in the correct position.
    const early = state.lane === type;
    step = { type, start: performance.now(), time: early ? 0 : null, others: [], done: true };
    await wait(MOVE_MS);
    results.push(step);
    step = null;
    setPrompt();
    await wait(REST_MS);
  }
  say('Great job!');
  showResults();
}

function showResults() {
  const counted = results.filter((r) => r.done);
  const hits = counted.filter((r) => r.time !== null).length;
  const passed = counted.length > 0 && hits / counted.length >= PASS;
  $('verdict').textContent = `${hits} of ${counted.length} moves detected: ${passed ? 'pass' : 'not a pass'}`;
  $('verdict').className = passed ? 'ok' : 'miss';
  $('rows').replaceChildren(...results.map((r) => {
    const row = document.createElement('tr');
    const hit = r.time !== null;
    if (!r.done) row.className = 'skip';
    const box = Object.assign(document.createElement('input'), { type: 'checkbox', checked: r.done });
    box.setAttribute('aria-label', `The child did the move: ${LABEL[r.type][1]}`);
    box.onchange = () => { r.done = box.checked; showResults(); };
    const cells = [box, LABEL[r.type].join(' '), hit ? 'Detected' : 'Missed',
      !hit ? '–' : r.time === 0 ? 'Already there' : `${(r.time / 1000).toFixed(1)} s`, r.others.map((o) => LABEL[o][1]).join(', ') || '–'];
    cells.forEach((c) => { const td = document.createElement('td'); td.append(c); row.append(td); });
    row.children[2].className = hit ? 'ok' : 'miss';
    return row;
  }));
  toggleResults(true);
}

$('start').onclick = async () => {
  const button = $('start');
  button.disabled = true;
  button.textContent = 'Please wait…';
  $('error').textContent = '';
  try {
    await openCamera(video);
    const pose = await loadPose();
    ({ connections, delegate } = pose);
    $('panel').hidden = true;
    $('bar').hidden = false;
    trackPose(video, pose.worker, onFrame);
    await exclusive(calibrate);
  } catch (e) {
    console.error(e);
    video.srcObject?.getTracks().forEach((track) => track.stop());
    $('error').textContent = explainCameraError(e);
    button.disabled = false;
    button.textContent = 'Start the camera';
  }
};
$('run').onclick = $('again').onclick = () => exclusive(runTest);
$('recalibrate').onclick = () => exclusive(calibrate);
$('close').onclick = () => toggleResults(false);
