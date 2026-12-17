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

So **Save to Board** appears while you select text on the learning chat site.

### 1. Download and unzip

1. On the board, click **Get Chrome shortcut**.
2. Unzip the file. Open folders until you see `manifest.json` (that folder is the one Chrome needs — not the zip itself).

### 2. Load it in Chrome

1. Open Chrome’s menu (**⋮**).
2. Open **Extensions** → **Manage extensions**  
   (some Chrome builds: **⋮** → **Tools** → **Extensions**).
3. On the Extensions page, turn on **Developer mode** (toggle at the **top right of that page** — it is not a menu item under Tools).
4. Click **Load unpacked**.
5. Choose the folder that contains `manifest.json`.

Nota Bene should appear in your extensions list. If you do not see its icon in the toolbar, open the puzzle-piece **Extensions** button and pin **Nota Bene**.

### 3. Connect the board

1. Open [https://alikova.github.io/nota-bene/](https://alikova.github.io/nota-bene/) in a tab.
2. Click the **Nota Bene** extension icon.
3. Press **Connect this page** and allow access if Chrome asks.
4. Open **https://app.astra-ai.co** (the learning app, not the marketing site). Select text in a lesson/chat.
5. Use the **Save to Board** chip, right‑click → **Save to Nota Bene**, **Alt+Shift+S**, or the extension popup → **Save selection from this tab**.
6. Return to the Nota Bene tab (reload if needed) — queued notes land in the active or name-matched subject.

One-click install from the Chrome Web Store can come later; until then this Load unpacked flow is required.

---

## What is in this repo

| Path | Role |
| --- | --- |
| `index.html` | Root redirect to the board |
| `standalone.html` | Public board: subjects, Lego canvas, mind map, extension download |
| `core/mindmap.js` | Right-side transparent mind map for a subject |
| `core/config.js` | Public board URL |
| `core/model.js` | Note/brick shapes and IndexedDB key names |
| `core/storage.js` | IndexedDB get/set |
| `core/library.js` | Subjects (books) and page save/load |
| `core/board.js` | Optional Lego canvas (not used by the public page) |
| `extension/manifest.json` | Chrome extension definition |
| `extension/background.js` | Queue + context menu |
| `extension/content-site.js` / `.css` | Save to Board chip on the chat site |
| `extension/content-board.js` | Sends queued notes into the board page |
| `extension/popup.html` / `popup.js` | Connect this page + open board |
| `extension/icons/` | Toolbar icons |
| `nota-bene-extension.zip` | Packaged extension for **Get Chrome shortcut** |
| `.github/workflows/pages.yml` | Optional Pages deploy via Actions |
| `.nojekyll` | Tell Pages not to run Jekyll |

No keys, SSH files, or credentials belong in this repo.

