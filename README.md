# Nota Bene

*-- note well, worth remembering --*

Public study board for one browser. Paste what clicked in a chat, keep notes by subject, optionally install a Chrome shortcut.

**Board:** [https://alikova.github.io/nota-bene/](https://alikova.github.io/nota-bene/)

**Repo:** [github.com/alikova/nota-bene](https://github.com/alikova/nota-bene)

Notes stay in **that browser’s** IndexedDB. Sharing the link does not share someone else’s notes.

---

## Use the board

1. Open [https://alikova.github.io/nota-bene/](https://alikova.github.io/nota-bene/).
2. Click a subject (**Fetch notes**) or **+ Subject** to add a course.
3. **Paste from chat** (or press ⌘V / Ctrl+V on the page) → tag the topic → **Add note**.
4. Toggle **Show notes (optional)** when you want the list hidden.

---

## Chrome shortcut (optional)

So **Save to Board** appears while you select text on the learning chat site:

1. On the board page, click **Get Chrome shortcut** and unzip the download.
2. Open `chrome://extensions` → turn on **Developer mode** → **Load unpacked** → choose the unzipped folder.
3. Stay on the board tab → click the extension icon → **Connect this page**.
4. On the chat site, select text → **Save to Board** (chip), right‑click, or **Alt+Shift+S**.
5. Reload the board tab — queued notes land in the active (or name-matched) subject.

One-click install from the Chrome Web Store can come later; until then this Load unpacked flow is required.

---

## What is in this repo

| Path | Role |
| --- | --- |
| `index.html` / `standalone.html` | Public board UI |
| `core/` | Library, storage (IndexedDB), model |
| `extension/` | Chrome shortcut source |
| `nota-bene-extension.zip` | Same extension, ready to download from the board |

No keys, SSH files, or credentials belong in this repo.
