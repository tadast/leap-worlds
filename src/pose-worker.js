// This worker runs MediaPipe Pose away from the main thread, so the 3D picture stays smooth.
const CDN = 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@1.5.0';
const MODEL = 'https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_lite/float16/1/pose_landmarker_lite.task';

let landmarker, lastT = 0;

async function load() {
  const { FilesetResolver, PoseLandmarker } = await import(`${CDN}/vision_bundle.mjs`);
  const files = await FilesetResolver.forVisionTasks(`${CDN}/wasm`, true); // true: a module worker needs the module files
  const create = (delegate) => PoseLandmarker.createFromOptions(files, {
    baseOptions: { modelAssetPath: MODEL, delegate },
    runningMode: 'VIDEO',
    numPoses: 1,
  });
  let delegate = 'GPU';
  try {
    landmarker = await create('GPU');
  } catch (e) {
    console.warn('The GPU delegate failed. The worker uses the CPU.', e);
    delegate = 'CPU';
    landmarker = await create('CPU');
  }
  postMessage({ type: 'ready', delegate, connections: PoseLandmarker.POSE_CONNECTIONS });
}

onmessage = ({ data: { bitmap, t } }) => {
  const start = performance.now();
  lastT = Math.max(t, lastT + 1); // MediaPipe needs a time that always increases
  let landmarks = null;
  try {
    landmarks = landmarker.detectForVideo(bitmap, lastT).landmarks[0] ?? null;
  } finally {
    bitmap.close();
    postMessage({ type: 'pose', landmarks, t, inferenceMs: performance.now() - start });
  }
};

load().catch((e) => postMessage({ type: 'failed', message: e.message }));
