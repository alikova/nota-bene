import { KvStore } from './storage.js';
import {
  KEYS, DEFAULT_PALETTE, emptyIndex, emptyPage, emptyPrefs, makeBook, makeBrick, makeSource, uid
} from './model.js';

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
      const book = makeBook('Physics — exam prep');
      const page = emptyPage();
      this._seedFirstPage(page, palette);
      await this.savePage(book.pageId, page);
      index = emptyIndex();
      index.books = [book];
      index.activeBookId = book.id;
      await this.saveIndex(index);
    }
    if (!index.activeBookId) index.activeBookId = index.books[0].id;
    return { index, palette };
  }

  async createBook(title) {
    const index = await this.loadIndex();
    const book = makeBook(title);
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

  _seedFirstPage(page, palette) {
    const g = uid('grp');
    page.groups[g] = { id: g, color: '#6D74FF', label: 'Dot product' };
    const q = makeBrick('note', {
      x: 80, y: 90, w: 240, h: 130, color: 'yellow', groupId: g,
      text: 'Why is the dot product of perpendicular vectors zero?',
      source: makeSource({ kind: 'chat', llm: 'astra', query: 'dot product perpendicular' })
    }, palette);
    const a = makeBrick('note', {
      x: 350, y: 90, w: 280, h: 150, color: 'lilac', groupId: g,
      text: 'a·b = |a||b| cosθ. If they are perpendicular, θ = 90°, cos90° = 0, so a·b = 0.',
      source: makeSource({ kind: 'chat', llm: 'astra', query: 'dot product perpendicular' })
    }, palette);
    page.cells[q.id] = q;
    page.cells[a.id] = a;
    page.connections.push({ id: uid('conn'), from: q.id, to: a.id, label: 'Astra explained' });
  }
}
