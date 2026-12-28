// This module changes pose landmarks into moves: left, center, right, jump, duck.
// It has no browser dependency, so the tests can run in Node.
//
// All distances use the torso length as the unit. The height of the child and
// the distance to the camera then have only a small effect.

const L_SHOULDER = 11, R_SHOULDER = 12, L_HIP = 23, R_HIP = 24;

export const DEFAULTS = {
  minVisibility: 0.5,
  calibrationMs: 3000,
  calibrationMinSeen: 0.7, // part of the frames that must show the body

  laneEnter: 0.8,          // distance from the center to enter a side lane
  laneExit: 0.5,           // distance from the center to go back to the center lane
  sideDwellMs: 60,
  centerDwellMs: 250,      // prevents a "center" move when the child runs from left to right

  jumpShoulderRise: 0.2,
  jumpHipRise: 0.15,       // the hips do not rise when the child only lifts the arms
  jumpRiseNoHips: 0.35,    // stricter limit when the camera does not see the hips
  jumpGainMs: 350,         // the rise must occur in this time
  jumpEnd: 0.1,
  jumpMaxMs: 1000,         // a longer "jump" means that the baseline is wrong

  duckDrop: 0.45,
  duckExit: 0.25,
  duckDwellMs: 100,
  duckAfterJumpMs: 400,    // ignores the bent knees at the end of a jump
  duckMaxMs: 5000,

  baselineTauMs: 4000,     // speed of the slow baseline correction
  lostMs: 600,
};

const median = (a) => {
  const s = [...a].sort((x, y) => x - y);
  return s[Math.floor(s.length / 2)];
};

/** Changes raw landmarks into the few numbers that the detector uses. */
export function measure(landmarks, aspect, minVisibility = DEFAULTS.minVisibility) {
  if (!landmarks) return null;
  const seen = (i) => landmarks[i] && (landmarks[i].visibility ?? 1) >= minVisibility;
  if (!seen(L_SHOULDER) || !seen(R_SHOULDER)) return null;
  // The unit is the image height. The x axis is mirrored: the left of the child is x = 0.
  const mid = (a, b) => ({
    x: (1 - (landmarks[a].x + landmarks[b].x) / 2) * aspect,
    y: (landmarks[a].y + landmarks[b].y) / 2,
  });
  const shoulder = mid(L_SHOULDER, R_SHOULDER);
  const hip = seen(L_HIP) && seen(R_HIP) ? mid(L_HIP, R_HIP) : null;
  return {
    x: (hip ?? shoulder).x,
    shoulderY: shoulder.y,
    hipY: hip?.y ?? null,
    torso: hip ? Math.hypot(hip.x - shoulder.x, hip.y - shoulder.y) : null,
  };
}

