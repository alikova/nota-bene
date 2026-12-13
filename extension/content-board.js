(function () {
  if (window.__astraBoardBridge) return;
  window.__astraBoardBridge = true;

  function injectPending(notes) {
    window.postMessage({ source: 'script-learn-board-extension', type: 'pending-notes', notes }, '*');
  }

  function flush() {
    chrome.runtime.sendMessage({ type: 'astra-board-take-pending' }, (res) => {
      if (chrome.runtime.lastError) return;
      if (!res || !res.ok || !res.notes || !res.notes.length) return;
      injectPending(res.notes);
    });
  }

  // Board page signals it is ready
  window.addEventListener('message', (e) => {
    if (e.source !== window) return;
    const data = e.data;
    if (!data || data.source !== 'script-learn-board-page') return;
    if (data.type === 'ready' || data.type === 'request-pending') flush();
  });

  // Also try shortly after load
  setTimeout(flush, 600);
})();
