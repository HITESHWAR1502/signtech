// In a real implementation, you would import @mediapipe/holistic here.
// For Phase 2 scaffolding, we mock the 30-frame extraction loop that sends landmarks.
import { io } from 'socket.io-client';

const BACKEND_URL = 'http://localhost:8000';
const socket = io(BACKEND_URL, {
  autoConnect: false,
  path: "/ws/socket.io"
});

let mediaStream: MediaStream | null = null;
let captureInterval: number | null = null;

chrome.runtime.onMessage.addListener(async (message) => {
  if (message.type === 'START_CAPTURE') {
    startCapture(message.sessionId);
  } else if (message.type === 'STOP_CAPTURE') {
    stopCapture();
  }
});

async function startCapture(sessionId: string) {
  try {
    socket.connect();
    socket.emit('join_session', { session_id: sessionId });

    mediaStream = await navigator.mediaDevices.getUserMedia({
      video: { width: 640, height: 480, frameRate: 30 }
    });

    const videoEl = document.getElementById('video-feed') as HTMLVideoElement;
    videoEl.srcObject = mediaStream;
    videoEl.play();

    console.log('[SignBridge Offscreen] Webcam capture started for SLR');

    // MOCK: Simulate extracting landmarks and batching them
    captureInterval = window.setInterval(() => {
      // Create fake 543 landmark array (normalized 0-1)
      const mockLandmarks = Array(543).fill(0).map(() => ({
        x: Math.random(),
        y: Math.random(),
        z: Math.random()
      }));

      // Instead of sending to Python, send directly to Background script!
      chrome.runtime.sendMessage({
        type: 'EDGE_INFERENCE_BATCH',
        session_id: sessionId,
        landmarks: mockLandmarks,
        timestamp: Date.now()
      });
    }, 100); // 10fps for testing (usually 30fps)

  } catch (err) {
    console.error('[SignBridge Offscreen] Failed to get user media', err);
  }
}

function stopCapture() {
  if (captureInterval) window.clearInterval(captureInterval);
  if (mediaStream) {
    mediaStream.getTracks().forEach(track => track.stop());
  }
  socket.disconnect();
  console.log('[SignBridge Offscreen] Capture stopped');
}
