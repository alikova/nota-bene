/**
 * Subject library: seed books, create/rename subjects, load/save pages.
 */
import { KvStore } from './storage.js';
import {
  KEYS, DEFAULT_PALETTE, emptyIndex, emptyPage, emptyPrefs, makeBook, makeBrick, makeSource, uid
} from './model.js';

const SUBJECT_SEED = [
  {
    title: 'Physics',
    accent: '#6D74FF',
    notes: [
      {
        text: 'Why is the dot product of perpendicular vectors zero?',
        query: 'dot product perpendicular'
      },
      {
        text: 'a·b = |a||b| cosθ. If θ = 90°, cosθ = 0, so a·b = 0.',
        query: 'dot product perpendicular'
      }
    ]
  },
  {
    title: 'Math',
    accent: '#F5C542',
    notes: [
      {
        text: 'Derivative of x² is 2x — rate of change, not just a formula.',
        query: 'derivative of x squared'
      }
    ]
  },
  {
    title: 'Chemistry',
    accent: '#4ADE80',
    notes: [
      {
        text: 'Ionic bonds transfer electrons; covalent bonds share them.',
        query: 'ionic vs covalent'
      }
    ]
  },
  {
    title: 'Biology',
    accent: '#A78BFA',
    notes: []
  }
];

export class Library {
  constructor(store = new KvStore()) {
    this.store = store;
  }

  async loadPalette() {
    const saved = await this.store.get(KEYS.palette);
    if (Array.isArray(saved) && saved.length) return saved;
    await this.store.set(KEYS.palette, DEFAULT_PALETTE);
    return DEFAULT_PALETTE.slice();
  }

  async savePalette(palette) {
    return this.store.set(KEYS.palette, palette);
  }

  async loadPrefs() {
    const saved = await this.store.get(KEYS.prefs);
    return saved && typeof saved === 'object' ? Object.assign(emptyPrefs(), saved) : emptyPrefs();
  }

  async savePrefs(prefs) {
    return this.store.set(KEYS.prefs, Object.assign(emptyPrefs(), prefs));
  }

  async listKeys() {
    return this.store.keys();
  }

  async loadIndex() {
    return (await this.store.get(KEYS.index)) || emptyIndex();
  }

  async saveIndex(index) {
    return this.store.set(KEYS.index, index);
  }

  async loadPage(pageId) {
    return (await this.store.get(KEYS.page(pageId))) || null;
  }

  async savePage(pageId, state) {
    return this.store.set(KEYS.page(pageId), state);
  }

  async ensureReady() {
    const palette = await this.loadPalette();
    let index = await this.loadIndex();
    if (!index.books.length) {
      index = emptyIndex();
      for (const subject of SUBJECT_SEED) {
        const book = makeBook(subject.title);
        book.accent = subject.accent;
        const page = emptyPage();
        this._seedSubject(page, palette, subject);
        await this.savePage(book.pageId, page);
        index.books.push(book);
      }
      index.activeBookId = index.books[0].id;
      await this.saveIndex(index);
    }
    if (!index.activeBookId) index.activeBookId = index.books[0].id;
    return { index, palette };
  }

  async createBook(title, accent) {
    const index = await this.loadIndex();
    const book = makeBook(title);
    book.accent = accent || GROUP_COLORS_CYCLE[index.books.length % GROUP_COLORS_CYCLE.length];
    await this.savePage(book.pageId, emptyPage());
    index.books.push(book);
    index.activeBookId = book.id;
    await this.saveIndex(index);
    return { index, book };
  }

  async renameBook(bookId, title) {
    const index = await this.loadIndex();
    const book = index.books.find((b) => b.id === bookId);
    if (!book) return index;
    book.title = title.trim() || book.title;
    book.updatedAt = Date.now();
    await this.saveIndex(index);
    return index;
  }

  async setActiveBook(bookId) {
    const index = await this.loadIndex();
    if (!index.books.some((b) => b.id === bookId)) return index;
    index.activeBookId = bookId;
    await this.saveIndex(index);
    return index;
  }

  activeBook(index) {
    return index.books.find((b) => b.id === index.activeBookId) || index.books[0];
  }

  async countNotes(pageId) {
    const page = await this.loadPage(pageId);
    if (!page || !page.cells) return 0;
    return Object.keys(page.cells).length;
  }

  _seedSubject(page, palette, subject) {
    subject.notes.forEach((n, i) => {
      const brick = makeBrick('note', {
        x: 80 + (i % 2) * 280,
        y: 90 + Math.floor(i / 2) * 160,
        w: 250,
        h: 130,
        color: i % 2 === 0 ? 'yellow' : 'lilac',
        text: n.text,
        source: makeSource({ kind: 'chat', llm: 'chat', query: n.query })
      }, palette);
      page.cells[brick.id] = brick;
    });
  }
}

const GROUP_COLORS_CYCLE = ['#6D74FF', '#F5C542', '#4ADE80', '#A78BFA', '#5B8DEF', '#F472B6'];
