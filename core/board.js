/**
 * Optional Lego-style canvas board (paste bricks, groups, palette).
 * The public demo page uses standalone.html instead of mounting this.
 */
import { Library } from './library.js';
import {
  DEFAULT_PALETTE, GROUP_COLORS, FONTS, LLM_SOURCES, emptyPage, makeBrick, makeSource, uid,
  guessBrickType, guessLanguage
} from './model.js';

const STYLES = `
@import url('https://fonts.googleapis.com/css2?family=Figtree:wght@400;500;600;700&family=JetBrains+Mono:wght@400;600&display=swap');
.sb-app{position:relative;display:flex;flex-direction:column;width:100%;height:100%;min-height:480px;background:#0A0A0A;font-family:'Figtree',system-ui,sans-serif;color:#FAFAFA;border-radius:20px;overflow:hidden;border:1px solid #1F1F24;}
.sb-app:focus{outline:none;}
.sb-app *{box-sizing:border-box;}
.sb-topbar{display:flex;align-items:center;gap:8px;flex-wrap:wrap;padding:10px 14px;background:#111114;border-bottom:1px solid #1F1F24;position:relative;z-index:50;}
.sb-brand{font-family:'Figtree',system-ui,sans-serif;font-size:16px;color:#FAFAFA;font-weight:700;margin-right:6px;user-select:none;letter-spacing:-0.02em;}
.sb-brand span{color:#F5C542;}
.sb-div{width:1px;height:22px;background:#2A2A32;margin:0 2px;}
.sb-btn{display:flex;align-items:center;gap:5px;background:#1A1A20;color:#FAFAFA;border:1px solid #2A2A32;padding:7px 12px;border-radius:999px;font-size:12px;font-weight:600;cursor:pointer;font-family:inherit;}
.sb-btn:hover{background:#24242C;}
.sb-btn.active{background:#6D74FF;color:#fff;border-color:#6D74FF;}
.sb-btn.primary{background:#6D74FF;color:#fff;border-color:#6D74FF;}
.sb-btn.primary:hover{background:#7B82FF;}
.sb-swatches{display:flex;gap:4px;align-items:center;}
.sb-swatch{width:18px;height:18px;border-radius:999px;cursor:pointer;border:2px solid #2A2A32;}
.sb-lbtn{width:28px;height:28px;border-radius:999px;background:#1A1A20;border:1px solid #2A2A32;cursor:pointer;color:#FAFAFA;}
.sb-lbtn.active{background:#6D74FF;border-color:#6D74FF;}
select.sb-btn{padding:6px 10px;}
.sb-status{margin-left:auto;font-size:11px;color:#A3A3AC;display:flex;align-items:center;gap:8px;}
.sb-dot{width:6px;height:6px;border-radius:50%;background:#4ADE80;}
.sb-help{width:22px;height:22px;border-radius:50%;background:#1A1A20;color:#FAFAFA;border:1px solid #2A2A32;cursor:pointer;font-size:11px;}
.sb-helppanel{position:absolute;top:56px;right:12px;width:300px;background:#16161C;border:1px solid #2A2A32;border-radius:16px;padding:14px 16px;font-size:12px;color:#A3A3AC;z-index:70;display:none;line-height:1.55;}
.sb-helppanel.show{display:block;}
.sb-helppanel h4{margin:8px 0 4px;font-size:12px;color:#FAFAFA;}
.sb-helppanel h4:first-child{margin-top:0;}
.sb-boardwrap{position:relative;flex:1;min-height:0;overflow:auto;background:radial-gradient(circle,#2A2A32 1px, transparent 1px) 0 0/22px 22px,#0A0A0A;}
.sb-board{position:relative;width:2800px;height:1900px;}
.sb-zoomlayer{position:absolute;top:0;left:0;transform-origin:0 0;}
.sb-connlabel{position:absolute;background:#16161C;border:1px solid #2A2A32;border-radius:999px;padding:2px 8px;font-size:11px;color:#A3A3AC;cursor:text;min-width:10px;outline:none;white-space:nowrap;transform:translate(-50%,-50%);}
.sb-connlabel.picked{outline:2px solid #6D74FF;}
.sb-groupbox{position:absolute;border-radius:18px;border:1.5px dashed;pointer-events:none;}
.sb-grouptab{position:absolute;top:-12px;left:12px;padding:2px 9px;border-radius:999px;font-size:11px;font-weight:600;color:#fff;pointer-events:auto;cursor:text;outline:none;}
.sb-cell{position:absolute;border-radius:16px;padding:12px 10px 8px;overflow:hidden;border-width:1.5px;border-color:transparent;}
.sb-cell.selected{outline:2px solid #6D74FF;outline-offset:2px;}
.sb-cell .sb-studs{position:absolute;top:-6px;left:14px;display:flex;gap:10px;cursor:grab;padding-bottom:8px;}
.sb-cell .sb-studs span{width:10px;height:10px;border-radius:50%;display:block;}
.sb-cell-body{width:100%;height:100%;border:none;background:transparent;outline:none;font-size:13px;line-height:1.4;color:#141418;overflow:auto;cursor:text;}
.sb-cell-body[data-empty="true"]:before{content:attr(data-ph);opacity:0.45;}
.sb-cell.dragging{z-index:200;}
.sb-cell.resource,.sb-cell.script{background:#F4F4F5;}
.sb-res-head{display:flex;align-items:center;gap:5px;margin-bottom:5px;}
.sb-res-title{flex:1;border:none;background:transparent;font-weight:600;font-size:13px;outline:none;font-family:inherit;color:#141418;}
.sb-lang{width:92px;border:1px solid #E4E4E7;background:#FAFAFA;border-radius:999px;font-size:11px;padding:2px 8px;font-family:'JetBrains Mono',monospace;outline:none;}
.sb-code{width:100%;min-height:70px;border:none;background:transparent;outline:none;font-size:12px;line-height:1.45;font-family:'JetBrains Mono',monospace;color:#141418;white-space:pre-wrap;}
.sb-code[data-empty="true"]:before{content:attr(data-ph);opacity:0.45;font-family:'Figtree',system-ui,sans-serif;}
.sb-src{font-size:10px;color:#71717A;margin-top:4px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}
.sb-res-editbtn{width:18px;height:18px;border-radius:999px;border:1px solid #E4E4E7;background:#FAFAFA;cursor:pointer;font-size:10px;flex-shrink:0;}
.sb-res-link{display:inline-flex;font-size:10.5px;color:#6D74FF;text-decoration:none;margin-bottom:4px;word-break:break-all;}
.sb-res-img{width:100%;max-height:80px;object-fit:cover;border-radius:10px;margin-bottom:5px;display:block;}
.sb-res-summary{width:100%;border:none;background:transparent;font-size:11.5px;color:#52525B;outline:none;line-height:1.35;font-family:inherit;}
.sb-resize{position:absolute;right:2px;bottom:2px;width:12px;height:12px;cursor:nwse-resize;opacity:0.35;}
.sb-marquee{position:absolute;border:1.5px dashed #6D74FF;background:rgba(109,116,255,0.08);pointer-events:none;}
.sb-modal-overlay{position:absolute;inset:0;background:rgba(0,0,0,0.55);display:none;align-items:center;justify-content:center;z-index:220;}
.sb-modal-overlay.show{display:flex;}
.sb-modal{background:#16161C;border:1px solid #2A2A32;border-radius:20px;padding:20px 22px;width:340px;max-height:80%;overflow:auto;color:#FAFAFA;}
.sb-modal h3{margin:0 0 12px;font-size:16px;font-weight:700;letter-spacing:-0.02em;}
.sb-modal label{display:block;font-size:11px;color:#A3A3AC;margin:9px 0 4px;font-weight:600;}
.sb-modal input,.sb-modal select,.sb-modal textarea{width:100%;padding:8px 10px;border:1px solid #2A2A32;border-radius:12px;font-size:12px;font-family:inherit;outline:none;background:#111114;color:#FAFAFA;}
.sb-modal textarea{min-height:110px;resize:vertical;font-family:'JetBrains Mono',monospace;font-size:11.5px;line-height:1.4;}
.sb-sourcestrip{display:flex;align-items:center;gap:6px;flex-wrap:wrap;}
.sb-sourcestrip span{font-size:11px;color:#A3A3AC;font-weight:600;}
.sb-sourcestrip select,.sb-sourcestrip input{background:#1A1A20;color:#FAFAFA;border:1px solid #2A2A32;padding:6px 10px;border-radius:999px;font-size:12px;font-family:inherit;}
.sb-sourcestrip input{min-width:160px;width:200px;}
.sb-hint{font-size:11px;color:#A3A3AC;margin:0 0 8px;line-height:1.4;}
.sb-modal-actions{display:flex;justify-content:flex-end;gap:8px;margin-top:14px;}
.sb-modal-actions button{padding:8px 14px;border-radius:999px;border:1px solid #2A2A32;background:#1A1A20;color:#FAFAFA;cursor:pointer;font-size:12px;font-family:inherit;font-weight:600;}
.sb-modal-actions .primary{background:#6D74FF;color:#fff;border-color:#6D74FF;}
.sb-pal-row{display:grid;grid-template-columns:1fr 52px 52px 28px;gap:6px;align-items:center;margin-bottom:6px;}
.sb-pal-row input[type=color]{padding:0;height:28px;border:none;background:transparent;cursor:pointer;}
.sb-pal-row button{background:#1A1A20;color:#FAFAFA;border:1px solid #2A2A32;border-radius:999px;cursor:pointer;}
`;

