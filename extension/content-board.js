// Injected on the Nota Bene board page: flush queued notes into the page.
(function () {
  if (window.__notaBeneBridge) return;
  window.__notaBeneBridge = true;

  function injectPending(notes) {
    window.postMessage({ source: 'nota-bene-extension', type: 'pending-notes', notes }, '*');
  }

  function flush() {
    chrome.runtime.sendMessage({ type: 'nota-bene-take-pending' }, (res) => {
      if (chrome.runtime.lastError) return;
      if (!res || !res.ok || !res.notes || !res.notes.length) return;
      injectPending(res.notes);
    });
  }

  window.addEventListener('message', (e) => {
    if (e.source !== window) return;
    const data = e.data;
    if (!data || data.source !== 'nota-bene-page') return;
    if (data.type === 'ready' || data.type === 'request-pending') flush();
  });

  setTimeout(flush, 600);
})();
