/**
 * Script Learn Board — one browser. Notes come from Astra AI.
 *
 * IndexedDB `script-learn-board-db` / store `kv`:
 *   settings:palette
 *   settings:prefs     last topic (not a login)
 *   library:index      books (e.g. one exam / subject)
 *   page:{pageId}      bricks on the board
 *
 * Source is always this browser + Astra (or typed by hand).
 */

export const SCHEMA_VERSION = 1;

export const DEFAULT_PALETTE = [
  { name: 'yellow', bg: '#FCE9A8', border: '#D8B94A' },
  { name: 'mint', bg: '#B9E6CE', border: '#4F9C77' },
  { name: 'sky', bg: '#BFDCF7', border: '#4A85C2' },
  { name: 'lilac', bg: '#E1C6F5', border: '#9A5CC7' },
  { name: 'coral', bg: '#F7C3B4', border: '#D46A48' },
  { name: 'gray', bg: '#DDE1E6', border: '#89909A' }
];

export const GROUP_COLORS = ['#6D74FF', '#F5C542', '#4F9C77', '#9A5CC7', '#5B8DEF', '#A3A3AC'];

export const FONTS = {
  sans: "'Figtree',system-ui,sans-serif",
  serif: "'Source Serif 4',Georgia,serif",
  mono: "'JetBrains Mono',monospace",
  marker: "'Caveat',cursive"
};

export const KEYS = {
  palette: 'settings:palette',
  prefs: 'settings:prefs',
  index: 'library:index',
  page: (pageId) => 'page:' + pageId
};

export const LLM_SOURCES = [
  { id: 'astra', label: 'Astra AI' },
  { id: '', label: 'I typed it' }
];

export function emptyPrefs() {
  return { lastLlm: 'astra', lastQuery: '' };
}

export function guessBrickType(text) {
  const t = (text || '').trim();
  if (!t) return 'note';
  const lines = t.split('\n');
  const codey = /^(import |from |def |class |function |const |let |var |SELECT |WITH |#include )/m.test(t)
    || (lines.length >= 3 && lines.filter((l) => /^\s{2,}|^\t/.test(l)).length >= 2);
  return codey ? 'script' : 'note';
}

export function guessLanguage(text) {
  const t = text || '';
  if (/^\s*(import |from |def |class )/m.test(t) && !/function /.test(t)) return 'python';
  if (/^\s*SELECT /im.test(t)) return 'sql';
  if (/^\s*(const |let |var |function |import )/m.test(t)) return 'js';
  return '';
}

export function uid(prefix) {
  return prefix + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 7);
}

export function emptyPage() {
  return { version: SCHEMA_VERSION, cells: {}, groups: {}, connections: [] };
}

export function emptyIndex() {
  return { version: SCHEMA_VERSION, books: [], activeBookId: null };
}

export function makeBook(title) {
  const pageId = uid('page');
  return {
    id: uid('book'),
    title: title || 'Untitled book',
    pageId,
    createdAt: Date.now(),
    updatedAt: Date.now()
  };
}

export function makeSource({ llm, query, kind } = {}) {
  return {
    kind: kind || 'manual',
    llm: llm || '',
    query: query || '',
    capturedAt: Date.now()
  };
}

export function makeBrick(type, opts = {}, palette = DEFAULT_PALETTE) {
  const id = opts.id || uid('cell');
  const pal = palette[0] || DEFAULT_PALETTE[0];
  const base = {
    id,
    type,
    x: opts.x ?? 80,
    y: opts.y ?? 80,
    w: opts.w || (type === 'script' ? 280 : type === 'resource' ? 230 : 190),
    h: opts.h || (type === 'script' ? 160 : type === 'resource' ? 190 : 120),
    color: opts.color || pal.name,
    font: opts.font || (type === 'script' ? 'mono' : 'sans'),
    border: opts.border || 'solid',
    groupId: opts.groupId || '',
    text: opts.text || '',
    source: opts.source || makeSource({ kind: 'manual' })
  };
  if (type === 'script') {
    return Object.assign(base, { language: opts.language || '' });
  }
  if (type === 'resource') {
    return Object.assign(base, {
      title: opts.title || 'New resource',
      link: opts.link || '',
      imageUrl: opts.imageUrl || ''
    });
  }
  return base;
}
