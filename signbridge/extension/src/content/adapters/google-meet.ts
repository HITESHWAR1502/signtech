export function attachGoogleMeetObserver() {
  console.log('[SignBridge] Attaching Google Meet adapter');
  
  // Google Meet's typical caption container class (this may change)
  const CAPTION_CONTAINER_SELECTOR = '.a4cQT';
  
  let observer: MutationObserver | null = null;

  const startObserving = () => {
    const container = document.querySelector(CAPTION_CONTAINER_SELECTOR);
    if (!container) {
      setTimeout(startObserving, 2000);
      return;
    }

    console.log('[SignBridge] Google Meet caption container found.');

    observer = new MutationObserver((mutations) => {
      for (const mutation of mutations) {
        if (mutation.type === 'childList') {
          mutation.addedNodes.forEach((node) => {
            if (node.nodeType === Node.ELEMENT_NODE) {
              const textContent = (node as Element).textContent;
              if (textContent?.trim()) {
                // Dispatch event to OverlayApp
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
