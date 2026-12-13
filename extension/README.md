# Script Learn Board — browser extension

Shows a **Save to Board** shortcut while you use **Astra AI** in Chrome / Edge / Brave.

## Install (developer mode)

1. Open `chrome://extensions` (or `edge://extensions`)
2. Turn on **Developer mode**
3. **Load unpacked** → choose this `extension/` folder
4. Open the Learn Board page, click this extension’s icon, and press **Connect this page**

## How it works

On **astra-ai.co**:

1. Select text in a lesson / tutor reply  
2. Click the floating **Save to Board** chip  
   — or right‑click → **Save to Script Board**  
   — or press **Alt+Shift+S**
3. Open the Learn Board page you connected  
   Queued notes are fetched into the active (or matched) subject automatically

Source is always tagged **astra**. The extension does not log into Astra; it only sees the page you already opened.

## Files

| File | Role |
| --- | --- |
| `content-astra.js` | Chip + shortcut on Astra |
| `content-board.js` | Flushes queue into the local board |
| `background.js` | Context menu + `chrome.storage` queue |