const TEMPLATE = `
<div class="sb-topbar">
  <div class="sb-brand">Nota <span>Bene</span></div>
  <button class="sb-btn primary" data-a="paste">Paste</button>
  <button class="sb-btn" data-a="addNote">+ Note</button>
  <button class="sb-btn" data-a="addScript">+ Script</button>
  <button class="sb-btn" data-a="addResource">+ Resource</button>
  <div class="sb-div"></div>
  <div class="sb-sourcestrip">
    <span>From</span>
    <select data-el="srcLlm" title="You tag this. Clipboard has no idea which chat you copied from."></select>
    <input type="text" data-el="srcQuery" placeholder="search / topic" title="The question you asked in that chat">
  </div>
  <div class="sb-div"></div>
  <div class="sb-swatches" data-el="swatches"></div>
  <button class="sb-btn" data-a="editPalette" title="Personal palette">Palette</button>
  <select class="sb-btn" data-el="fontSel">
    <option value="sans">Sans</option><option value="serif">Serif</option>
    <option value="mono">Mono</option><option value="marker">Marker</option>
  </select>
  <button class="sb-lbtn" data-b="solid" title="Solid">—</button>
  <button class="sb-lbtn" data-b="dashed" title="Dashed">╌</button>
  <button class="sb-lbtn" data-b="none" title="None">·</button>
  <div class="sb-div"></div>
  <button class="sb-btn" data-a="group">Group</button>
  <button class="sb-btn" data-a="ungroup">Ungroup</button>
  <button class="sb-btn" data-a="merge">Merge</button>
  <button class="sb-btn" data-a="dup">Duplicate</button>
  <button class="sb-btn" data-a="connect">🔗 Connect</button>
  <button class="sb-btn" data-a="delete">Delete</button>
  <div class="sb-div"></div>
  <button class="sb-lbtn" data-a="zoomOut">−</button>
  <button class="sb-btn" data-a="zoomReset" style="min-width:40px;">100%</button>
  <button class="sb-lbtn" data-a="zoomIn">+</button>
  <div class="sb-status"><span class="sb-dot" data-el="saveDot"></span><span data-el="saveText">Saved</span>
  <button class="sb-help" data-a="help">?</button></div>
</div>
<div class="sb-helppanel" data-el="helpPanel">
  <h4>What this is</h4>
  <div>A book of Lego bricks: notes, scripts, and resources captured from LLM chats. Color is your personal palette. Saved in this browser (IndexedDB).</div>
  <h4>Selecting &amp; styling</h4>
  <div>Click a brick to select, shift-click for more, or drag empty space to lasso. Toolbar applies color/font/outline.</div>
  <h4>Combining</h4>
  <div>Group draws a shared outline. Merge folds notes into one. Duplicate clones. Connect draws a labeled link.</div>
  <h4>Paste from chat</h4>
  <div>Copy from chat, then Paste here (or ⌘V / Ctrl+V). The clipboard is only text — From defaults to Chat; you add the topic.</div>
</div>
<div class="sb-boardwrap" data-el="boardwrap">
  <div class="sb-board" data-el="board">
    <div class="sb-zoomlayer" data-el="zoomlayer">
      <svg data-el="connlayer" width="2800" height="1900" style="position:absolute;top:0;left:0;overflow:visible;"></svg>
      <div data-el="grouplayer" style="position:absolute;top:0;left:0;"></div>
      <div data-el="cellslayer" style="position:absolute;top:0;left:0;"></div>
      <div data-el="labellayer"></div>
      <div class="sb-marquee" data-el="marquee" style="display:none;"></div>
    </div>
  </div>
</div>
<div class="sb-modal-overlay" data-el="resModal">
  <div class="sb-modal">
    <h3>Resource details</h3>
    <label>Title</label><input type="text" data-el="resTitleInput">
    <label>Link (optional)</label><input type="text" data-el="resLinkInput" placeholder="https://...">
    <label>Image URL (optional)</label><input type="text" data-el="resImgInput" placeholder="https://...">
    <div class="sb-modal-actions">
      <button data-a="resCancel">Cancel</button>
      <button class="primary" data-a="resSave">Save</button>
    </div>
  </div>
</div>
<div class="sb-modal-overlay" data-el="pasteModal">
  <div class="sb-modal" style="width:420px;">
    <h3>Paste as a brick</h3>
    <p class="sb-hint" data-el="pasteHint">Paste here, tag From and the topic, then Add brick.</p>
    <label>Text</label>
    <textarea data-el="pasteText"></textarea>
    <label>Brick type</label>
    <select data-el="pasteType"><option value="note">Note</option><option value="script">Script</option></select>
    <label>Language (scripts)</label>
    <input type="text" data-el="pasteLang" placeholder="python, sql, js…">
    <label>From</label>
    <select data-el="pasteLlm"></select>
    <label>Search / topic</label>
    <input type="text" data-el="pasteQuery" placeholder="e.g. parse csv without pandas">
    <div class="sb-modal-actions">
      <button data-a="pasteCancel">Cancel</button>
      <button class="primary" data-a="pasteSave">Add brick</button>
    </div>
  </div>
</div>
<div class="sb-modal-overlay" data-el="palModal">
  <div class="sb-modal">
    <h3>Personal palette</h3>
    <p class="sb-hint">These colors are shared across every book in this browser.</p>
    <div data-el="palRows"></div>
    <div class="sb-modal-actions" style="justify-content:space-between;">
      <button data-a="palAdd">+ Color</button>
      <span>
        <button data-a="palCancel">Cancel</button>
        <button class="primary" data-a="palSave">Save palette</button>
      </span>
    </div>
  </div>
</div>
`;

