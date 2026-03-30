// Service Worker entry point for SignBridge MV3

import { startAudioCapture, stopAudioCapture } from './audio-capture';
import { loadONNXModel, edgeInference } from './onnx-runner';

chrome.runtime.onInstalled.addListener(() => {
  console.log('[SignBridge] Extension installed');
  // Pre-load the ONNX model into WASM memory on install/startup
  loadONNXModel('isl');
});

async function setupOffscreenDocument() {
  const offscreenUrl = 'src/background/offscreen.html'; // relative to extension root
  // @ts-ignore: chrome.runtime.getContexts might not exist in old @types/chrome
  const existingContexts = await chrome.runtime.getContexts({
    // @ts-ignore
    contextTypes: [chrome.runtime.ContextType.OFFSCREEN_DOCUMENT],
    documentUrls: [offscreenUrl]
  });

  if (existingContexts.length > 0) return;

  // @ts-ignore
  await chrome.offscreen.createDocument({
    url: offscreenUrl,
    // @ts-ignore
    reasons: [chrome.offscreen.Reason.USER_MEDIA],
    justification: 'Capture webcam data for local sign language recognition (MediaPipe)'
  });
}

// Listen for consent signal to start offscreen web worker and other triggers
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.type === 'CONSENT_GRANTED') {
    setupOffscreenDocument().then(() => {
      chrome.runtime.sendMessage({ type: 'START_CAPTURE', sessionId: message.sessionId });
      console.log('[SignBridge] Offscreen document started');
    });
  } else if (message.type === 'START_AUDIO_FALLBACK') {
    startAudioCapture(message.sessionId);
  } else if (message.type === 'STOP_AUDIO_FALLBACK') {
    stopAudioCapture();
  } else if (message.type === 'EDGE_INFERENCE_BATCH') {
    edgeInference(message.landmarks).then(token => {
      if (token) {
        console.log(`[SignBridge AI] Edge Detection: ${token}`);
        
        // Pass the prediction explicitly to the overlay UI
        chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
          if (tabs[0]?.id) {
            chrome.tabs.sendMessage(tabs[0].id, {
              type: 'EDGE_INFERENCE_RESULT',
              token: token
            });
          }
        });
      }
    });
  } else if (message.type === 'SWITCH_ONNX_MODEL') {
    loadONNXModel(message.lang);
  }
});

