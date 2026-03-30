import { io } from 'socket.io-client';

const BACKEND_URL = 'http://localhost:8000';
let audioStream: MediaStream | null = null;
let mediaRecorder: MediaRecorder | null = null;
let socket: any = null;

export async function startAudioCapture(sessionId: string) {
  try {
    if (!socket) {
      socket = io(BACKEND_URL, { autoConnect: false, path: "/ws/socket.io" });
    }
    
    if (!socket.connected) {
      socket.connect();
      socket.emit('join_session', { session_id: sessionId });
    }

    // @ts-ignore
    chrome.tabCapture.capture({ audio: true, video: false }, (stream) => {
      if (!stream) {
        console.error('[SignBridge] Failed to capture tab audio');
        return;
      }
      
      console.log('[SignBridge] Tab audio captured for fallback STT');
      audioStream = stream;

      // Ensure audio plays back to user while recording
      const audioCtx = new AudioContext();
      const source = audioCtx.createMediaStreamSource(stream);
      source.connect(audioCtx.destination);

      mediaRecorder = new MediaRecorder(stream);
      mediaRecorder.ondataavailable = async (e) => {
        if (e.data.size > 0) {
          const buffer = await e.data.arrayBuffer();
          // Convert ArrayBuffer to Base64 to send via WebSocket
          let binary = '';
          const bytes = new Uint8Array(buffer);
          const len = bytes.byteLength;
          for (let i = 0; i < len; i++) {
            binary += String.fromCharCode(bytes[i]);
          }
          const base64Audio = btoa(binary);

          socket.emit('stt_audio_chunk', {
            session_id: sessionId,
            chunk: base64Audio,
            timestamp: Date.now()
          });
        }
      };

      // Slice the audio into 3-second chunks as requested by architecture
      mediaRecorder.start(3000); 
    });
  } catch (e) {
    console.error('[SignBridge] Audio capture initialization failed', e);
  }
}

export function stopAudioCapture() {
  if (mediaRecorder) {
    mediaRecorder.stop();
  }
  if (audioStream) {
    audioStream.getTracks().forEach(track => track.stop());
  }
  if (socket) {
    socket.disconnect();
  }
  console.log('[SignBridge] Audio capture stopped');
}
