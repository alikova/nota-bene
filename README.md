# Script Learn Board

Study board for one browser: dark Astra-style UI, notes saved from Astra AI.

Centered **Start** hero → **nuclear subject tree** → optional dark notes per course.

Repo: [alikova/astra_notes](https://github.com/alikova/astra_notes)

## Run

```
python3 -m http.server 8010
```

Open http://localhost:8010/standalone.html

The same page has **Download extension**. Unzip it, then in Chrome: `chrome://extensions` → Developer mode → Load unpacked. On the board page, click the extension icon and **Connect this page**. That hands saved Astra text to this board. Each browser keeps its own notes.

## What to show

1. Top-center start (Figtree, dark + gold/periwinkle)  
2. Subjects orbit a nucleus — click **Fetch notes**  
3. Toggle **Show notes (optional)**  
4. **Paste from Astra** into a subject (IndexedDB `script-learn-board-db`)  
5. Optional **Chrome extension** in `extension/` — select text on astra-ai.co → **Save to Board**

### Extension (shortcut on Astra)

```
chrome://extensions → Developer mode → Load unpacked → extension/
```

Select text on Astra → chip / right‑click / **Alt+Shift+S** → open the Learn Board tab to fetch.

Separate from multi-LLM `notescript_app`.
