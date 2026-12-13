// Popup: save selection from the active tab, connect the board tab.
const DEFAULT_BOARD = 'https://alikova.github.io/nota-bene/';
const BRIDGE_ID = 'nota-bene-bridge';

const statusEl = document.getElementById('status');
const connectBtn = document.getElementById('connect');
const saveBtn = document.getElementById('saveSel');
const openLink = document.getElementById('open');

function setStatus(text) {
  statusEl.textContent = text || '';
}

function refreshCount() {
  chrome.runtime.sendMessage({ type: 'nota-bene-count' }, (res) => {
    const el = document.getElementById('count');
    if (!el) return;
    el.textContent = (res && res.ok) ? String(res.count) : '0';
  });
}

openLink.href = DEFAULT_BOARD;
refreshCount();

chrome.storage.local.get({ boardUrl: '' }, (data) => {
  if (data.boardUrl) openLink.href = data.boardUrl;
});

function boardMatch(pageUrl) {
  const u = new URL(pageUrl);
  const dir = u.pathname.endsWith('/') ? u.pathname : u.pathname.replace(/[^/]*$/, '');
  return `${u.origin}${dir}*`;
}

saveBtn.addEventListener('click', async () => {
  setStatus('');
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  if (!tab || !tab.id) {
    setStatus('No active tab.');
    return;
  }
  try {
    const results = await chrome.scripting.executeScript({
      target: { tabId: tab.id, allFrames: true },
      func: () => {
        const t = String(window.getSelection && window.getSelection() || '').trim();
        return t;
      }
    });
    const text = (results || []).map((r) => r && r.result).find((t) => t && t.length >= 2) || '';
    if (!text) {
      setStatus('Select text in the page first, then click again.');
      return;
    }
    const res = await chrome.runtime.sendMessage({
      type: 'nota-bene-enqueue',
      note: {
        text,
        llm: 'chat',
        query: '',
        url: tab.url || '',
        savedAt: Date.now()
      }
    });
    if (res && res.ok) {
      refreshCount();
      setStatus('Saved. Open Nota Bene to fetch.');
    } else {
      setStatus('Could not save.');
    }
  } catch (e) {
    setStatus('Cannot read this tab. Try app.astra-ai.co and select text.');
  }
});

connectBtn.addEventListener('click', async () => {
  setStatus('');
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  if (!tab || !tab.url || !tab.id) {
    setStatus('Open the Nota Bene tab first.');
    return;
  }
  let page;
  try { page = new URL(tab.url); } catch (e) {
    setStatus('This tab cannot be a board.');
    return;
  }
  if (page.protocol !== 'http:' && page.protocol !== 'https:') {
    setStatus('Open the http(s) board page, then connect.');
    return;
  }
  if (/(\.|^)astra-ai\.co$/.test(page.hostname)) {
    setStatus('This is the chat. Open Nota Bene, then Connect board tab.');
    return;
  }

  const originPattern = `${page.origin}/*`;
  const granted = await chrome.permissions.request({ origins: [originPattern] });
  if (!granted) {
    setStatus('Permission not granted.');
    return;
  }

  const match = boardMatch(tab.url);
  try {
    await chrome.scripting.unregisterContentScripts({ ids: [BRIDGE_ID] });
  } catch (e) { /* first connect */ }
  await chrome.scripting.registerContentScripts([{
    id: BRIDGE_ID,
    matches: [match],
    js: ['content-board.js'],
    runAt: 'document_idle',
    persistAcrossSessions: true
  }]);
  await chrome.scripting.executeScript({
    target: { tabId: tab.id },
    files: ['content-board.js']
  });

  const boardUrl = tab.url.split('#')[0];
  await chrome.storage.local.set({ boardUrl });
  openLink.href = boardUrl;
  setStatus('Board connected.');
});
