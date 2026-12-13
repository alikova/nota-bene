// Popup logic: connect the open board tab and remember its URL.
const DEFAULT_BOARD = 'https://alikova.github.io/nota-bene/';
const BRIDGE_ID = 'nota-bene-bridge';

const statusEl = document.getElementById('status');
const whereEl = document.getElementById('where');
const connectBtn = document.getElementById('connect');
const openLink = document.getElementById('open');

function setStatus(text) {
  statusEl.textContent = text || '';
}

openLink.href = DEFAULT_BOARD;

chrome.runtime.sendMessage({ type: 'nota-bene-count' }, (res) => {
  const el = document.getElementById('count');
  if (!el) return;
  el.textContent = (res && res.ok) ? String(res.count) : '0';
});

chrome.storage.local.get({ boardUrl: '' }, (data) => {
  if (data.boardUrl) {
    openLink.href = data.boardUrl;
    whereEl.textContent = 'Connected board is ready. Saved text lands there.';
  }
});

function boardMatch(pageUrl) {
  const u = new URL(pageUrl);
  const dir = u.pathname.endsWith('/') ? u.pathname : u.pathname.replace(/[^/]*$/, '');
  return `${u.origin}${dir}*`;
}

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
    setStatus('This is the chat site. Connect the Nota Bene page, not the chat.');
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
  whereEl.textContent = 'Connected. Queued notes are sent into this page.';
  setStatus('Connected.');
});
