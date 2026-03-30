export function attachZoomWebObserver() {
  console.log('[SignBridge] Attaching Zoom Web adapter');
  
  // Zoom Web's typical caption container class
  const CAPTION_CONTAINER_SELECTOR = '.closed-caption-container';
  
  let observer: MutationObserver | null = null;

  const startObserving = () => {
    const container = document.querySelector(CAPTION_CONTAINER_SELECTOR);
    if (!container) {
      setTimeout(startObserving, 2000);
      return;
    }

    console.log('[SignBridge] Zoom Web caption container found.');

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
