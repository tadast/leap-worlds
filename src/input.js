// The two inputs have the same shape: `state()` gives { lane, action, visible } and `latency` is in seconds.
import { createDetector } from './detector.js';
import { openCamera, loadPose, trackPose } from './camera.js';

const LANES = ['left', 'center', 'right'];
const JUMP_MS = 450;

export function createKeyboardInput() {
  let lane = 1, jumpUntil = 0, ducking = false;
  addEventListener('keydown', (e) => {
    if (!e.key.startsWith('Arrow')) return;
    e.preventDefault();
    if (e.repeat) return;
    if (e.key === 'ArrowLeft') lane = Math.max(0, lane - 1);
    if (e.key === 'ArrowRight') lane = Math.min(2, lane + 1);
    if (e.key === 'ArrowUp') jumpUntil = performance.now() + JUMP_MS;
    if (e.key === 'ArrowDown') ducking = true;
  });
  addEventListener('keyup', (e) => { if (e.key === 'ArrowDown') ducking = false; });
  return {
    latency: 0,
    /** The level menu calls this after a step, so that each key press is one step. */
    recenter: () => { lane = 1; },
    prepare: async () => { lane = 1; jumpUntil = 0; ducking = false; },
    state: () => ({
      lane: LANES[lane],
      action: performance.now() < jumpUntil ? 'jump' : ducking ? 'duck' : 'none',
      visible: true,
    }),
  };
}

export async function createCameraInput(video) {
  await openCamera(video);
  const { worker } = await loadPose();
  const detector = createDetector();
  let latest = { lane: 'center', action: 'none', visible: false, phase: 'idle' };
  trackPose(video, worker, ({ landmarks, t, aspect, rate }) => { latest = { ...detector.update(landmarks, t, aspect), rate }; });
  return {
    // This is the time for the camera, the model, and the start of the move.
    latency: 0.15,
    /** Calibrates. The function ends when the camera sees the player in the middle. */
    async prepare(onProgress) {
      detector.calibrate();
      latest = { ...latest, phase: 'calibrating', progress: 0 };
      while (latest.phase !== 'ready') {
        onProgress(latest.progress ?? 0, latest.visible);
        await new Promise((r) => setTimeout(r, 100));
      }
    },
    state: () => latest,
  };
}