export class NoteBoard {
  constructor(hostEl, opts = {}) {
    this.host = hostEl;
    this.library = opts.library || new Library();
    this.pageId = opts.pageId || opts.boardId || 'default';
    this.palette = (opts.palette && opts.palette.length) ? opts.palette : DEFAULT_PALETTE.slice();
    this.state = emptyPage();
    this.selected = new Set();
    this.selectedConn = null;
    this.zoom = 1;
    this.connectMode = false;
    this.connectFrom = null;
    this.saveTimer = null;
    this._skipEnsure = !!opts.skipEnsure;

    this.prefs = { lastLlm: '', lastQuery: '' };

    this._onWindowPaste = this._onWindowPaste.bind(this);
    this._build();
    this._fillLlmSelects();
    this._bind();
    this._ready = this._init();
  }

  _pal(name) {
    return this.palette.find((p) => p.name === name) || this.palette[0] || DEFAULT_PALETTE[0];
  }

  _fillLlmSelects() {
    ['srcLlm', 'pasteLlm'].forEach((el) => {
      const sel = this.$el(el);
      if (!sel) return;
      sel.innerHTML = LLM_SOURCES.map((s) => '<option value="' + s.id + '">' + s.label + '</option>').join('');
    });
  }

  _applyPrefsToStrip() {
    this.$el('srcLlm').value = this.prefs.lastLlm || '';
    this.$el('srcQuery').value = this.prefs.lastQuery || '';
  }

  _readStrip() {
    return {
      llm: this.$el('srcLlm').value || '',
      query: (this.$el('srcQuery').value || '').trim()
    };
  }

  async _persistStrip() {
    const { llm, query } = this._readStrip();
    this.prefs = { lastLlm: llm, lastQuery: query };
    await this.library.savePrefs(this.prefs);
  }

  _isEditing() {
    const root = this.app.getRootNode();
    const active = root.activeElement;
    if (!active || active === this.app) return false;
    return active.isContentEditable || active.tagName === 'INPUT' || active.tagName === 'TEXTAREA';
  }

  _pasteModalOpen() {
    return this.$el('pasteModal').classList.contains('show');
  }

  _fillPasteFields(text) {
    const body = (text || '').trim();
    const type = guessBrickType(body);
    this.$el('pasteText').value = body;
    this.$el('pasteType').value = type;
    this.$el('pasteLang').value = type === 'script' ? guessLanguage(body) : '';
    this.$el('pasteHint').textContent = body
      ? 'Tag From and the topic, then Add brick.'
      : 'Clipboard was empty or blocked. Click this box and press ⌘V / Ctrl+V.';
  }

  async _openPasteModal(text) {
    this.$el('pasteLlm').value = this.$el('srcLlm').value;
    this.$el('pasteQuery').value = this.$el('srcQuery').value;
    this.$el('pasteModal').classList.add('show');
    let body = text;
    if (body == null) {
      try { body = await navigator.clipboard.readText(); } catch (e) { body = ''; }
    }
    this._fillPasteFields(body);
    const box = this.$el('pasteText');
    box.focus();
    box.select();
  }

