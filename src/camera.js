// This module opens the camera and sends each new frame to the pose worker.

export async function openCamera(video) {
  if (!navigator.mediaDevices?.getUserMedia) {
    throw new Error('This browser does not give access to the camera. Open the page in Chrome at http://localhost.');
  }
  const stream = await navigator.mediaDevices.getUserMedia({
    video: { width: { ideal: 640 }, height: { ideal: 480 }, frameRate: { ideal: 30 }, facingMode: 'user' },
    audio: false,
  });
  video.srcObject = stream;
  await video.play();
}

/** Starts the pose worker. */
export function loadPose() {
  return new Promise((resolve, reject) => {
    // A worker from a blob gets the security policy of the page. A worker from a file does not get it,
    // and a static host cannot add it. MediaPipe then sends its usage log to Google.
    // The policy permits `import()` here, but not a normal `import`.
    const file = JSON.stringify(new URL('./pose-worker.js', import.meta.url).href);
    const code = `import(${file}).catch((e) => postMessage({ type: 'failed', message: e.message }));`;
    const url = URL.createObjectURL(new Blob([code], { type: 'text/javascript' }));
    const worker = new Worker(url, { type: 'module' });
    worker.onerror = (e) => reject(new Error(e.message || 'The pose worker did not start.'));
    worker.onmessage = ({ data }) => {
      if (data.type === 'ready') resolve({ worker, delegate: data.delegate, connections: data.connections });
      if (data.type === 'failed') { worker.terminate(); reject(new Error(data.message)); }
    };
  });
}

/** Calls onFrame({ landmarks, t, aspect, inferenceMs }) for each frame. `t` is the time of the camera frame. `rate` is in frames per second. */
export function trackPose(video, worker, onFrame) {
  let busy = false, waiting = false, last = 0, rate = 30;
  const send = async () => {
    busy = true;
    waiting = false;
    const t = performance.now();
    try {
      const bitmap = await createImageBitmap(video);
      worker.postMessage({ bitmap, t }, [bitmap]);
    } catch {
      busy = false; // the video had no frame yet
    }
  };
  worker.onmessage = ({ data }) => {
    busy = false;
    if (waiting) send(); // a newer frame came during the detection
    const now = performance.now();
    if (last) rate += (1000 / (now - last) - rate) * 0.1;
    last = now;
    onFrame({ ...data, rate, aspect: video.videoWidth / video.videoHeight });
  };
  const step = () => {
    video.requestVideoFrameCallback(step);
    if (busy) waiting = true; else send();
  };
  video.requestVideoFrameCallback(step);
}

export function explainCameraError(e) {
  if (e.name === 'NotAllowedError') return 'The browser did not allow the camera. Allow it in the address bar, then try again.';
  if (e.name === 'NotFoundError') return 'The browser did not find a camera.';
  if (e.name === 'NotReadableError') return 'A different app uses the camera. Close that app, then try again.';
  return `The start failed: ${e.message}`;
}
