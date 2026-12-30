// Opens the front camera into `video` and returns a one-hand MediaPipe tracker.
const MP = 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@1.5.0';
const MODEL = 'https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task';

export async function openHand(video, status) {
  if (!navigator.mediaDevices?.getUserMedia) throw new Error('This browser is not giving the page a camera. Open the https link in Safari or Chrome.');
  const stream = await navigator.mediaDevices.getUserMedia({ audio: false, video: { facingMode: 'user', width: { ideal: 640 }, height: { ideal: 480 } } });
  try {
    video.srcObject = stream; await video.play();
    status('Loading hand tracking. The first time can take a little while.');
    const { FilesetResolver, HandLandmarker } = await import(MP + '/vision_bundle.mjs');
    const files = await FilesetResolver.forVisionTasks(MP + '/wasm');
    const make = delegate => HandLandmarker.createFromOptions(files, { baseOptions: { modelAssetPath: MODEL, delegate }, runningMode: 'VIDEO', numHands: 1 });
    return await make('GPU').catch(() => make('CPU'));
  } catch (e) { stream.getTracks().forEach(t => t.stop()); throw e; }
}

export const whyNot = e => e.name === 'NotAllowedError'
  ? 'The camera was blocked. Allow it in your browser settings and try again, or use touch.'
  : 'Hand tracking did not start: ' + e.message;
