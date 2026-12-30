// The library: notebooks, folders, backup
import { $, h, ib, icon, toast, menu, dialog, confirmBox, ask, pickFile, download, safeName, deliver } from './ui.js';
import * as S from './store.js';
import { TEMPLATES, PAPERS, drawPage } from './ink.js';
import { openEditor, closeEditor, makeThumb } from './editor.js';
import { pagesFromPdf, exportPdf } from './pdf.js';

const { prefs, savePrefs } = S;
export const COVERS = ['#27348b', '#e8710a', '#0b8a6a', '#b3261e', '#7b3fb5', '#1c1c1e', '#c79a00', '#d6568c'];
let view = 'all', docs = [], urls = [];
const go = (id) => { location.hash = id; };
const day = (t) => new Date(t).toLocaleDateString(undefined, { day: 'numeric', month: 'short', ...(new Date(t).getFullYear() === new Date().getFullYear() ? {} : { year: 'numeric' }) });

async function show() {
  docs = await S.allDocs();
  const folders = [...new Set(docs.filter((d) => !d.trash && d.folder).map((d) => d.folder))].sort((a, b) => a.localeCompare(b));
  if (view.startsWith('f:') && !folders.includes(view.slice(2))) view = 'all';
  const tab = (key, label) => h('button', { 'aria-current': String(view === key), onclick: () => { view = key; show(); } }, label);
  $('folders').replaceChildren(tab('all', 'All notes'), tab('fav', 'Favourites'), ...folders.map((x) => tab('f:' + x, x)), tab('trash', 'Trash'));
  const q = $('search').value.trim().toLowerCase();
  const list = docs.filter((d) => view === 'trash' ? d.trash : !d.trash && (view === 'all' || (view === 'fav' ? d.fav : d.folder === view.slice(2))))
    .filter((d) => !q || `${d.title}\n${d.text}`.toLowerCase().includes(q)).sort((a, b) => b.updated - a.updated);
  urls.forEach(URL.revokeObjectURL); urls = [];
  $('grid').replaceChildren(...list.map(card));
  if (!list.length) $('grid').append(h('div', { className: 'empty' }, h('h2', {}, q ? 'Nothing found' : view === 'trash' ? 'Trash is empty' : 'No notes here yet'), q ? 'Search looks at titles and typed text, not handwriting.' : view === 'trash' ? '' : 'Tap New to start a notebook or open a PDF.'));
}
function card(d) {
  const img = h('img', { alt: '' }), put = (b) => { if (b) { const u = URL.createObjectURL(b); urls.push(u); img.src = u; } else img.hidden = true; };
  if (d.thumb) put(d.thumb); else makeThumb(d).then(async (b) => { put(b); if (b) { const now = await S.getDoc(d.id); if (now && !now.thumb) S.putDoc({ ...now, thumb: b }); } }, () => { img.hidden = true; });
  const c = h('div', { className: 'card' }, h('button', { className: 'cover', 'aria-label': `Open ${d.title}`, style: { '--c': d.cover }, onclick: () => d.trash ? toast('Restore it from its menu to open it') : go(d.id) }, img),
    h('div', { className: 'meta' }, h('div', { className: 't' }, h('b', {}, (d.fav ? '★ ' : '') + d.title), h('small', {}, `${day(d.updated)} · ${d.pages.length} ${d.pages.length === 1 ? 'page' : 'pages'}`)), ib('more', `Options for ${d.title}`, (e) => cardMenu(e.currentTarget, d))));
  c.oncontextmenu = (e) => { e.preventDefault(); cardMenu(c.querySelector('.ib'), d); };
  return c;
}
const edit = async (d, o) => { await S.putDoc({ ...await S.getDoc(d.id), ...o, updated: Date.now() }); show(); };
function cardMenu(at, d) {
  if (d.trash) return menu(at, [['undo', 'Restore', () => edit(d, { trash: 0 })], ['trash', 'Delete forever', async () => { if (await confirmBox('Delete forever?', `"${d.title}" can't be brought back after this.`, 'Delete', 1)) { await S.removeDoc(d.id); show(); } }, 1]]);
  menu(at, [
    ['star', d.fav ? 'Remove from favourites' : 'Add to favourites', () => edit(d, { fav: !d.fav })],
    ['edit', 'Rename', async () => { const t = await ask('Rename', d.title); if (t) edit(d, { title: t }); }],
    ['folder', 'Move to folder', () => move(d)],
    ['paper', 'Cover colour', async () => { const c = await dialog('Cover colour', (done) => h('div', { className: 'row' }, COVERS.map((x) => swatch(x, x === d.cover, () => done(x))))); if (c) edit(d, { cover: c }); }],
    ['dup', 'Duplicate', async () => { const c = S.cloneDoc(d, await S.pagesOf(d.id), await S.filesOf(d.id), d.title + ' copy'); await S.saveAll(c.doc, c.pages, c.files); show(); }],
    ['share', 'Export as PDF', async () => { toast('Making the PDF…'); try { const m = new Map((await S.pagesOf(d.id)).map((p) => [p.id, p])); await deliver(await exportPdf(d.title, d.pages.map((p) => m.get(p)).filter(Boolean)), safeName(d.title) + '.pdf'); } catch (e) { console.error(e); toast('The PDF could not be made.'); } }],
    ['save', 'Back up this notebook', () => backup([d.id], d.title)],
    null, ['trash', 'Move to trash', () => edit(d, { trash: Date.now() }), 1]]);
}
async function move(d) {
  const names = [...new Set(docs.map((x) => x.folder).filter(Boolean))].sort();
  const f = await dialog('Move to folder', (done) => h('div', { className: 'row' }, h('button', { className: 'btn', onclick: () => done('') }, 'No folder'), names.map((n) => h('button', { className: 'btn', onclick: () => done(n) }, n)), h('button', { className: 'btn main', onclick: () => done(1) }, 'New folder')));
  if (f === null) return;
  const name = f === 1 ? await ask('New folder', '', 'Create') : f;
  if (name || f === '') edit(d, { folder: name });
}
const swatch = (c, on, onclick) => h('button', { className: 'sw', 'aria-label': `Colour ${c}`, 'aria-pressed': String(on), style: { '--c': c }, onclick }, h('i'));