  _onWindowPaste(e) {
    const target = e.target;
    if (this._pasteModalOpen()) {
      if (target === this.$el('pasteText')) return;
      e.preventDefault();
      const text = e.clipboardData ? e.clipboardData.getData('text/plain') : '';
      this._fillPasteFields(text);
      this.$el('pasteText').focus();
      return;
    }
    if (this._isEditing()) return;
    const text = e.clipboardData ? e.clipboardData.getData('text/plain') : '';
    if (!text) return;
    e.preventDefault();
    this._openPasteModal(text);
  }

  _confirmPaste() {
    const text = this.$el('pasteText').value;
    if (!text.trim()) {
      this.$el('pasteHint').textContent = 'Nothing to add yet — paste into the box first (⌘V / Ctrl+V).';
      this.$el('pasteText').focus();
      return;
    }
    const type = this.$el('pasteType').value === 'script' ? 'script' : 'note';
    const llm = this.$el('pasteLlm').value || '';
    const query = this.$el('pasteQuery').value.trim();
    this.$el('srcLlm').value = llm;
    this.$el('srcQuery').value = query;
    this._persistStrip();
    this.capture({
      kind: type,
      text,
      language: this.$el('pasteLang').value.trim(),
      llm,
      query
    });
    this.$el('pasteModal').classList.remove('show');
  }

  _build() {
    const style = document.createElement('style');
    style.textContent = STYLES;
    this.host.appendChild(style);
    this.app = document.createElement('div');
    this.app.className = 'sb-app';
    this.app.innerHTML = TEMPLATE;
    this.host.appendChild(this.app);
    this.$el = (name) => this.app.querySelector('[data-el="' + name + '"]');
    this.$a = (name) => this.app.querySelectorAll('[data-a="' + name + '"]')[0];
  }

  async _init() {
    if (!this._skipEnsure) await this.library.ensureReady();
    this.palette = await this.library.loadPalette();
    this.prefs = await this.library.loadPrefs();
    this._applyPrefsToStrip();
    const saved = await this.library.loadPage(this.pageId);
    if (saved && saved.cells) this.state = saved;
    else this.state = emptyPage();
    this._buildSwatches();
    this._applyZoom();
    this._renderAll();
  }

  // ---------------- persistence ----------------
  _setSaveStatus(text, color) {
    this.$el('saveText').textContent = text;
    this.$el('saveDot').style.background = color || '#8FD19E';
  }
  _scheduleSave() {
    this._setSaveStatus('Saving…', '#E3B94C');
    if (this.saveTimer) clearTimeout(this.saveTimer);
    this.saveTimer = setTimeout(() => this._doSave(), 500);
    this._emit('state-changed', { state: this.getState(), pageId: this.pageId });
  }
  async _doSave() {
    const ok = await this.library.savePage(this.pageId, this.state);
    this._setSaveStatus(ok ? 'Saved' : 'Save failed', ok ? '#8FD19E' : '#D46A48');
  }
  _emit(name, detail) {
    this.host.dispatchEvent(new CustomEvent(name, { detail, bubbles: true, composed: true }));
  }

  async setPage(pageId) {
    if (this.saveTimer) { clearTimeout(this.saveTimer); await this._doSave(); }
    this.pageId = pageId;
    this.selected.clear();
    this.selectedConn = null;
    const saved = await this.library.loadPage(pageId);
    this.state = (saved && saved.cells) ? saved : emptyPage();
    this._renderAll();
  }

  async setPalette(palette) {
    this.palette = palette;
    await this.library.savePalette(palette);
    this._buildSwatches();
    this._renderAll();
    this._emit('palette-changed', { palette });
  }

  // ---------------- public API ----------------
  addCell(opts = {}) {
    const type = opts.type || 'note';
    const idx = Object.keys(this.state.cells).length;
    const pal = this.palette[idx % this.palette.length] || this.palette[0];
    const brick = makeBrick(type, Object.assign({
      x: opts.x ?? (80 + (idx % 6) * 36),
      y: opts.y ?? (80 + (idx % 6) * 28),
      color: opts.color || pal.name
    }, opts), this.palette);
    this.state.cells[brick.id] = brick;
    this._renderAll(); this._scheduleSave();
    this._emit('cell-added', { id: brick.id, cell: brick });
    return brick.id;
  }

  /** Drop a chat / search result onto the open page. */
  capture(opts = {}) {
    const kind = opts.kind === 'script' ? 'script' : opts.kind === 'resource' ? 'resource' : 'note';
    const id = this.addCell({
      type: kind,
      text: opts.text || '',
      language: opts.language || '',
      title: opts.title,
      link: opts.link,
      imageUrl: opts.imageUrl,
      color: opts.color,
      source: makeSource({
        kind: (opts.llm || opts.query) ? 'chat' : 'manual',
        llm: opts.llm || '',
        query: opts.query || ''
      })
    });
    this._emit('captured', { id, kind, query: opts.query || '' });
    return id;
  }

  removeCell(id) {
    if (!this.state.cells[id]) return false;
    delete this.state.cells[id];
    this.state.connections = this.state.connections.filter((c) => c.from !== id && c.to !== id);
    this.selected.delete(id);
    this._cleanupGroups();
    this._renderAll(); this._scheduleSave();
    this._emit('cell-removed', { id });
    return true;
  }
  getState() { return JSON.parse(JSON.stringify(this.state)); }
  exportJSON() { return JSON.stringify({ pageId: this.pageId, state: this.state, palette: this.palette }); }
  importJSON(json) {
    const parsed = typeof json === 'string' ? JSON.parse(json) : json;
    const state = parsed.state || parsed;
    if (!state || !state.cells) throw new Error('notescript: invalid state shape');
    this.state = state;
    this.selected.clear(); this.selectedConn = null;
    this._renderAll(); this._scheduleSave();
    this._emit('state-imported', {});
  }
  destroy() {
    if (this.saveTimer) clearTimeout(this.saveTimer);
    window.removeEventListener('paste', this._onWindowPaste, true);
    this.host.innerHTML = '';
  }