export function createDetector({ onMove = () => {}, ...options } = {}) {
  const cfg = { ...DEFAULTS, ...options };
  let phase = 'idle'; // idle, calibrating, ready
  let calibration, base, lane, pendingLane, action, actionSince, lowSince, lastJumpEnd, history, lastT, lastSeen;

  function reset() {
    lane = 'center';
    pendingLane = null;
    action = 'none';
    actionSince = 0;
    lowSince = null;
    lastJumpEnd = -Infinity;
    history = [];
    lastT = null;
    lastSeen = -Infinity;
  }
  reset();

  function calibrate() {
    reset();
    phase = 'calibrating';
    calibration = { frames: [] };
  }

  function stepCalibration(m, t) {
    const { frames } = calibration;
    frames.push({ t, m });
    while (t - frames[0].t > cfg.calibrationMs) frames.shift();
    const full = frames.filter((f) => f.m?.torso);
    const seenPart = full.length / frames.length;
    const span = t - (full[0]?.t ?? t);
    // The median is correct also when the child moves a little.
    if (span >= cfg.calibrationMs * 0.95 && seenPart >= cfg.calibrationMinSeen) {
      const pick = (k) => median(full.map((f) => f.m[k]));
      base = { x: pick('x'), shoulderY: pick('shoulderY'), hipY: pick('hipY'), torso: pick('torso') };
      phase = 'ready';
      return 1;
    }
    return Math.min(0.99, span / cfg.calibrationMs);
  }

  function stepLane(offset, t) {
    let target = lane;
    if (offset <= -cfg.laneEnter) target = 'left';
    else if (offset >= cfg.laneEnter) target = 'right';
    else if (Math.abs(offset) < cfg.laneExit) target = 'center';
    else if ((lane === 'left' && offset > 0) || (lane === 'right' && offset < 0)) target = 'center';

    if (target === lane) { pendingLane = null; return; }
    if (pendingLane?.lane !== target) pendingLane = { lane: target, since: t };
    const dwell = target === 'center' ? cfg.centerDwellMs : cfg.sideDwellMs;
    if (t - pendingLane.since >= dwell) {
      lane = target;
      pendingLane = null;
      onMove({ type: lane, t });
    }
  }

  function setAction(next, t) {
    if (action === 'jump') lastJumpEnd = t;
    action = next;
    actionSince = t;
    lowSince = null;
    if (next !== 'none') onMove({ type: next, t });
  }

  function moveBaselineTo(m) {
    base.shoulderY = m.shoulderY;
    if (m.hipY !== null) base.hipY = m.hipY;
  }

  function stepAction(m, rise, hipRise, t) {
    history.push({ t, rise });
    while (t - history[0].t > cfg.jumpGainMs) history.shift();
    const gain = rise - Math.min(...history.map((h) => h.rise));

    if (action === 'jump') {
      if (rise < cfg.jumpEnd) setAction('none', t);
      else if (t - actionSince > cfg.jumpMaxMs) { moveBaselineTo(m); setAction('none', t); }
      return;
    }
    if (action === 'duck') {
      if (rise > -cfg.duckExit) setAction('none', t);
      else if (t - actionSince > cfg.duckMaxMs) { moveBaselineTo(m); setAction('none', t); }
      return;
    }

    const high = hipRise === null
      ? rise > cfg.jumpRiseNoHips
      : rise > cfg.jumpShoulderRise && hipRise > cfg.jumpHipRise;
    if (high && gain > cfg.jumpShoulderRise * 0.75) { setAction('jump', t); return; }

    if (rise < -cfg.duckDrop && t - lastJumpEnd > cfg.duckAfterJumpMs) {
      lowSince ??= t;
      if (t - lowSince >= cfg.duckDwellMs) setAction('duck', t);
    } else {
      lowSince = null;
    }
  }

  // The child slowly moves nearer or farther. The baseline follows only while the child stands.
  function followBaseline(m, rise, t) {
    const dt = lastT === null ? 0 : t - lastT;
    if (action !== 'none' || Math.abs(rise) > 0.15 || m.hipY === null) return;
    const k = 1 - Math.exp(-dt / cfg.baselineTauMs);
    base.shoulderY += (m.shoulderY - base.shoulderY) * k;
    base.hipY += (m.hipY - base.hipY) * k;
    base.torso += (m.torso - base.torso) * k;
  }

  /** Call this for each camera frame. `t` is the time in milliseconds. */
  function update(landmarks, t, aspect) {
    const m = measure(landmarks, aspect, cfg.minVisibility);
    if (m) lastSeen = t;
    const visible = t - lastSeen < cfg.lostMs;
    if (phase === 'calibrating') {
      const progress = stepCalibration(m, t);
      return { phase, visible, progress, lane, action };
    }
    if (phase !== 'ready' || !m) {
      if (!visible && action !== 'none') setAction('none', t);
      return { phase, visible, lane, action, base };
    }
    const offset = (m.x - base.x) / base.torso;
    const rise = (base.shoulderY - m.shoulderY) / base.torso;
    const hipRise = m.hipY === null ? null : (base.hipY - m.hipY) / base.torso;
    stepLane(offset, t);
    stepAction(m, rise, hipRise, t);
    followBaseline(m, rise, t);
    lastT = t;
    return { phase, visible, lane, action, offset, rise, hipRise, base };
  }

  return { calibrate, update, config: cfg };
}