// Template and paper chooser, also used by the editor
export function paperPicker(o) {
  const box = h('div'), draw = () => {
    const seg = (label, on, f) => h('button', { className: 'seg', 'aria-pressed': String(on), onclick: () => { f(); draw(); } }, label);
    box.replaceChildren(h('div', { className: 'tpls' }, Object.entries(TEMPLATES).map(([k, name]) => {
      const c = h('canvas', { width: 150, height: 200 }), x = c.getContext('2d'); x.scale(150 / 240, 150 / 240); // zoomed in, so the lines can be seen
      drawPage(x, { w: 240, h: 320, tpl: k, paper: o.paper, items: [] }, {});
      return h('button', { 'aria-pressed': String(o.tpl === k), onclick: () => { o.tpl = k; draw(); } }, c, name);
    })), h('div', { className: 'row' }, Object.entries(PAPERS).map(([k, p]) => seg(p.name, o.paper === k, () => { o.paper = k; }))),
    o.land !== undefined && h('div', { className: 'row' }, seg('Upright', !o.land, () => { o.land = false; }), seg('Sideways', o.land, () => { o.land = true; })));
  };
  draw(); return box;
}
const place = () => ({ folder: view.startsWith('f:') ? view.slice(2) : '', fav: view === 'fav' });
async function create(title, o) {
  const doc = S.newDoc({ title, ...place(), cover: o.cover || COVERS[0] }), pg = S.newPage(doc.id, { tpl: o.tpl, paper: o.paper, ...(o.land ? { w: 842, h: 595 } : {}) });
  doc.pages = [pg.id]; await S.saveAll(doc, [pg]); navigator.storage?.persist?.(); go(doc.id);
}
async function newNotebook() {
  const o = { tpl: prefs.tpl, paper: prefs.paper, land: prefs.land, cover: COVERS[docs.length % COVERS.length] };
  const name = h('input', { type: 'text', placeholder: 'Untitled', maxLength: 120 }), row = h('div', { className: 'row' });
  const paint = () => row.replaceChildren(...COVERS.map((c) => swatch(c, c === o.cover, () => { o.cover = c; paint(); }))); paint();
  if (!await dialog('New notebook', () => [h('label', {}, 'Name', name), h('label', {}, 'Cover'), row, h('label', {}, 'Paper'), paperPicker(o)], [['Cancel', null], ['Create', true, 'main']])) return;
  Object.assign(prefs, { tpl: o.tpl, paper: o.paper, land: o.land }); savePrefs(); create(name.value.trim() || 'Untitled', o);
}
async function importPdf(file) {
  if (!file) return;
  toast('Opening the PDF…');
  try {
    const title = file.name.replace(/\.pdf$/i, '') || 'PDF', doc = S.newDoc({ title, ...place(), cover: COVERS[3] }), r = await pagesFromPdf(doc.id, new Blob([await file.arrayBuffer()], { type: 'application/pdf' }), file.name);
    doc.pages = r.pages.map((p) => p.id); await S.saveAll(doc, r.pages, [r.file]); navigator.storage?.persist?.(); go(doc.id);
  } catch (e) { console.error(e); toast(e.message); }
}
async function backup(ids, title) {
  const name = `${title ? safeName(title) : 'Likho backup'} ${new Date().toISOString().slice(0, 10)}.likho`;
  // Ask where to save first, while the tap still counts. Android's picker can offer Google Drive here
  let to; if (window.showSaveFilePicker) { try { to = await showSaveFilePicker({ suggestedName: name }); } catch (e) { if (e.name === 'AbortError') return; } }
  toast('Making the backup…');
  try {
    const { blob, count } = await S.makeBackup(ids);
    let done = false; if (to) { try { const w = await to.createWritable(); await w.write(blob); await w.close(); done = true; } catch (e) { console.error(e); } }
    if (!done) download(blob, name);
    toast(`${count} ${count === 1 ? 'notebook' : 'notebooks'} saved ${done ? 'to your file' : 'to Downloads'}`);
  } catch (e) { console.error(e); toast('The backup could not be made.'); }
}
async function restore() {
  const f = await pickFile(''); if (!f) return;
  toast('Reading the backup…');
  try {
    const r = await S.readBackup(f); await show();
    dialog('Backup loaded', () => h('p', {}, [r.added && `${r.added} new`, r.updated && `${r.updated} updated`, r.same && `${r.same} already up to date`, r.both && `${r.both} changed on both devices, so both copies were kept`].filter(Boolean).join(', ') + '.'), [['Done', 1, 'main']]);
  } catch (e) { console.error(e); toast(e.message); show(); }
}
async function about() {
  const e = await navigator.storage?.estimate?.() || {}, safe = await navigator.storage?.persisted?.(), fast = h('input', { type: 'checkbox', checked: prefs.fast });
  fast.onchange = () => { prefs.fast = fast.checked; savePrefs(); };
  dialog('Settings', () => [h('label', {}, fast, ' Faster ink (experimental). Turn off if the pen flickers.'),
    h('p', {}, `Notes take ${((e.usage || 0) / 1048576).toFixed(1)} MB on this device. ${safe ? 'The browser will not clear them by itself.' : 'Install the app to stop the browser clearing them when space runs low.'}`),
    h('p', {}, 'Notes live only on this device. Clearing site data or uninstalling the browser deletes them, so make a backup now and then.')], [['Done', 1, 'main']]);
}

