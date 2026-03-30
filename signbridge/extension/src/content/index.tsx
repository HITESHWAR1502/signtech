import React from 'react';
import { createRoot } from 'react-dom/client';
import { OverlayApp } from './overlay/OverlayApp';
import './overlay.css';

// We import the specific adapters
import { attachGoogleMeetObserver } from './adapters/google-meet';
import { attachZoomWebObserver } from './adapters/zoom-web';
import { attachTeamsWebObserver } from './adapters/teams-web';

function detectPlatform() {
  const url = window.location.href;
  if (url.includes('meet.google.com')) return 'google-meet';
  if (url.includes('zoom.us')) return 'zoom';
  if (url.includes('teams.microsoft')) return 'teams';
  return 'unknown';
}

function injectOverlay() {
  const platform = detectPlatform();
  console.log(`[SignBridge] Detected platform: ${platform}`);

  const host = document.createElement('div');
  host.id = 'signbridge-root';
  host.style.cssText = `
    position: fixed; 
    top: 0; left: 0;
    width: 100vw; height: 100vh;
    pointer-events: none; 
    z-index: 999999;
  `;
  document.body.appendChild(host);

  // Use shadow DOM to prevent meeting CSS bleeding
  const shadowRoot = host.attachShadow({ mode: 'open' });
  
  // Inject Tailwind CSS into shadow root
  const styleLink = document.createElement('link');
  styleLink.rel = 'stylesheet';
  styleLink.href = chrome.runtime.getURL('content.css');
  shadowRoot.appendChild(styleLink);

  const reactRoot = document.createElement('div');
  reactRoot.className = 'w-full h-full pointer-events-none';
  shadowRoot.appendChild(reactRoot);

  const root = createRoot(reactRoot);
  root.render(<OverlayApp />);

  // Attach adapters based on platform
  if (platform === 'google-meet') {
    attachGoogleMeetObserver();
  } else if (platform === 'zoom') {
    attachZoomWebObserver();
  } else if (platform === 'teams') {
    attachTeamsWebObserver();
  }
}

// Initial delay to ensure DOM is ready on complex apps like Meet
setTimeout(injectOverlay, 3000);
