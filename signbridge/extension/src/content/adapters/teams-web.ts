export function attachTeamsWebObserver() {
  console.log('[SignBridge] Attaching Microsoft Teams adapter');
  
  // Teams' typical caption container classes
  const CAPTION_CONTAINER_SELECTOR = '.ui-flex.fui-Flex'; // Simplistic selector for teams caption wrapper
  
  let observer: MutationObserver | null = null;
  let retryCount = 0;

  const startObserving = () => {
    const container = document.querySelector(CAPTION_CONTAINER_SELECTOR);
    if (!container) {
      if (retryCount < 10) {
        retryCount++;
        setTimeout(startObserving, 3000);
      } else {
        console.warn('[SignBridge] Teams DOM captions not found. Requesting audio fallback.');
        chrome.runtime.sendMessage({ type: 'START_AUDIO_FALLBACK', sessionId: 'teams_meeting' });
      }
      return;
    }

    console.log('[SignBridge] Teams caption container found.');

    observer = new MutationObserver((mutations) => {
      for (const mutation of mutations) {
        if (mutation.type === 'childList') {
          mutation.addedNodes.forEach((node) => {
            if (node.nodeType === Node.ELEMENT_NODE) {
              const textContent = (node as Element).textContent;
              if (textContent?.trim()) {
                const event = new CustomEvent('signbridge_local_caption', {
                  detail: { text: textContent.trim() }
                });
                window.dispatchEvent(event);
              }
            }
          });
        }
      }
    });

    observer.observe(container, { childList: true, subtree: true });
  };

  startObserving();
}
