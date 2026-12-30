// Small helpers for building the interface
export const $ = (id) => document.getElementById(id);
export function h(tag, props = {}, ...kids) {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(props)) {
    if (k.startsWith('on')) e.addEventListener(k.slice(2), v);
    else if (k === 'style') for (const [a, b] of Object.entries(v)) e.style.setProperty(a, b);
    else if (k in e && k !== 'list') e[k] = v; else e.setAttribute(k, v);
  }
  e.append(...kids.flat().filter((k) => k != null && k !== false));
  return e;
}
const I = {
  back: 'M15 5l-7 7 7 7', undo: 'M8 5L4 9l4 4M4 9h10a6 6 0 010 12h-3', redo: 'M16 5l4 4-4 4M20 9H10a6 6 0 000 12h3',
  pen: 'M4 20l1-5L16.5 3.5l4 4L9 19zM14 6l4 4', hl: 'M4 21h16M7 16l-1-4 9-9 5 5-9 9-4-1zM6 12l5 5', eraser: 'M9 20h11M5 14l9-9 6 6-9 9H8l-3-3zM9.500 9.500l6 6',
  select: 'M5 13c-3-5 2-9 8-9s9 4 7 8-9 6-13 3M7 15c-2 1-2 4 0 5', shape: 'M4 4h10v10H4zM21 15.500a5.500 5.500 0 11-11 0 5.500 5.500 0 0111 0', text: 'M5 7V5h14v2M12 5v14M9 19h6',
  laser: 'M4 20L13 11M16 3v3M16 12v3M10 9h3M19 9h3M20 5l-2 2M20 13l-2-2', hand: 'M7 12V6.500a1.500 1.500 0 013 0V11V4.500a1.500 1.500 0 013 0V11V5.500a1.500 1.500 0 013 0V12V8.500a1.500 1.500 0 013 0V15a6 6 0 01-6 6h-1c-3 0-4-1-6-4l-2.500-4a1.500 1.500 0 012.500-1.500z',
  image: 'M4 5h16v14H4zM4 16l5-5 4 4 3-3 4 4M15.500 9h.01', plus: 'M12 5v14M5 12h14', mic: 'M12 3a3 3 0 013 3v5a3 3 0 01-6 0V6a3 3 0 013-3zM6 11a6 6 0 0012 0M12 17v4', pages: 'M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z',
  tape: 'M3 9l14-5 4 10-14 5zM7 7.500l4 10M13 5.500l4 10', mark: 'M7 4h10v16l-5-4-5 4z', sticker: 'M5 4h14v10l-6 6H5zM13 20v-6h6M9 9h.01M14 9h.01', cards: 'M8 4h12v12H8zM4 8v12h12M11 10l2 2 4-4', eye: 'M2 12c3-5 6-7 10-7s7 2 10 7c-3 5-6 7-10 7s-7-2-10-7zM15 12a3 3 0 11-6 0 3 3 0 016 0',
  drop: 'M12 3c4 5 6 8 6 11a6 6 0 01-12 0c0-3 2-6 6-11z',
  more: 'M12 5h.01M12 12h.01M12 19h.01', share: 'M12 15V4M8 7l4-4 4 4M5 13v7h14v-7', trash: 'M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13', copy: 'M9 9h11v11H9zM5 15H4V4h11v1', dup: 'M8 8h12v12H8zM4 16V4h12M14 11v6M11 14h6',
  star: 'M12 4l2.500 5 5.500.800-4 3.900.900 5.500-4.900-2.600-4.900 2.600.900-5.500-4-3.900 5.500-.800z', folder: 'M3 6h7l2 2h9v11H3z', edit: 'M4 20h4L19 9l-4-4L4 16z', paper: 'M6 3h9l4 4v14H6zM9 11h7M9 15h7', file: 'M6 3h9l4 4v14H6zM14 3v5h5',
  save: 'M12 4v11M8 11l4 4 4-4M5 20h14', restore: 'M12 15V4M8 8l4-4 4 4M5 20h14', full: 'M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5', gear: 'M4 7h10M18 7h2M4 17h2M10 17h10M16 5v4M8 15v4', up: 'M6 15l6-6 6 6', down: 'M6 9l6 6 6-6',
  play: 'M8 5l11 7-11 7z', pause: 'M8 5v14M16 5v14', stop: 'M7 7h10v10H7z', x: 'M6 6l12 12M18 6L6 18', camera: 'M4 8h4l2-3h4l2 3h4v11H4zM15 13a3 3 0 11-6 0 3 3 0 016 0', paste: 'M8 5H5v16h14V5h-3M9 3h6v4H9z', fit: 'M4 12h16M7 9l-3 3 3 3M17 9l3 3-3 3', cut: 'M6 6l12 12M18 6L6 18M4 4h4v4H4zM4 16h4v4H4z',
};
export function icon(n) {
  const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'), p = document.createElementNS(s.namespaceURI, 'path');
  s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('aria-hidden', 'true'); p.setAttribute('d', I[n]); s.append(p);
  if (n === 'more') s.style.strokeWidth = 3;
  return s;
}
export const ib = (name, label, onclick, props = {}) => h('button', { className: 'ib', title: label, 'aria-label': label, onclick, ...props }, icon(name));
let tt;
export function toast(msg) { const t = $('toast'); t.textContent = msg; t.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => t.classList.remove('on'), 3200); }
// items: [icon, label, action, danger] or null for a line
export function menu(at, items) {
  const close = () => { veil.remove(); m.remove(); removeEventListener('keydown', esc); };
  const esc = (e) => { if (e.key === 'Escape') close(); };
  const veil = h('div', { className: 'veil', onpointerdown: (e) => { e.preventDefault(); close(); } });
  const m = h('div', { className: 'menu', role: 'menu' }, items.map((i) => i === null ? h('hr') : i && h('button', { role: 'menuitem', className: i[3] ? 'bad' : '', onclick: () => { close(); i[2](); } }, icon(i[0]), i[1])));
  document.body.append(veil, m); addEventListener('keydown', esc);
  const r = at.getBoundingClientRect(), w = m.offsetWidth, hh = m.offsetHeight;
  m.style.left = Math.max(8, Math.min(r.right - w, innerWidth - w - 8)) + 'px';
  m.style.top = Math.max(8, r.bottom + 6 + hh > innerHeight ? r.top - hh - 6 : r.bottom + 6) + 'px';
  m.querySelector('button')?.focus({ preventScroll: true });
}
// Resolves with the value of the button pressed, or null when closed. build(done) gives the contents
export function dialog(title, build, buttons) {
  return new Promise((ok) => {
    $('toast').classList.remove('on'); let val = null; const d = h('dialog', {}, h('h2', {}, title)), done = (v) => { val = v; d.close(); };
    d.append(...[build?.(done)].flat().filter(Boolean));
    if (buttons) d.append(h('div', { className: 'foot' }, buttons.map(([label, v, cls]) => h('button', { className: `btn ${cls || ''}`, onclick: () => done(typeof v === 'function' ? v() : v) }, label))));
    d.addEventListener('close', () => { d.remove(); ok(val); });
    d.addEventListener('keydown', (e) => { if (e.key === 'Enter' && e.target.type === 'text') { e.preventDefault(); d.querySelector('.btn.main')?.click(); } });
    document.body.append(d); d.showModal();
  });
}
export const confirmBox = (title, text, yes, bad) => dialog(title, () => h('p', {}, text), [['Cancel', null], [yes, true, bad ? 'bad' : 'main']]);
export async function ask(title, value, yes = 'Save') {
  const i = h('input', { type: 'text', value, maxLength: 120, 'aria-label': title });
  const p = dialog(title, () => i, [['Cancel', null], [yes, () => i.value.trim(), 'main']]); i.select(); return p;
}
export function pickFile(accept, props = {}) {
  return new Promise((ok) => { const i = h('input', { type: 'file', accept, ...props }); i.onchange = () => ok(i.files[0] || null); i.oncancel = () => ok(null); i.click(); });
}
export function download(blob, name) {
  const u = URL.createObjectURL(blob); const a = h('a', { href: u, download: name }); document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 60000);
}
export const safeName = (s) => s.replace(/[\\/:*?"<>|\n]+/g, ' ').trim().slice(0, 80) || 'Notes';
// A finished file: share it or keep it. Sharing needs a fresh tap, which is why this asks
export async function deliver(blob, name) {
  const file = new File([blob], name, { type: blob.type }), can = navigator.canShare?.({ files: [file] });
  const pick = await dialog(name, () => h('p', {}, `Ready (${(blob.size / 1048576).toFixed(1)} MB).`), [['Cancel', null], ['Save to device', () => { download(blob, name); return 'saved'; }, can ? '' : 'main'], ...(can ? [['Share', () => { navigator.share({ files: [file] }).catch((e) => { if (e.name !== 'AbortError') toast('Sharing did not work. Try "Save to device".'); }); return 'shared'; }, 'main']] : [])]);
  if (pick === 'saved') toast('Saved to Downloads');
}