$('new').append(icon('plus'), 'New');
$('new').onclick = (e) => menu(e.currentTarget, [['paper', 'Notebook', newNotebook], ['pen', 'Quick note', () => create(`Note ${day(Date.now())}`, prefs)], ['file', 'Open a PDF', async () => importPdf(await pickFile('application/pdf'))], ['restore', 'Load a backup', restore]]);
$('libmenu').append(icon('more'));
$('libmenu').onclick = (e) => menu(e.currentTarget, [['save', 'Back up all notes', () => backup()], ['restore', 'Load a backup', restore], null, ['gear', 'Settings', about]]);
let st; $('search').oninput = () => { clearTimeout(st); st = setTimeout(show, 150); };

let routing = Promise.resolve();
const route = () => { routing = routing.then(async () => {
  const id = location.hash.slice(1);
  await closeEditor();
  const doc = id && await S.getDoc(id);
  if (doc && !doc.trash && await openEditor(doc)) { $('library').hidden = true; return; }
  if (id) history.replaceState(null, '', location.pathname);
  $('library').hidden = false; await show();
}).catch((e) => { console.error(e); toast('Something went wrong. Your saved notes are safe.'); $('editor').hidden = true; $('library').hidden = false; }); };
addEventListener('hashchange', route);

let prompt; addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); prompt = e; $('install').hidden = false; });
$('install').onclick = async () => { prompt?.prompt(); $('install').hidden = true; };
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
route();
// A PDF sent here from another app's Share button waits in a cache
if (new URLSearchParams(location.search).has('shared')) {
  history.replaceState(null, '', location.pathname);
  caches.open('likho-inbox').then(async (c) => { const r = await c.match('file'); if (!r) return; await c.delete('file'); await importPdf(new File([await r.blob()], decodeURIComponent(r.headers.get('x-name') || 'Shared.pdf'))); });
}
