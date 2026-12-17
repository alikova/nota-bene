/**
 * Transparent mind map for a subject page (black glass nodes, editable links).
 * Persists as page.mindmap = { nodes: [], edges: [] }.
 */

import { uid } from './model.js';

function shortLabel(text, n = 42) {
  const t = String(text || '').replace(/\s+/g, ' ').trim();
  if (!t) return 'Idea';
  return t.length > n ? t.slice(0, n - 1) + '…' : t;
}

export function emptyMindmap() {
  return { nodes: [], edges: [] };
}

export function mindmapFromCells(cells) {
  const list = Object.values(cells || {});
  const nodes = list.map((c, i) => {
    const col = i % 3;
    const row = Math.floor(i / 3);
    return {
      id: 'mm_' + c.id,
      brickId: c.id,
      label: shortLabel(c.text || c.title || c.type),
      x: 24 + col * 110,
      y: 28 + row * 72
    };
  });
  return { nodes, edges: [] };
}

export class MindMap {
  constructor(hostEl, opts = {}) {
    this.host = hostEl;
    this.onChange = opts.onChange || (() => {});
    this.data = emptyMindmap();
    this.selected = null;
    this.linkFrom = null;
    this._drag = null;
    this._build();
  }

  _build() {
    this.host.innerHTML = '';
    this.host.classList.add('mm-root');
    this.host.innerHTML = `
      <div class="mm-head">
        <strong>Mind map</strong>
        <span class="mm-sub">drag · edit · link</span>
      </div>
      <div class="mm-tools">
        <button type="button" data-a="add">+ Idea</button>
        <button type="button" data-a="link">Link</button>
        <button type="button" data-a="sync">From bricks</button>
        <button type="button" data-a="del">Delete</button>
      </div>
      <div class="mm-stage" data-el="stage">
        <svg class="mm-edges" data-el="edges"></svg>
        <div class="mm-nodes" data-el="nodes"></div>
      </div>
    `;
    this.$ = (sel) => this.host.querySelector(sel);
    this.host.querySelector('[data-a="add"]').addEventListener('click', () => this.addNode());
    this.host.querySelector('[data-a="link"]').addEventListener('click', () => this.toggleLinkMode());
    this.host.querySelector('[data-a="sync"]').addEventListener('click', () => this._emitSync());
    this.host.querySelector('[data-a="del"]').addEventListener('click', () => this.deleteSelected());
    this._onSync = opts.onSyncBricks || null;
  }

  _emitSync() {
    if (this._onSync) this._onSync();
  }

  setData(data, cells) {
    if (data && Array.isArray(data.nodes)) {
      this.data = {
        nodes: data.nodes.slice(),
        edges: Array.isArray(data.edges) ? data.edges.slice() : []
      };
    } else if (cells && Object.keys(cells).length) {
      this.data = mindmapFromCells(cells);
    } else {
      this.data = emptyMindmap();
    }
    this.selected = null;
    this.linkFrom = null;
    this.render();
  }

  getData() {
    return JSON.parse(JSON.stringify(this.data));
  }

  addNode(label) {
    const n = {
      id: uid('mm'),
      brickId: '',
      label: label || 'New idea',
      x: 40 + Math.random() * 160,
      y: 40 + Math.random() * 220
    };
    this.data.nodes.push(n);
    this.selected = n.id;
    this.render();
    this.onChange(this.getData());
  }

  toggleLinkMode() {
    this.linkFrom = this.linkFrom ? null : (this.selected || 'pending');
    if (this.linkFrom === 'pending') this.linkFrom = this.selected;
    this.render();
  }

  deleteSelected() {
    if (!this.selected) return;
    const id = this.selected;
    this.data.nodes = this.data.nodes.filter((n) => n.id !== id);
    this.data.edges = this.data.edges.filter((e) => e.from !== id && e.to !== id);
    this.selected = null;
    this.linkFrom = null;
    this.render();
    this.onChange(this.getData());
  }

  render() {
    const nodesEl = this.$('[data-el="nodes"]');
    this._drawEdges();
    nodesEl.innerHTML = '';
    this.data.nodes.forEach((n) => {
      const el = document.createElement('button');
      el.type = 'button';
      el.className = 'mm-node' + (this.selected === n.id ? ' on' : '') + (this.linkFrom === n.id ? ' link' : '');
      el.style.left = n.x + 'px';
      el.style.top = n.y + 'px';
      el.title = 'Drag to move · click to select · double-click to edit';
      el.innerHTML = `<span>${escapeHtml(n.label)}</span>`;
      el.addEventListener('mousedown', (ev) => this._startDrag(ev, n, el));
      el.addEventListener('click', (ev) => {
        ev.stopPropagation();
        if (this.linkFrom && this.linkFrom !== n.id) {
          const exists = this.data.edges.some((e) =>
            (e.from === this.linkFrom && e.to === n.id) || (e.from === n.id && e.to === this.linkFrom)
          );
          if (!exists) this.data.edges.push({ id: uid('mme'), from: this.linkFrom, to: n.id });
          this.linkFrom = null;
          this.selected = n.id;
          this.render();
          this.onChange(this.getData());
          return;
        }
        this.selected = n.id;
        this.render();
      });
      el.addEventListener('dblclick', (ev) => {
        ev.preventDefault();
        ev.stopPropagation();
        const next = prompt('Idea label', n.label);
        if (next == null) return;
        n.label = next.trim() || n.label;
        this.render();
        this.onChange(this.getData());
      });
      nodesEl.appendChild(el);
    });

    const linkBtn = this.host.querySelector('[data-a="link"]');
    if (linkBtn) linkBtn.classList.toggle('on', !!this.linkFrom);
  }

  _drawEdges() {
    const stage = this.$('[data-el="stage"]');
    const edgesEl = this.$('[data-el="edges"]');
    if (!stage || !edgesEl) return;
    const w = stage.clientWidth || 300;
    const h = Math.max(stage.clientHeight || 400, 360);
    edgesEl.setAttribute('viewBox', `0 0 ${w} ${h}`);
    edgesEl.setAttribute('width', w);
    edgesEl.setAttribute('height', h);
    const byId = Object.fromEntries(this.data.nodes.map((n) => [n.id, n]));
    edgesEl.innerHTML = this.data.edges.map((e) => {
      const a = byId[e.from];
      const b = byId[e.to];
      if (!a || !b) return '';
      const x1 = a.x + 48, y1 = a.y + 18, x2 = b.x + 48, y2 = b.y + 18;
      return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="rgba(109,116,255,.45)" stroke-width="1.5"/>`;
    }).join('');
  }

  _startDrag(ev, n, el) {
    if (ev.button !== 0) return;
    ev.preventDefault();
    this.selected = n.id;
    const startX = ev.clientX;
    const startY = ev.clientY;
    const ox = n.x;
    const oy = n.y;
    let moved = false;
    const onMove = (e) => {
      moved = true;
      n.x = Math.max(4, ox + (e.clientX - startX));
      n.y = Math.max(4, oy + (e.clientY - startY));
      el.style.left = n.x + 'px';
      el.style.top = n.y + 'px';
      this._drawEdges();
    };
    const onUp = () => {
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mouseup', onUp);
      if (moved) {
        this.render();
        this.onChange(this.getData());
      }
    };
    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', onUp);
  }
}

function escapeHtml(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}
