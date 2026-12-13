// Injected on the chat site: selection chip, toast, Alt+Shift+S save.
(function () {
  const chip = document.createElement('button');
  chip.id = 'nota-bene-chip';
  chip.type = 'button';
  chip.innerHTML = '<span class="dot"></span>Save to Board';
  document.documentElement.appendChild(chip);

  const toast = document.createElement('div');
  toast.id = 'nota-bene-toast';
  document.documentElement.appendChild(toast);

  let lastText = '';

  function hideChip() {
    chip.classList.remove('show');
  }

  function showChipNearSelection() {
    const sel = window.getSelection();
    const text = sel && String(sel).trim();
    if (!text || text.length < 2) {
      hideChip();
      return;
    }
    lastText = text;
    try {
      const range = sel.getRangeAt(0);
      const rect = range.getBoundingClientRect();
      if (!rect || (!rect.width && !rect.height)) {
        hideChip();
        return;
      }
      chip.style.left = (rect.left + rect.width / 2 + window.scrollX) + 'px';
      chip.style.top = (rect.top + window.scrollY) + 'px';
      chip.classList.add('show');
    } catch (e) {
      hideChip();
    }
  }

  function showToast(message) {
    toast.textContent = message;
    toast.classList.add('show');
    clearTimeout(showToast._t);
    showToast._t = setTimeout(() => toast.classList.remove('show'), 2400);
  }

  async function saveSelection(text) {
    const body = (text || lastText || '').trim();
    if (!body) return;
    const res = await chrome.runtime.sendMessage({
      type: 'nota-bene-enqueue',
      note: {
        text: body,
        llm: 'chat',
        query: '',
        url: location.href,
        savedAt: Date.now()
      }
    });
    if (res && res.ok) {
      showToast('Saved. Open Nota Bene to fetch.');
      hideChip();
    } else {
      showToast('Could not save — try again');
    }
  }

  chip.addEventListener('mousedown', (e) => e.preventDefault());
  chip.addEventListener('click', (e) => {
    e.preventDefault();
    e.stopPropagation();
    saveSelection(lastText);
  });

  document.addEventListener('mouseup', () => setTimeout(showChipNearSelection, 10));
  document.addEventListener('keyup', (e) => {
    if (e.key === 'Escape') hideChip();
    else setTimeout(showChipNearSelection, 10);
  });
  document.addEventListener('scroll', hideChip, true);
  document.addEventListener('mousedown', (e) => {
    if (e.target !== chip) hideChip();
  });

  document.addEventListener('keydown', (e) => {
    if (e.altKey && e.shiftKey && (e.key === 'S' || e.key === 's')) {
      const text = String(window.getSelection() || '').trim();
      if (!text) return;
      e.preventDefault();
      saveSelection(text);
    }
  });

  chrome.runtime.onMessage.addListener((msg) => {
    if (msg && msg.type === 'nota-bene-toast') showToast(msg.message || 'Saved');
  });
})();