  // ---------------- rendering ----------------
  _renderAll() { this._renderGroups(); this._renderCells(); this._renderConnections(); }
  _cellCenter(c) { return { x: c.x + c.w / 2, y: c.y + c.h / 2 }; }

  _buildSwatches() {
    const wrap = this.$el('swatches'); wrap.innerHTML = '';
    this.palette.forEach((p) => {
      const sw = document.createElement('div');
      sw.className = 'sb-swatch'; sw.style.background = p.bg; sw.title = p.name;
      sw.addEventListener('click', () => {
        this.selected.forEach((id) => { if (this.state.cells[id]) this.state.cells[id].color = p.name; });
        if (this.selected.size) { this._renderAll(); this._scheduleSave(); }
      });
      wrap.appendChild(sw);
    });
  }

  _renderGroups() {
    const layer = this.$el('grouplayer'); layer.innerHTML = '';
    const byGroup = {};
    Object.values(this.state.cells).forEach((c) => {
      if (c.groupId && this.state.groups[c.groupId]) (byGroup[c.groupId] = byGroup[c.groupId] || []).push(c);
    });
    Object.keys(byGroup).forEach((gid) => {
      const members = byGroup[gid];
      if (members.length < 2) return;
      const g = this.state.groups[gid];
      let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
      members.forEach((c) => {
        minX = Math.min(minX, c.x - 14); minY = Math.min(minY, c.y - 14);
        maxX = Math.max(maxX, c.x + c.w + 14); maxY = Math.max(maxY, c.y + c.h + 14);
      });
      const box = document.createElement('div');
      box.className = 'sb-groupbox';
      box.style.left = minX + 'px'; box.style.top = minY + 'px';
      box.style.width = (maxX - minX) + 'px'; box.style.height = (maxY - minY) + 'px';
      box.style.borderColor = g.color; box.style.background = g.color + '14';
      const tab = document.createElement('div');
      tab.className = 'sb-grouptab'; tab.contentEditable = 'true'; tab.style.background = g.color;
      tab.textContent = g.label || 'Group';
      tab.addEventListener('blur', () => { g.label = tab.textContent.trim() || 'Group'; this._scheduleSave(); });
      tab.addEventListener('mousedown', (e) => e.stopPropagation());
      box.appendChild(tab); layer.appendChild(box);
    });
  }

  _makeStuds(color) {
    const s = document.createElement('div'); s.className = 'sb-studs';
    for (let i = 0; i < 2; i++) { const d = document.createElement('span'); d.style.background = color; s.appendChild(d); }
    return s;
  }

  _sourceLine(c) {
    if (!c.source || c.source.kind !== 'chat') return null;
    const el = document.createElement('div');
    el.className = 'sb-src';
    const llm = c.source.llm ? c.source.llm + ' · ' : '';
    el.textContent = llm + (c.source.query || 'captured from chat');
    el.title = el.textContent;
    return el;
  }

