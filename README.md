# Astra Learn Board

Feature demo for presenting to Astra AI: a **study board in one browser**.

Students learn in Astra, copy a useful answer, **Paste** it onto the board, tag
the topic. Source defaults to **Astra AI**. Data stays in this browser
(`astra-learn-board-db`). No multi-LLM, no MCP, no proxy.

## Run

```
python3 -m http.server 8010
```

Open http://localhost:8010/standalone.html

## What to show

1. Seeded physics “dot product” book already on the board  
2. **Paste** → dialog → From = Astra AI + topic → **Add brick**  
3. Sidebar lists IndexedDB keys (proof it is local)

Separate from the multi-LLM `notescript_app` prototype.
