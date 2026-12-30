// Everything is kept on this device in IndexedDB. Nothing is sent anywhere.
export const uid = () => crypto.randomUUID().slice(0, 13);
const ready = new Promise((ok, no) => {
  const r = indexedDB.open('likho', 1);
  r.onupgradeneeded = () => {
    r.result.createObjectStore('docs', { keyPath: 'id' });
    for (const s of ['pages', 'files']) r.result.createObjectStore(s, { keyPath: 'id' }).createIndex('doc', 'doc');
  };
  r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error);
});
// One transaction. fn gets the stores and may return a request, whose result is given back
export async function tx(names, mode, fn) {
  const db = await ready;
  return new Promise((ok, no) => {
    const t = db.transaction(names, mode), req = fn(...names.map((n) => t.objectStore(n)));
    t.oncomplete = () => ok(req?.result); t.onerror = t.onabort = () => no(t.error || new Error('Could not save'));
  });
}
export const allDocs = () => tx(['docs'], 'readonly', (d) => d.getAll());
export const getDoc = (id) => tx(['docs'], 'readonly', (d) => d.get(id));
export const putDoc = (doc) => tx(['docs'], 'readwrite', (d) => { d.put(doc); });
export const pagesOf = (id) => tx(['pages'], 'readonly', (p) => p.index('doc').getAll(id));
export const getPage = (id) => tx(['pages'], 'readonly', (p) => p.get(id));
export const filesOf = (id) => tx(['files'], 'readonly', (p) => p.index('doc').getAll(id));
export const getFile = (id) => tx(['files'], 'readonly', (p) => p.get(id));
export const putFile = (file) => tx(['files'], 'readwrite', (p) => { p.put(file); });

const wipe = (store, id) => { store.index('doc').openCursor(IDBKeyRange.only(id)).onsuccess = (e) => { const c = e.target.result; if (c) { c.delete(); c.continue(); } }; };
export const removeDoc = (id) => tx(['docs', 'pages', 'files'], 'readwrite', (d, p, f) => { d.delete(id); wipe(p, id); wipe(f, id); });
export const saveAll = (doc, pages, files = []) => tx(['docs', 'pages', 'files'], 'readwrite', (d, p, f) => { d.put(doc); pages.forEach((x) => p.put(x)); files.forEach((x) => f.put(x)); });

export const newDoc = (o = {}) => ({ id: uid(), title: 'Untitled', cover: '#27348b', folder: '', fav: false, trash: 0, created: Date.now(), updated: Date.now(), pages: [], recs: [], vers: [], text: '', thumb: null, last: 0, ...o });
export const newPage = (doc, o = {}) => ({ id: uid(), doc, w: 595, h: 842, tpl: 'ruled', paper: 'white', bg: null, items: [], ...o });

// Stickers sit with the files under a made-up notebook: a row with items, plus rows for any pictures in them
export const stickers = async () => (await filesOf('stickers')).filter((r) => r.items);
export const dropSticker = (s) => tx(['files'], 'readwrite', (f) => { f.delete(s.id); s.items.forEach((i) => i.file && f.delete(i.file)); });

// A full copy with fresh ids, so it shares nothing with the original
export function cloneDoc(doc, pages, files, title) {
  const id = uid(), fm = new Map(files.map((x) => [x.id, uid()])), pm = new Map(pages.map((x) => [x.id, uid()]));
  return {
    doc: { ...doc, id, title, vers: [], updated: Date.now(), pages: doc.pages.map((p) => pm.get(p)).filter(Boolean), recs: doc.recs.map((r) => ({ ...r, id: uid(), file: fm.get(r.file) })) },
    pages: pages.map((p) => ({ ...p, id: pm.get(p.id), doc: id, bg: p.bg && { ...p.bg, file: fm.get(p.bg.file) }, items: p.items.map((i) => i.file ? { ...i, file: fm.get(i.file) } : i) })),
    files: files.map((x) => ({ ...x, id: fm.get(x.id), doc: id })),
  };
}