  _renderCells() {
    const layer = this.$el('cellslayer'); layer.innerHTML = '';
    Object.values(this.state.cells).forEach((c) => {
      const pal = this._pal(c.color);
      const el = document.createElement('div');
      el.className = 'sb-cell ' + c.type + (this.selected.has(c.id) ? ' selected' : '');
      el.dataset.id = c.id;
      el.style.left = c.x + 'px'; el.style.top = c.y + 'px'; el.style.width = c.w + 'px'; el.style.height = c.h + 'px';
      el.style.background = c.type === 'note' ? pal.bg : '#FFFFFF';
      el.style.borderColor = c.border === 'none' ? 'transparent' : pal.border;
      el.style.borderStyle = c.border || 'solid';
      el.style.fontFamily = FONTS[c.font] || FONTS.sans;
      if (c.type !== 'note') {
        el.style.borderLeftWidth = '5px';
        el.style.borderLeftColor = pal.border;
        el.style.borderLeftStyle = 'solid';
      }
      el.appendChild(this._makeStuds(pal.border));

      if (c.type === 'note') {
        const body = document.createElement('div');
        body.className = 'sb-cell-body'; body.contentEditable = 'true'; body.dataset.ph = 'Type a note…';
        body.textContent = c.text || ''; body.dataset.empty = (!c.text) ? 'true' : 'false';
        body.addEventListener('input', () => {
          c.text = body.textContent; body.dataset.empty = (!c.text) ? 'true' : 'false';
          this._scheduleSave(); this._emit('cell-updated', { id: c.id, cell: c });
        });
        body.addEventListener('mousedown', (e) => { e.stopPropagation(); this._selectOnly(c.id); });
        el.appendChild(body);
        const src = this._sourceLine(c); if (src) el.appendChild(src);
      } else if (c.type === 'script') {
        const head = document.createElement('div'); head.className = 'sb-res-head';
        const lang = document.createElement('input'); lang.className = 'sb-lang'; lang.value = c.language || '';
        lang.placeholder = 'language';
        lang.addEventListener('input', () => { c.language = lang.value; this._scheduleSave(); });
        lang.addEventListener('mousedown', (e) => { e.stopPropagation(); this._selectOnly(c.id); });
        head.appendChild(lang); el.appendChild(head);
        const code = document.createElement('div');
        code.className = 'sb-code'; code.contentEditable = 'true'; code.dataset.ph = 'Paste a script…';
        code.textContent = c.text || ''; code.dataset.empty = (!c.text) ? 'true' : 'false';
        code.addEventListener('input', () => {
          c.text = code.innerText; code.dataset.empty = (!c.text) ? 'true' : 'false';
          this._scheduleSave(); this._emit('cell-updated', { id: c.id, cell: c });
        });
        code.addEventListener('mousedown', (e) => { e.stopPropagation(); this._selectOnly(c.id); });
        el.appendChild(code);
        const src = this._sourceLine(c); if (src) el.appendChild(src);
      } else {
        const head = document.createElement('div'); head.className = 'sb-res-head';
        const t = document.createElement('input'); t.className = 'sb-res-title'; t.value = c.title || ''; t.placeholder = 'Title';
        t.addEventListener('input', () => { c.title = t.value; this._scheduleSave(); });
        t.addEventListener('mousedown', (e) => { e.stopPropagation(); this._selectOnly(c.id); });
        const editBtn = document.createElement('button'); editBtn.className = 'sb-res-editbtn'; editBtn.textContent = '✎';
        editBtn.addEventListener('mousedown', (e) => e.stopPropagation());
        editBtn.addEventListener('click', () => this._openResourceModal(c.id));
        head.appendChild(t); head.appendChild(editBtn); el.appendChild(head);
        if (c.link) {
          const a = document.createElement('a'); a.className = 'sb-res-link'; a.href = c.link; a.target = '_blank'; a.rel = 'noopener';
          a.textContent = '🔗 ' + c.link.replace(/^https?:\/\//, '').slice(0, 32);
          a.addEventListener('mousedown', (e) => e.stopPropagation());
          el.appendChild(a);
        }
        if (c.imageUrl) { const img = document.createElement('img'); img.className = 'sb-res-img'; img.src = c.imageUrl; el.appendChild(img); }
        const sum = document.createElement('div'); sum.className = 'sb-res-summary'; sum.contentEditable = 'true'; sum.dataset.ph = 'Summary…';
        sum.textContent = c.text || ''; sum.dataset.empty = (!c.text) ? 'true' : 'false';
        sum.addEventListener('input', () => { c.text = sum.textContent; sum.dataset.empty = (!c.text) ? 'true' : 'false'; this._scheduleSave(); });
        sum.addEventListener('mousedown', (e) => { e.stopPropagation(); this._selectOnly(c.id); });
        el.appendChild(sum);
        const src = this._sourceLine(c); if (src) el.appendChild(src);
      }

      const rh = document.createElement('div'); rh.className = 'sb-resize';
      rh.addEventListener('mousedown', (e) => this._startResize(e, c));
      el.appendChild(rh);
      el.addEventListener('mousedown', (e) => this._onCellMouseDown(e, c));
      el.addEventListener('click', (e) => this._onCellClick(e, c));
      layer.appendChild(el);
    });
  }

  _renderConnections() {
    const svg = this.$el('connlayer');
    svg.innerHTML = '<defs><marker id="sb-arrow" markerWidth="9" markerHeight="9" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8 z" fill="#8891A0"/></marker></defs>';
    const labelLayer = this.$el('labellayer'); labelLayer.innerHTML = '';
    this.state.connections.forEach((conn) => {
      const a = this.state.cells[conn.from], b = this.state.cells[conn.to];
      if (!a || !b) return;
      const p1 = this._cellCenter(a), p2 = this._cellCenter(b);
      const line = document.createElementNS('http://www.w3.org/2000/svg', 'line');
      line.setAttribute('x1', p1.x); line.setAttribute('y1', p1.y); line.setAttribute('x2', p2.x); line.setAttribute('y2', p2.y);
      line.setAttribute('stroke', this.selectedConn === conn.id ? '#6D74FF' : '#3F3F46');
      line.setAttribute('stroke-width', this.selectedConn === conn.id ? '2.4' : '1.6');
      line.setAttribute('marker-end', 'url(#sb-arrow)');
      line.style.cursor = 'pointer';
      line.addEventListener('click', (e) => { e.stopPropagation(); this.selectedConn = conn.id; this.selected.clear(); this._renderAll(); });
      svg.appendChild(line);
      const mid = { x: (p1.x + p2.x) / 2, y: (p1.y + p2.y) / 2 };
      const lbl = document.createElement('div');
      lbl.className = 'sb-connlabel' + (this.selectedConn === conn.id ? ' picked' : '');
      lbl.style.left = mid.x + 'px'; lbl.style.top = mid.y + 'px'; lbl.contentEditable = 'true';
      lbl.textContent = conn.label || '';
      lbl.addEventListener('mousedown', (e) => e.stopPropagation());
      lbl.addEventListener('click', (e) => { e.stopPropagation(); this.selectedConn = conn.id; this.selected.clear(); this._renderAll(); });
      lbl.addEventListener('blur', () => { conn.label = lbl.textContent.trim(); this._scheduleSave(); });
      labelLayer.appendChild(lbl);
    });
  }

  // ---------------- selection & interaction ----------------
  _selectOnly(id) { this.selected.clear(); this.selected.add(id); this.selectedConn = null; this._renderAll(); this._focusApp(); }
  _toggleSelect(id) { this.selected.has(id) ? this.selected.delete(id) : this.selected.add(id); this.selectedConn = null; this._renderAll(); this._focusApp(); }
  _focusApp() {
    if (document.activeElement && document.activeElement.tagName === 'INPUT') return;
    this.app.focus({ preventScroll: true });
  }

  _onCellClick(e, c) {
    if (!this.connectMode) return;
    e.stopPropagation();
    if (!this.connectFrom) { this.connectFrom = c.id; this._renderAll(); this._highlightPending(); }
    else if (this.connectFrom !== c.id) {
      this.state.connections.push({ id: uid('conn'), from: this.connectFrom, to: c.id, label: '' });
      this.connectFrom = null; this._scheduleSave(); this._renderAll();
      this._emit('connection-added', {});
    }
  }
  _highlightPending() {
    if (!this.connectFrom) return;
    const el = this.$el('cellslayer').querySelector('[data-id="' + this.connectFrom + '"]');
    if (el) el.style.outline = '3px dashed #E3B94C';
  }
  _onCellMouseDown(e, c) {
    if (this.connectMode) return;
    const tag = e.target.tagName;
    const isStud = e.target.closest('.sb-studs');
    const isEditable = e.target.isContentEditable || tag === 'INPUT' || e.target.closest('.sb-res-editbtn') || e.target.closest('.sb-res-link');
    if (!isStud && isEditable) return;
    if (e.shiftKey) this._toggleSelect(c.id); else if (!this.selected.has(c.id)) this._selectOnly(c.id);
    e.stopPropagation();
    this._startDrag(e, c);
  }
  _startDrag(e, primary) {
    const startX = e.clientX, startY = e.clientY;
    const starts = {};
    this.selected.forEach((id) => { const cc = this.state.cells[id]; if (cc) starts[id] = { x: cc.x, y: cc.y }; });
    if (!starts[primary.id]) starts[primary.id] = { x: primary.x, y: primary.y };
    let moved = false;
    const onMove = (ev) => {
      const dx = (ev.clientX - startX) / this.zoom, dy = (ev.clientY - startY) / this.zoom;
      if (Math.abs(dx) > 2 || Math.abs(dy) > 2) moved = true;
      Object.keys(starts).forEach((id) => {
        const cc = this.state.cells[id];
        if (cc) { cc.x = Math.max(0, starts[id].x + dx); cc.y = Math.max(0, starts[id].y + dy); }
      });
      this._renderCells(); this._renderGroups(); this._renderConnections();
      Object.keys(starts).forEach((id) => {
        const el = this.$el('cellslayer').querySelector('[data-id="' + id + '"]');
        if (el) el.classList.add('dragging');
      });
    };
    const onUp = () => {
      document.removeEventListener('mousemove', onMove);
      document.removeEventListener('mouseup', onUp);
      if (moved) this._scheduleSave();
    };
    document.addEventListener('mousemove', onMove); document.addEventListener('mouseup', onUp);
  }
  _startResize(e, c) {
    e.stopPropagation(); e.preventDefault();
    const startX = e.clientX, startY = e.clientY, startW = c.w, startH = c.h;
    const onMove = (ev) => {
      c.w = Math.max(140, startW + (ev.clientX - startX) / this.zoom);
      c.h = Math.max(90, startH + (ev.clientY - startY) / this.zoom);
      this._renderCells(); this._renderGroups(); this._renderConnections();
    };
    const onUp = () => {
      document.removeEventListener('mousemove', onMove);
      document.removeEventListener('mouseup', onUp);
      this._scheduleSave();
    };
    document.addEventListener('mousemove', onMove); document.addEventListener('mouseup', onUp);
  }

  _cleanupGroups() {
    const counts = {};
    Object.values(this.state.cells).forEach((c) => { if (c.groupId) counts[c.groupId] = (counts[c.groupId] || 0) + 1; });
    Object.keys(this.state.groups).forEach((gid) => {
      if (!counts[gid] || counts[gid] < 2) {
        delete this.state.groups[gid];
        Object.values(this.state.cells).forEach((c) => { if (c.groupId === gid) c.groupId = ''; });
      }
    });
  }

  _deleteSelection() {
    if (this.selectedConn) {
      this.state.connections = this.state.connections.filter((cn) => cn.id !== this.selectedConn);
      this.selectedConn = null; this._scheduleSave(); this._renderAll(); return;
    }
    if (!this.selected.size) return;
    this.selected.forEach((id) => {
      delete this.state.cells[id];
      this.state.connections = this.state.connections.filter((cn) => cn.from !== id && cn.to !== id);
    });
    this.selected.clear(); this._cleanupGroups(); this._scheduleSave(); this._renderAll();
  }

  _openResourceModal(id) {
    this._resEditingId = id;
    const c = this.state.cells[id];
    this.$el('resTitleInput').value = c.title || '';
    this.$el('resLinkInput').value = c.link || '';
    this.$el('resImgInput').value = c.imageUrl || '';
    this.$el('resModal').classList.add('show');
  }

  _openPaletteModal() {
    this._draftPalette = this.palette.map((p) => Object.assign({}, p));
    this._renderPalRows();
    this.$el('palModal').classList.add('show');
  }

  _renderPalRows() {
    const wrap = this.$el('palRows'); wrap.innerHTML = '';
    this._draftPalette.forEach((p, i) => {
      const row = document.createElement('div');
      row.className = 'sb-pal-row';
      row.innerHTML = '<input type="text" data-f="name"><input type="color" data-f="bg"><input type="color" data-f="border"><button type="button" data-i="' + i + '">×</button>';
      row.querySelector('[data-f="name"]').value = p.name;
      row.querySelector('[data-f="bg"]').value = p.bg;
      row.querySelector('[data-f="border"]').value = p.border;
      row.querySelector('[data-f="name"]').addEventListener('input', (e) => { p.name = e.target.value || p.name; });
      row.querySelector('[data-f="bg"]').addEventListener('input', (e) => { p.bg = e.target.value; });
      row.querySelector('[data-f="border"]').addEventListener('input', (e) => { p.border = e.target.value; });
      row.querySelector('button').addEventListener('click', () => {
        if (this._draftPalette.length < 2) return;
        this._draftPalette.splice(i, 1);
        this._renderPalRows();
      });
      wrap.appendChild(row);
    });
  }

  _applyZoom() { this.$el('zoomlayer').style.transform = 'scale(' + this.zoom + ')'; this.$a('zoomReset').textContent = Math.round(this.zoom * 100) + '%'; }

  _bind() {
    this.app.addEventListener('click', (e) => {
      const a = e.target.closest('[data-a]');
      if (!a) return;
      const act = a.dataset.a;
      if (act === 'paste') this._openPasteModal();
      if (act === 'pasteCancel') this.$el('pasteModal').classList.remove('show');
      if (act === 'pasteSave') this._confirmPaste();
      if (act === 'addNote') this.addCell({ type: 'note' });
      if (act === 'addScript') this.addCell({ type: 'script' });
      if (act === 'addResource') this.addCell({ type: 'resource' });
      if (act === 'editPalette') this._openPaletteModal();
      if (act === 'palAdd') {
        this._draftPalette.push({ name: 'color' + (this._draftPalette.length + 1), bg: '#E8E4D9', border: '#8A8476' });
        this._renderPalRows();
      }
      if (act === 'palCancel') this.$el('palModal').classList.remove('show');
      if (act === 'palSave') {
        this.setPalette(this._draftPalette);
        this.$el('palModal').classList.remove('show');
      }
      if (act === 'group') {
        if (this.selected.size < 2) return;
        const gid = uid('grp');
        const color = GROUP_COLORS[Object.keys(this.state.groups).length % GROUP_COLORS.length];
        this.state.groups[gid] = { id: gid, color, label: 'Group' };
        this.selected.forEach((id) => { if (this.state.cells[id]) this.state.cells[id].groupId = gid; });
        this._renderAll(); this._scheduleSave();
      }
      if (act === 'ungroup') {
        this.selected.forEach((id) => { if (this.state.cells[id]) this.state.cells[id].groupId = ''; });
        this._cleanupGroups(); this._renderAll(); this._scheduleSave();
      }
      if (act === 'merge') {
        const ids = Array.from(this.selected).filter((id) => this.state.cells[id] && this.state.cells[id].type === 'note');
        if (ids.length < 2) return;
        ids.sort((x, y) => this.state.cells[x].x - this.state.cells[y].x);
        const first = this.state.cells[ids[0]];
        first.text = ids.map((id) => this.state.cells[id].text || '').filter(Boolean).join('\n\n');
        for (let i = 1; i < ids.length; i++) {
          delete this.state.cells[ids[i]];
          this.state.connections = this.state.connections.filter((cn) => cn.from !== ids[i] && cn.to !== ids[i]);
        }
        this._cleanupGroups(); this._selectOnly(first.id); this._scheduleSave();
      }
      if (act === 'dup') {
        if (!this.selected.size) return;
        const newIds = new Set();
        this.selected.forEach((id) => {
          const c = this.state.cells[id]; if (!c) return;
          const clone = Object.assign({}, c, { id: uid('cell'), x: c.x + 24, y: c.y + 24 });
          this.state.cells[clone.id] = clone; newIds.add(clone.id);
        });
        this.selected = newIds; this._renderAll(); this._scheduleSave();
      }
      if (act === 'connect') {
        this.connectMode = !this.connectMode; this.connectFrom = null;
        this.$a('connect').classList.toggle('active', this.connectMode); this._renderAll();
      }
      if (act === 'delete') this._deleteSelection();
      if (act === 'zoomIn') { this.zoom = Math.min(2, this.zoom + 0.1); this._applyZoom(); }
      if (act === 'zoomOut') { this.zoom = Math.max(0.4, this.zoom - 0.1); this._applyZoom(); }
      if (act === 'zoomReset') { this.zoom = 1; this._applyZoom(); }
      if (act === 'help') this.$el('helpPanel').classList.toggle('show');
      if (act === 'resCancel') this.$el('resModal').classList.remove('show');
      if (act === 'resSave') {
        const c = this.state.cells[this._resEditingId];
        if (c) {
          c.title = this.$el('resTitleInput').value.trim() || 'Untitled resource';
          c.link = this.$el('resLinkInput').value.trim();
          c.imageUrl = this.$el('resImgInput').value.trim();
          this._scheduleSave();
        }
        this.$el('resModal').classList.remove('show'); this._renderAll();
      }
    });

    this.$el('fontSel').addEventListener('change', (e) => {
      this.selected.forEach((id) => { if (this.state.cells[id]) this.state.cells[id].font = e.target.value; });
      if (this.selected.size) { this._renderAll(); this._scheduleSave(); }
    });
    this.app.querySelectorAll('[data-b]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.selected.forEach((id) => { if (this.state.cells[id]) this.state.cells[id].border = btn.dataset.b; });
        if (this.selected.size) { this._renderAll(); this._scheduleSave(); }
      });
    });

    const board = this.$el('board');
    board.addEventListener('mousedown', (e) => {
      if (e.target.closest('.sb-cell') || e.target.closest('.sb-grouptab') || e.target.closest('.sb-connlabel')) return;
      if (this.connectMode) { this.connectFrom = null; this._renderAll(); return; }
      const rect = board.getBoundingClientRect();
      const startX = (e.clientX - rect.left) / this.zoom, startY = (e.clientY - rect.top) / this.zoom;
      const marquee = this.$el('marquee');
      marquee.style.display = 'block';
      if (!e.shiftKey) { this.selected.clear(); this.selectedConn = null; }
      let box = null;
      const onMove = (ev) => {
        const curX = (ev.clientX - rect.left) / this.zoom, curY = (ev.clientY - rect.top) / this.zoom;
        const x = Math.min(startX, curX), y = Math.min(startY, curY), w = Math.abs(curX - startX), h = Math.abs(curY - startY);
        marquee.style.left = x + 'px'; marquee.style.top = y + 'px'; marquee.style.width = w + 'px'; marquee.style.height = h + 'px';
        box = { x, y, w, h };
      };
      const onUp = () => {
        document.removeEventListener('mousemove', onMove); document.removeEventListener('mouseup', onUp);
        marquee.style.display = 'none';
        if (box && (box.w > 4 || box.h > 4)) {
          Object.values(this.state.cells).forEach((c) => {
            if (c.x < box.x + box.w && c.x + c.w > box.x && c.y < box.y + box.h && c.y + c.h > box.y) this.selected.add(c.id);
          });
          this._renderAll();
          this._focusApp();
        }
      };
      document.addEventListener('mousemove', onMove); document.addEventListener('mouseup', onUp);
    });

    this.app.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        this.$el('pasteModal').classList.remove('show');
        this.$el('palModal').classList.remove('show');
        this.$el('resModal').classList.remove('show');
      }
      const editing = this._isEditing();
      if (editing) return;
      if (e.key === 'Delete' || e.key === 'Backspace') { e.preventDefault(); this._deleteSelection(); }
      if (e.key === 'Escape') {
        this.selected.clear(); this.selectedConn = null; this.connectMode = false; this.connectFrom = null;
        this.$a('connect').classList.remove('active'); this._renderAll();
      }
    });
    window.addEventListener('paste', this._onWindowPaste, true);
    this.$el('srcLlm').addEventListener('change', () => this._persistStrip());
    this.$el('srcQuery').addEventListener('change', () => this._persistStrip());
    this.app.tabIndex = 0;
  }
}

export { NoteBoard as StudyBoard };
