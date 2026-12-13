const MENU_ID = 'astra-board-save';

chrome.runtime.onInstalled.addListener(() => {
  chrome.contextMenus.removeAll(() => {
    chrome.contextMenus.create({
      id: MENU_ID,
      title: 'Save to Script Board',
      contexts: ['selection'],
      documentUrlPatterns: [
        'https://astra-ai.co/*',
        'https://*.astra-ai.co/*'
      ]
    });
  });
});

chrome.contextMenus.onClicked.addListener(async (info, tab) => {
  if (info.menuItemId !== MENU_ID) return;
  const text = (info.selectionText || '').trim();
  if (!text) return;
  await enqueueNote({
    text,
    llm: 'astra',
    query: '',
    url: info.pageUrl || (tab && tab.url) || '',
    savedAt: Date.now()
  });
  if (tab && tab.id != null) {
    chrome.tabs.sendMessage(tab.id, { type: 'astra-board-toast', message: 'Saved — open Learn Board to fetch' }).catch(() => {});
  }
});

chrome.runtime.onMessage.addListener((msg, _sender, sendResponse) => {
  if (msg && msg.type === 'astra-board-enqueue') {
    enqueueNote(msg.note).then(() => sendResponse({ ok: true })).catch((e) => sendResponse({ ok: false, error: String(e) }));
    return true;
  }
  if (msg && msg.type === 'astra-board-take-pending') {
    takePending().then((notes) => sendResponse({ ok: true, notes })).catch((e) => sendResponse({ ok: false, error: String(e) }));
    return true;
  }
  if (msg && msg.type === 'astra-board-count') {
    chrome.storage.local.get({ pendingNotes: [] }, (data) => {
      sendResponse({ ok: true, count: (data.pendingNotes || []).length });
    });
    return true;
  }
});

async function enqueueNote(note) {
  const data = await chrome.storage.local.get({ pendingNotes: [] });
  const pendingNotes = data.pendingNotes || [];
  pendingNotes.push({
    id: 'ext_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 6),
    text: note.text,
    llm: note.llm || 'astra',
    query: note.query || '',
    subjectHint: note.subjectHint || '',
    url: note.url || '',
    savedAt: note.savedAt || Date.now()
  });
  await chrome.storage.local.set({ pendingNotes });
}

let takeChain = Promise.resolve();

function takePending() {
  const run = takeChain.then(async () => {
    const data = await chrome.storage.local.get({ pendingNotes: [] });
    const notes = data.pendingNotes || [];
    await chrome.storage.local.set({ pendingNotes: [] });
    return notes;
  });
  takeChain = run.then(() => {}, () => {});
  return run;
}