// ---------- Backup file: "LIKHO1\n", header length, JSON header, then the raw files one after another ----------
const MAGIC = 'LIKHO1\n';
export async function makeBackup(ids) {
  let docs = await allDocs(); if (ids) docs = docs.filter((d) => ids.includes(d.id));
  const head = { app: 'likho', made: Date.now(), docs: [], pages: [], files: [], stickers: [] }, blobs = []; let off = 0;
  const flat = (items) => items.map((i) => i.p ? { ...i, p: Array.from(i.p, (n) => Math.round(n * 1000) / 1000) } : i);
  const add = (x) => { head.files.push({ id: x.id, doc: x.doc, name: x.name, type: x.blob.type, off, len: x.blob.size }); blobs.push(x.blob); off += x.blob.size; };
  if (!ids) for (const x of await filesOf('stickers')) { if (x.items) head.stickers.push({ ...x, items: flat(x.items) }); else add(x); }
  for (const d of docs) {
    // Remember which versions left this device: that is how the other one knows what is newer
    if (!d.vers.includes(d.updated)) { d.vers = [...d.vers, d.updated].slice(-200); await putDoc(d); }
    head.docs.push({ ...d, thumb: null });
    for (const p of (await pagesOf(d.id)).filter((x) => d.pages.includes(x.id))) head.pages.push({ ...p, items: flat(p.items) });
    (await filesOf(d.id)).forEach(add);
  }
  const json = new TextEncoder().encode(JSON.stringify(head)), len = new Uint8Array(4);
  new DataView(len.buffer).setUint32(0, json.length, true);
  return { blob: new Blob([MAGIC, len, json, ...blobs], { type: 'application/octet-stream' }), count: docs.length };
}
export async function readBackup(file) {
  const bad = () => new Error('This is not a Likho backup file, or it is damaged.');
  const top = await file.slice(0, 11).arrayBuffer();
  if (top.byteLength < 11 || new TextDecoder().decode(top.slice(0, 7)) !== MAGIC) throw bad();
  const n = new DataView(top).getUint32(7, true), base = 11 + n; let head;
  try { head = JSON.parse(await file.slice(11, base).text()); } catch { throw bad(); }
  if (head.app !== 'likho' || ![head.docs, head.pages, head.files].every(Array.isArray) || head.files.some((x) => base + x.off + x.len > file.size)) throw bad();
  const solid = (items) => items.map((i) => i.p ? { ...i, p: new Float32Array(i.p) } : i);
  const fileRow = async (x) => ({ id: x.id, doc: x.doc, name: x.name, blob: new Blob([await file.slice(base + x.off, base + x.off + x.len).arrayBuffer()], { type: x.type }) });
  for (const s of head.stickers || []) {
    if (await getFile(s.id)) continue; const want = new Set(s.items.map((i) => i.file).filter(Boolean));
    for (const x of head.files) if (x.doc === 'stickers' && want.has(x.id)) await putFile(await fileRow(x));
    await putFile({ ...s, doc: 'stickers', items: solid(s.items) });
  }
  const res = { added: 0, updated: 0, same: 0, both: 0 };
  for (const inc of head.docs) {
    const mine = await getDoc(inc.id), knows = (a, v) => a.updated === v || a.vers.includes(v);
    if (mine && knows(mine, inc.updated)) { res.same++; continue; } // ours already has everything in theirs
    const doc = { ...newDoc(), ...inc, thumb: null };
    const pages = head.pages.filter((p) => p.doc === inc.id).map((p) => ({ ...p, items: solid(p.items) }));
    const files = [];
    for (const x of head.files.filter((y) => y.doc === inc.id)) files.push(await fileRow(x));
    if (!mine) { await saveAll(doc, pages, files); res.added++; } else if (knows(inc, mine.updated)) {
      await tx(['docs', 'pages', 'files'], 'readwrite', (d, p, f) => {
        for (const [s, rows] of [[p, pages], [f, files]]) s.index('doc').getAllKeys(inc.id).onsuccess = (e) => { e.target.result.forEach((k) => s.delete(k)); rows.forEach((r) => s.put(r)); };
        d.put(doc);
      });
      res.updated++;
    } else { // changed on both devices: keep both
      const c = cloneDoc(doc, pages, files, `${doc.title} (other device)`);
      await saveAll(c.doc, c.pages, c.files);
      await putDoc({ ...mine, vers: [...mine.vers, inc.updated] });
      res.both++;
    }
  }
  return res;
}

// ---------- Settings ----------
const DEF = {
  tool: 'pen', finger: true, pen: { style: 'ball', c: '#1c1c1e', w: 1.4, colors: ['#1c1c1e', '#1f4fd8', '#d92d20', '#0b8a4a', '#8a3ffc', '#e8710a'] },
  hl: { c: '#ffe100', w: 14, colors: ['#ffe100', '#7dea6b', '#5fd4ff', '#ff9ad5', '#ffb648'] }, eraser: { mode: 'stroke', w: 10 }, scribble: false,
  tape: { c: '#f2a65a', w: 24, colors: ['#f2a65a', '#8fb8ff', '#9ad9a5', '#f29bb8', '#5b6270'] }, text: { c: '#1c1c1e', size: 16, b: false },
  tpl: 'ruled', paper: 'white', land: false, fast: false,
};
let saved = {}; try { saved = JSON.parse(localStorage.getItem('likho-prefs')) || {}; } catch { /* fresh start */ }
export const prefs = { ...DEF, ...saved };
export const savePrefs = () => { try { localStorage.setItem('likho-prefs', JSON.stringify(prefs)); } catch { /* full */ } };
