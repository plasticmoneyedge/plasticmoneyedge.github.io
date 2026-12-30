// The notebook editor: pages, pen input, selection, text, recording
import { $, h, ib, icon, toast, menu, dialog, confirmBox, ask, pickFile, deliver, download, safeName } from './ui.js';
import * as S from './store.js';
import * as K from './ink.js';
import { pdfBitmap, closePdfs, pagesFromPdf, exportPdf } from './pdf.js';
import { paperPicker } from './app.js';

const { prefs, savePrefs, uid } = S;
const GAP = 18, clampN = (v, a, b) => Math.max(a, Math.min(b, v));
const stage = $('stage'), base = $('base'), live = $('live'), snap = document.createElement('canvas');
const bx = base.getContext('2d', { alpha: false }); let lx;
let doc = null, pages = new Map(), tops = [], totalH = 0, maxW = 0, W = 0, H = 0, D = 1;
let view = { x: 0, y: 0, s: 1 }, undo = [], redo = [], dirty = new Set(), docDirty = false, saveT, saving = Promise.resolve(), release = null;
let act = null, sel = null, copied = null, box = null, laser = [], player = null, rec = null;
const list = () => doc.pages.map((id) => pages.get(id));

// ---------- Bitmaps for pictures and PDF pages ----------
const imgs = new Map(), pdfs = new Map(); let pdfQ = Promise.resolve();
function img(id) {
  if (!imgs.has(id)) { imgs.set(id, null); S.getFile(id).then((x) => x && createImageBitmap(x.blob)).then((b) => { if (b) { imgs.set(id, b); draw(); } }).catch(() => {}); }
  return imgs.get(id);
}
function pdfFor(page, scale) {
  const e = pdfs.get(page.id) || {}; pdfs.delete(page.id); pdfs.set(page.id, e);
  if (scale && !e.busy && !e.bad && (e.scale || 0) < Math.min(scale, 4096 / Math.max(page.w, page.h)) * 0.8) {
    e.busy = true; const d = doc;
    pdfQ = pdfQ.then(async () => {
      if (doc !== d || pdfs.get(page.id) !== e) return;
      try { e.bmp = await pdfBitmap(page, scale); e.scale = scale; } catch (err) { console.error(err); e.bad = true; toast('A PDF page could not be shown'); }
      e.busy = false; draw();
    });
  }
  while (pdfs.size > 8) pdfs.delete(pdfs.keys().next().value);
  return e.bmp;
}
// Everything a page needs loaded, for drawing it once away from the screen
async function assets(page, scale) {
  const m = new Map();
  for (const it of page.items) if (it.k === 'i') { const f = await S.getFile(it.file); if (f) m.set(it.file, await createImageBitmap(f.blob).catch(() => null)); }
  const bg = page.bg && await pdfBitmap(page, scale).catch(() => null);
  return { img: (id) => m.get(id), pdf: () => bg };
}
export async function makeThumb(d, pg) {
  const page = pg || (d.pages[0] && await S.getPage(d.pages[0])); if (!page) return null;
  const c = h('canvas', { width: 300, height: Math.round(300 * page.h / page.w) }), x = c.getContext('2d'), with_ = await assets(page, 300 / page.w);
  x.scale(300 / page.w, 300 / page.w); K.drawPage(x, page, with_);
  return new Promise((ok) => c.toBlob(ok, 'image/webp', 0.85));
}

// ---------- View ----------
const phone = () => innerWidth <= 980;
const inset = () => ({ t: phone() ? 70 : 128, b: phone() ? 190 : 120 });
function layout() {
  tops = []; let y = 0; maxW = 0;
  for (const p of list()) { tops.push(y); y += p.h + GAP; maxW = Math.max(maxW, p.w); }
  totalH = y;
}
function clampView() {
  const w = maxW * view.s, i = inset(), th = (totalH + 60) * view.s;
  view.x = w <= W ? W / 2 : clampN(view.x, W - w / 2 - 24, w / 2 + 24);
  view.y = clampN(view.y, Math.min(i.t, H - i.b - th), i.t);
}
const fitScale = () => Math.min((W - (phone() ? 12 : 60)) / maxW, 1200 / maxW);
function resize() {
  if (!doc) return;
  const mid = (H / 2 - view.y) / view.s, fit = !W || Math.abs(view.s - fitScale()) < 0.01;
  W = stage.clientWidth; H = stage.clientHeight; D = Math.min(devicePixelRatio || 1, 3);
  for (const c of [base, live]) { c.width = Math.round(W * D); c.height = Math.round(H * D); }
  if (fit) view.s = fitScale();
  view.y = H / 2 - mid * view.s; clampView(); draw();
}
function goPage(i) { finishText(); clearSel(); view.y = inset().t - tops[i] * view.s; clampView(); draw(); }
const curPage = () => { const y = (H * 0.4 - view.y) / view.s; let i = 0; while (i < tops.length - 1 && tops[i + 1] <= y) i++; return i; };
const toPage = (sx, sy) => {
  const wy = (sy - view.y) / view.s; let i = 0; while (i < tops.length - 1 && tops[i + 1] <= wy) i++;
  const page = list()[i]; return { page, i, x: (sx - view.x) / view.s + page.w / 2, y: wy - tops[i] };
};
const local = (page, sx, sy) => ({ x: (sx - view.x) / view.s + page.w / 2, y: (sy - view.y) / view.s - tops[doc.pages.indexOf(page.id)] });
const onScreen = (page, x, y) => [(x - page.w / 2) * view.s + view.x, (y + tops[doc.pages.indexOf(page.id)]) * view.s + view.y];
function pageSpace(ctx, page) { const k = view.s * D, [x, y] = onScreen(page, 0, 0); ctx.setTransform(k, 0, 0, k, x * D, y * D); }

// ---------- Drawing ----------
let raf = 0, need = null, moving = false, heavy = false, snapView = null, lastFull = 0, settle, stageColor = '#dfe2ea';
export function draw(clipBox) { // clipBox: only this part of one page, {page, b}
  need = clipBox && (!need || need.page === clipBox.page) ? { page: clipBox.page, b: need ? [Math.min(need.b[0], clipBox.b[0]), Math.min(need.b[1], clipBox.b[1]), Math.max(need.b[2], clipBox.b[2]), Math.max(need.b[3], clipBox.b[3])] : clipBox.b } : 'all';
  if (need === 'all') need = { page: null };
  raf ||= requestAnimationFrame(paint);
}
function paint(now) {
  raf = 0; if (!doc) return;
  const part = need?.page ? need : null; need = null;
  // Very full pages: while moving, slide a picture of the last frame and redraw properly a few times a second
  if (moving && heavy && snapView && now - lastFull < 110) {
    const k = view.s / snapView.s; bx.setTransform(1, 0, 0, 1, 0, 0); bx.fillStyle = stageColor; bx.fillRect(0, 0, base.width, base.height);
    bx.drawImage(snap, (view.x - snapView.x * k) * D, (view.y - snapView.y * k) * D, snap.width * k, snap.height * k);
    placeOver(); return;
  }
  let n = 0;
  const hide = act?.type === 'drag' ? sel.ids : null, all = list();
  if (!part) { bx.setTransform(1, 0, 0, 1, 0, 0); bx.fillStyle = stageColor; bx.fillRect(0, 0, base.width, base.height); }
  all.forEach((p, i) => {
    if (part && part.page !== p) return;
    const y0 = tops[i] * view.s + view.y; if (y0 > H || y0 + p.h * view.s < 0) return;
    bx.save(); pageSpace(bx, p);
    const a = local(p, 0, 0), b = local(p, W, H); let vis = [a.x, a.y, b.x, b.y];
    if (part) { // whole screen pixels only, or the edges leave faint seams
      const [px, py] = onScreen(p, part.b[0], part.b[1]), [qx, qy] = onScreen(p, part.b[2], part.b[3]), x0 = Math.floor(px * D), y1 = Math.floor(py * D), m = bx.getTransform();
      bx.setTransform(1, 0, 0, 1, 0, 0); bx.beginPath(); bx.rect(x0, y1, Math.ceil(qx * D) - x0, Math.ceil(qy * D) - y1); bx.clip(); bx.setTransform(m); const o = 2 / view.s; vis = [part.b[0] - o, part.b[1] - o, part.b[2] + o, part.b[3] + o];
    }
    const skip = hide || (box ? new Set([box.it.id]) : null);
    n += K.drawPage(bx, p, { vis, img, pdf: (pg) => pdfFor(pg, moving ? 0 : view.s * D), skip, faint: player?.on ? (it) => it.t > player.now() && it.t <= player.end : null });
    bx.restore();
  });
  if (!part) {
    heavy = n > 350; lastFull = now;
    if (moving && heavy) { if (snap.width !== base.width || snap.height !== base.height) { snap.width = base.width; snap.height = base.height; } snap.getContext('2d').drawImage(base, 0, 0); snapView = { ...view }; }
  }
  placeOver();
}
let lastNo = '';
function placeOver() {
  const e = $('addend'); e.style.transform = `translate(${view.x}px,${(totalH + 4) * view.s + view.y}px) translateX(-50%)`;
  const no = `${curPage() + 1} / ${doc.pages.length}`;
  if (no !== lastNo) { lastNo = no; const w = $('where'); w.textContent = no; w.classList.add('on'); clearTimeout(w.t); w.t = setTimeout(() => w.classList.remove('on'), 1400); markPanel(); }
  if (box) placeBox();
  if (!act || ['pan', 'pinch'].includes(act.type)) drawLive();
}
function motion() { moving = true; clearTimeout(settle); settle = setTimeout(() => { moving = false; snapView = null; draw(); }, 140); clampView(); draw(); }

const clearLive = () => { lx.setTransform(1, 0, 0, 1, 0, 0); lx.clearRect(0, 0, live.width, live.height); };
let liveRaf = 0;
const drawLive = () => { liveRaf ||= requestAnimationFrame(paintLive); };
function paintLive(now) {
  liveRaf = 0; if (!doc) return; clearLive();
  if (['ink', 'shape', 'tape'].includes(act?.type)) {
    const it = act.snap || (act.type !== 'tape' && liveStroke()); if (it) { lx.save(); pageSpace(lx, act.page); lx.beginPath(); lx.rect(0, 0, act.page.w, act.page.h); lx.clip(); K.drawItem(lx, it, act.page, img); lx.restore(); }
  }
  if (act?.type === 'erase') { pageSpace(lx, act.page); lx.beginPath(); lx.arc(act.x, act.y, act.r, 0, 7); lx.fillStyle = '#8884'; lx.fill(); lx.strokeStyle = '#666'; lx.lineWidth = 1 / view.s; lx.stroke(); }
  if (act?.type === 'lasso' && act.pts.length > 1) { pageSpace(lx, act.page); dashed(); lx.beginPath(); act.pts.forEach((p, i) => i ? lx.lineTo(p[0], p[1]) : lx.moveTo(p[0], p[1])); lx.fillStyle = '#4a63ff18'; lx.fill(); lx.stroke(); }
  if (sel) {
    lx.save(); pageSpace(lx, sel.page);
    if (act?.type === 'drag') {
      const m = act.m; lx.translate(m.cx + m.dx, m.cy + m.dy); lx.rotate(m.r); lx.scale(m.k, m.k); lx.translate(-m.cx, -m.cy);
      for (const it of sel.page.items) if (sel.ids.has(it.id)) K.drawItem(lx, it, sel.page, img);
    }
    const [a, b, c, d] = sel.box, z = 1 / view.s / (act?.m?.k || 1); dashed(z); lx.strokeRect(a, b, c - a, d - b); lx.setLineDash([]);
    lx.beginPath(); lx.moveTo((a + c) / 2, b); lx.lineTo((a + c) / 2, b - 26 * z); lx.stroke();
    for (const [x, y] of [[a, b], [c, b], [a, d], [c, d], [(a + c) / 2, b - 26 * z]]) { lx.beginPath(); lx.arc(x, y, 6.5 * z, 0, 7); lx.fillStyle = '#fff'; lx.fill(); lx.stroke(); }
    lx.restore();
  }
  laser = laser.filter((p) => now - p.t < 900);
  if (laser.length) {
    lx.setTransform(D, 0, 0, D, 0, 0); lx.lineCap = 'round';
    for (let i = 1; i < laser.length; i++) { const a = laser[i - 1], b = laser[i]; if (b.up) continue; for (const [w, c] of [[9, '#ff2d2d55'], [3.5, '#ff2d2d']]) { lx.globalAlpha = 1 - (now - b.t) / 900; lx.strokeStyle = c; lx.lineWidth = w; lx.beginPath(); lx.moveTo(a.x, a.y); lx.lineTo(b.x, b.y); lx.stroke(); } }
    lx.globalAlpha = 1; drawLive();
  }
}
function dashed(z = 1 / view.s) { lx.strokeStyle = '#4a63ff'; lx.lineWidth = 1.5 * z; lx.setLineDash([6 * z, 5 * z]); }

// ---------- Changes, undo, saving ----------
function push(fwd, back) { undo.push({ fwd, back }); if (undo.length > 200) undo.shift(); redo = []; fwd(); bar(); }
function setItems(changes) { // [[page, new items]]
  const ch = changes.map(([p, b]) => ({ p, a: p.items, b })), put = (k) => () => { for (const c of ch) { c.p.items = c[k]; mark(c.p); } };
  push(put('b'), put('a'));
}
function setPages(ids) { const a = doc.pages, put = (v) => () => { doc.pages = v; for (const id of v) dirty.add(id); mark(); layout(); clampView(); draw(); panel(); }; push(put(ids), put(a)); }
function step(from, to, k) { if (act) return; finishText(); const o = from.pop(); if (!o) return; clearSel(); to.push(o); o[k](); draw(); bar(); }
const doUndo = () => step(undo, redo, 'back'), doRedo = () => step(redo, undo, 'fwd');
function mark(page) { if (page) { dirty.add(page.id); thumbStale(page); } docDirty = true; clearTimeout(saveT); saveT = setTimeout(save, 500); }
function save() {
  clearTimeout(saveT); if (!doc || !docDirty) return saving;
  const d = doc, ids = [...dirty].filter((id) => pages.has(id)), rows = ids.map((id) => pages.get(id));
  dirty.clear(); docDirty = false; d.updated = Date.now();
  d.text = list().flatMap((p) => [p.mark || '', ...p.items.filter((i) => i.k === 't').map((i) => i.text)]).filter(Boolean).join('\n').slice(0, 200000);
  saving = S.saveAll({ ...d }, rows.map((p) => ({ ...p }))).catch((e) => {
    console.error(e); ids.forEach((i) => dirty.add(i)); docDirty = true; toast('Not saved: this device may be out of space'); saveT = setTimeout(save, 5000);
  });
  return saving;
}
addEventListener('visibilitychange', () => { if (document.hidden) { if (box) finishText(); save(); } });
addEventListener('pagehide', () => save());

// ---------- Ink ----------
const tilt = (e, last) => { // pressure from the pen, or guessed from speed for a finger or mouse
  if (e.pointerType === 'pen' && e.pressure > 0) return e.pressure;
  if (!last) return 0.35;
  const v = Math.hypot(e.clientX - last.cx, e.clientY - last.cy) / Math.max(1, e.timeStamp - last.ts);
  return last.pr + (clampN(0.75 - v * 0.22, 0.2, 0.75) - last.pr) * 0.18;
};
function addPoint(e) {
  if (act.rule) { const [x, y] = onRuler(act.rule, e.clientX, e.clientY); e = { clientX: x, clientY: y, pointerType: e.pointerType, pressure: e.pressure, timeStamp: e.timeStamp }; }
  const q = local(act.page, e.clientX, e.clientY), l = act.last, pr = tilt(e, l);
  // Light smoothing takes the shake out without a visible lag; the true tip is drawn on top
  const k = l ? 0.62 : 1, x = l ? l.x + (q.x - l.x) * k : q.x, y = l ? l.y + (q.y - l.y) * k : q.y, sp = l ? l.pr + (pr - l.pr) * 0.5 : pr;
  act.tip = [q.x, q.y, sp];
  if (l && Math.hypot(x - l.x, y - l.y) < 0.35 / Math.max(1, view.s)) { l.cx = e.clientX; l.cy = e.clientY; l.ts = e.timeStamp; l.pr = sp; return; }
  act.pts.push(x, y, sp); act.last = { x, y, pr: sp, cx: e.clientX, cy: e.clientY, ts: e.timeStamp };
}
function liveStroke(ahead = true) {
  if (!act.pts.length) return null;
  const p = [...act.pts], t = act.tip; if (Math.hypot(t[0] - act.last.x, t[1] - act.last.y) > 0.05) p.push(...t);
  if (ahead && act.next) p.push(act.next.x, act.next.y, t[2]);
  return { ...act.style, k: 's', p: new Float32Array(p) };
}
function snapNow() {
  const s = K.snapShape(liveStroke(false).p); if (!s) return null;
  act.kind = s.kind; act.anchor = s.pts[0];
  return { ...act.style, k: 's', u: 1, g: s.g, z: s.z, p: new Float32Array(s.pts.flatMap((p) => [p[0], p[1], 0.5])) };
}
function holdTimer(e) {
  if (act.type !== 'ink' || act.rule) return;
  if (act.hold && Math.hypot(e.clientX - act.hx, e.clientY - act.hy) < 5) return;
  act.hx = e.clientX; act.hy = e.clientY; clearTimeout(act.hold); const a = act;
  act.hold = setTimeout(() => { if (act === a && !a.snap && a.pts.length > 15 && Math.max(...span(a.pts)) * view.s > 30) { a.snap = snapNow(); navigator.vibrate?.(12); drawLive(); } }, 550);
}
const span = (p) => { let a = 1e9, b = 1e9, c = -1e9, d = -1e9; for (let i = 0; i < p.length; i += 3) { a = Math.min(a, p[i]); c = Math.max(c, p[i]); b = Math.min(b, p[i + 1]); d = Math.max(d, p[i + 1]); } return [c - a, d - b]; };

function eraseAt(e) {
  const q = local(act.page, e.clientX, e.clientY), from = [act.x, act.y], n = Math.max(1, Math.ceil(Math.hypot(q.x - act.x, q.y - act.y) / (act.r * 0.7)));
  let items = act.page.items, ch = null;
  for (let j = 1; j <= n; j++) {
    const x = from[0] + (q.x - from[0]) * j / n, y = from[1] + (q.y - from[1]) * j / n; let hit = false;
    const out = items.flatMap((it) => {
      if (it.k !== 's' || (prefs.eraser.hl && it.tool !== 'hl') || !K.hits(it, x, y, act.r)) return [it];
      const b = K.geom(it).box; ch = ch ? [Math.min(ch[0], b[0]), Math.min(ch[1], b[1]), Math.max(ch[2], b[2]), Math.max(ch[3], b[3])] : b; hit = true;
      return prefs.eraser.mode === 'stroke' ? [] : K.cut(it, x, y, act.r, uid);
    });
    if (hit) items = out;
  }
  act.x = q.x; act.y = q.y;
  if (ch) { act.page.items = items; draw({ page: act.page, b: ch }); }
}

// ---------- Input. A pen draws, fingers move the page ----------
const touches = new Map(); let lastPen = 0, fling = 0, tapInfo = null;
const wrongBtn = (e) => e.pointerType === 'pen' ? (e.buttons & 34) !== 0 || e.button === 5 || e.button === 2 : e.button === 2;
function begin(e) {
  finishText(); cancelAnimationFrame(fling);
  const { page, x, y } = toPage(e.clientX, e.clientY); let tool = prefs.tool; if (wrongBtn(e)) tool = 'eraser';
  if (tool === 'hand') return startPan(e);
  if (tool === 'laser') { act = { type: 'laser', id: e.pointerId }; laser.push({ x: e.clientX, y: e.clientY, t: performance.now(), up: 1 }); return drawLive(); }
  if (tool === 'select' && sel) { const d = grab(e); if (d) { act = { ...d, id: e.pointerId, sx: e.clientX, sy: e.clientY }; $('selbar').hidden = true; draw(); return drawLive(); } }
  if (sel) clearSel();
  if (x < 0 || y < 0 || x > page.w || y > page.h) return startPan(e);
  if (tool === 'text') { act = { type: 'tap', id: e.pointerId }; return; }
  if (tool === 'select') { act = { type: 'lasso', id: e.pointerId, page, pts: [[x, y]] }; return; }
  if (tool === 'tape') { act = { type: 'tape', id: e.pointerId, page, x0: x, y0: y, style: { id: uid(), k: 's', tool: 'tape', c: prefs.tape.c, w: prefs.tape.w, g: 1, u: 1, t: Date.now() } }; return; }
  if (tool === 'eraser') { act = { type: 'erase', id: e.pointerId, page, x, y, r: prefs.eraser.w / Math.max(1, view.s * 0.8), was: page.items }; eraseAt(e); return drawLive(); }
  const hl = tool === 'hl', o = hl ? prefs.hl : prefs.pen;
  act = { type: tool === 'shape' ? 'shape' : 'ink', id: e.pointerId, page, pts: [], at: performance.now(), style: { id: uid(), tool: hl ? 'hl' : o.style, c: o.c, w: o.w, t: Date.now() } };
  if (tool !== 'shape') act.rule = rulerEdge(e.clientX, e.clientY, o.w * view.s / 2);
  addPoint(e); holdTimer(e); drawLive();
}
function move(e) {
  const evs = e.getCoalescedEvents?.() || []; if (!evs.length) evs.push(e);
  if (act.type === 'ink' || act.type === 'shape') {
    if (act.snap) { if (act.kind === 'line') { const q = local(act.page, e.clientX, e.clientY); act.snap = { ...act.snap, p: new Float32Array([...act.anchor, 0.5, q.x, q.y, 0.5]) }; drawLive(); } return; }
    evs.forEach(addPoint); holdTimer(e);
    const pr = e.pointerType === 'pen' && e.getPredictedEvents?.()[0]; act.next = pr && !act.rule ? local(act.page, pr.clientX, pr.clientY) : null;
    drawLive();
  } else if (act.type === 'tape') {
    const q = local(act.page, e.clientX, e.clientY), dx = q.x - act.x0, dy = q.y - act.y0, l = Math.hypot(dx, dy); if (l * view.s < 12) { act.snap = null; return drawLive(); }
    if (Math.abs(dy) < l * 0.12) q.y = act.y0; else if (Math.abs(dx) < l * 0.12) q.x = act.x0;
    act.snap = { ...act.style, p: new Float32Array([act.x0, act.y0, 0.5, q.x, q.y, 0.5]) }; drawLive();
  } else if (act.type === 'erase') { evs.forEach(eraseAt); drawLive(); } else if (act.type === 'lasso') { for (const v of evs) { const q = local(act.page, v.clientX, v.clientY); act.pts.push([q.x, q.y]); } drawLive(); } else if (act.type === 'laser') { for (const v of evs) laser.push({ x: v.clientX, y: v.clientY, t: performance.now() }); drawLive(); } else if (act.type === 'drag') { dragTo(e); drawLive(); } else if (act.type === 'pan') pan(e);
}
function end(e) {
  const a = act; act = null;
  if (a.type === 'ink' || a.type === 'shape') {
    clearTimeout(a.hold); act = a; act.next = null; let it = a.snap || (a.type === 'shape' ? snapNow() : null) || liveStroke(false); act = null;
    const gone = it && prefs.scribble && a.type === 'ink' && !a.snap && it.tool !== 'hl' ? K.scribbled(it.p, a.page.items) : [];
    if (gone.length) { setItems([[a.page, a.page.items.filter((i) => !gone.includes(i))]]); draw(); } else if (it) { setItems([[a.page, [...a.page.items, it]]]); draw({ page: a.page, b: K.geom(it).box }); }
  } else if (a.type === 'tape') {
    if (!a.snap) tap(e); else { setItems([[a.page, [...a.page.items, a.snap]]]); draw({ page: a.page, b: K.geom(a.snap).box }); }
  } else if (a.type === 'erase') { const now = a.page.items; if (now !== a.was) { a.page.items = a.was; setItems([[a.page, now]]); } } else if (a.type === 'tap') tap(e); else if (a.type === 'lasso') {
    if (Math.max(...span(a.pts.flatMap((p) => [p[0], p[1], 0]))) * view.s < 10) return tap(e);
    const got = a.page.items.filter((i) => K.lassoed(i, a.pts)); if (got.length) select(a.page, got.map((i) => i.id));
  } else if (a.type === 'drag') drop(a); else if (a.type === 'pan') endPan(e, a);
  drawLive();
}
function abort() { // a second finger arrived, or the system took the touch away
  if (!act) return; const a = act; act = null; clearTimeout(a.hold);
  if (a.type === 'erase' && a.page.items !== a.was) a.page.items = a.was;
  draw(); drawLive(); if (sel) showSel();
}
function startPan(e) { act = { type: 'pan', id: e.pointerId, x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, t0: performance.now(), t: performance.now(), vx: 0, vy: 0 }; }
function pan(e) {
  const n = performance.now(), dt = Math.max(4, n - act.t), dx = e.clientX - act.x, dy = e.clientY - act.y;
  act.vx = act.vx * 0.6 + dx / dt * 0.4; act.vy = act.vy * 0.6 + dy / dt * 0.4; act.x = e.clientX; act.y = e.clientY; act.t = n; view.x += dx; view.y += dy; $('selbar').hidden = true; motion();
}
function endPan(e, a) {
  if (Math.hypot(e.clientX - a.x0, e.clientY - a.y0) < 8 && performance.now() - a.t0 < 300) { if (sel) clearSel(); tap(e); return; }
  if (sel) showSel(); if (performance.now() - a.t > 60) return;
  let { vx, vy } = a, t = performance.now();
  const go = (n) => { const dt = n - t; t = n; view.x += vx * dt; view.y += vy * dt; const f = Math.pow(0.996, dt); vx *= f; vy *= f; motion(); if (Math.hypot(vx, vy) > 0.03 && doc) fling = requestAnimationFrame(go); else if (sel) showSel(); };
  fling = requestAnimationFrame(go);
}
function zoomAt(k, cx, cy) { const s = clampN(view.s * k, 0.25, 10); k = s / view.s; view.x = cx - (cx - view.x) * k; view.y = cy - (cy - view.y) * k; view.s = s; }
const two = () => { const [a, b] = [...touches.values()]; return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, d: Math.hypot(a.x - b.x, a.y - b.y) || 1 }; };

stage.addEventListener('pointerdown', (e) => {
  if (!doc || e.target.closest('textarea,#addend,#ruler')) return;
  e.preventDefault(); try { stage.setPointerCapture(e.pointerId); } catch { /* gone already */ }
  if (e.pointerType === 'touch') {
    if ((act && act.pen) || performance.now() - lastPen < 350) return; // the hand resting while writing
    cancelAnimationFrame(fling); touches.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (touches.size === 1) { tapInfo = { t: performance.now(), n: 1, far: false }; prefs.finger ? begin(e) : startPan(e); return; }
    tapInfo && (tapInfo.n = touches.size);
    if (touches.size === 2) { finishText(); if (act && (act.type === 'ink' || act.type === 'shape') && performance.now() - act.at > 350) return; abort(); act = { type: 'pinch', last: two() }; }
    return;
  }
  if (e.pointerType === 'pen') {
    lastPen = performance.now(); touches.clear();
    if (prefs.finger && !prefs.fingerSet) { prefs.finger = false; savePrefs(); toast('Pen found. Fingers now move the page.'); options(); }
    abort(); begin(e); if (act) act.pen = true; return;
  }
  if (act) return;
  if (e.button === 1) return startPan(e);
  begin(e);
});
stage.addEventListener('pointermove', (e) => {
  if (!doc) return; if (e.pointerType === 'pen') lastPen = performance.now();
  const f = touches.get(e.pointerId); if (f) { if (Math.hypot(e.clientX - f.x, e.clientY - f.y) > 6 && tapInfo) tapInfo.far = true; if (act?.type === 'pinch' || tapInfo?.far) { f.x = e.clientX; f.y = e.clientY; } }
  if (act?.type === 'pinch') { if (f && touches.size > 1) { const n = two(), l = act.last; zoomAt(n.d / l.d, l.x, l.y); view.x += n.x - l.x; view.y += n.y - l.y; act.last = n; $('selbar').hidden = true; motion(); } return; }
  if (act && act.id === e.pointerId) move(e);
});
const up = (e) => {
  if (!doc) return; const was = touches.delete(e.pointerId); if (e.pointerType === 'pen') lastPen = performance.now();
  if (act?.type === 'pinch') {
    if (touches.size < 2 && was) {
      act = null; if (sel) showSel();
      if (tapInfo && !tapInfo.far && performance.now() - tapInfo.t < 320 && e.type === 'pointerup') { tapInfo.n === 2 ? doUndo() : tapInfo.n === 3 && doRedo(); }
      tapInfo = null;
    }
    return;
  }
  if (act && act.id === e.pointerId) e.type === 'pointerup' ? end(e) : abort();
};
stage.addEventListener('pointerup', up); stage.addEventListener('pointercancel', up);
stage.addEventListener('contextmenu', (e) => { if (!e.target.closest('textarea')) e.preventDefault(); });
stage.addEventListener('wheel', (e) => { if (!doc) return; e.preventDefault(); if (e.ctrlKey || e.metaKey) zoomAt(Math.exp(-e.deltaY * 0.004), e.clientX, e.clientY); else { view.x -= e.shiftKey ? e.deltaY : e.deltaX; view.y -= e.shiftKey ? 0 : e.deltaY; } motion(); if (sel) showSel(); }, { passive: false });
addEventListener('resize', () => resize());

// ---------- Tap: text, pictures, jump in a recording ----------
function tap(e) {
  const { page, x, y } = toPage(e.clientX, e.clientY), at = [...page.items].reverse().find((i) => K.hits(i, x, y, 4 / view.s)), tool = prefs.tool;
  if (at?.tool === 'tape' && tool !== 'select') return swapItem(page, at, { open: !at.open });
  if (tool === 'text') { if (at?.k === 't') return openText(page, at); if (x < 0 || y < 0 || x > page.w || y > page.h) return; const t = prefs.text; return openText(page, { id: uid(), k: 't', x: Math.min(x, page.w - 60), y: y - t.size * 0.7, w: Math.max(50, Math.min(320, page.w - x - 24)), h: t.size * K.LINE, r: 0, text: '', c: t.c, size: t.size, b: t.b, t: Date.now() }, true); }
  if (player && at?.t >= player.start && at.t <= player.end) return player.seek((at.t - player.start) / 1000);
  if (tool === 'select' && at) return select(page, [at.id]);
  if (tool === 'select' && copied) { const r = $('stage').getBoundingClientRect(), spot = h('i', { style: { position: 'fixed', left: e.clientX + 'px', top: e.clientY - r.top + 'px' } }); document.body.append(spot); menu(spot, [['paste', 'Paste here', () => paste(page, x, y)]]); spot.remove(); }
}
function openText(page, it, fresh) {
  finishText(); clearSel();
  const ta = h('textarea', { value: it.text, spellcheck: true, 'aria-label': 'Text' }); box = { page, it, ta, fresh, set: { c: it.c, size: it.size, b: it.b } };
  Object.assign(prefs.text, box.set); stage.append(ta); ta.oninput = sizeBox; sizeBox(); options(); draw(); ta.focus({ preventScroll: true });
}
function sizeBox() {
  const { ta, it, set } = box, s = ta.style; s.width = it.w + 'px'; s.font = K.fontOf({ ...set }); s.lineHeight = K.LINE; s.color = K.inkOn(set.c, box.page.paper);
  s.height = '0'; s.height = Math.max(ta.scrollHeight, set.size * K.LINE) + 'px'; placeBox();
}
function placeBox() { const [x, y] = onScreen(box.page, box.it.x, box.it.y); box.ta.style.transform = `translate(${x}px,${y}px) scale(${view.s})`; }
function finishText() {
  if (!box) return; const { page, it, ta, set } = box; box = null; ta.remove();
  const n = { ...it, ...set, text: ta.value.trimEnd() }; n.h = K.wrap(bx, n).length * n.size * K.LINE;
  const rest = page.items.filter((i) => i.id !== it.id), old = page.items.find((i) => i.id === it.id);
  if (!n.text) { if (old) setItems([[page, rest]]); } else if (!old) setItems([[page, [...page.items, n]]]); else if (old.text !== n.text || old.size !== n.size || old.c !== n.c || old.b !== n.b) setItems([[page, page.items.map((i) => i.id === n.id ? n : i)]]);
  draw(); options();
}

// ---------- Tape: covers an answer until it is tapped ----------
function swapItem(page, it, o) { page.items = page.items.map((i) => i.id === it.id ? { ...i, ...o } : i); mark(page); draw(); } // not worth an undo step
const tapes = () => list().flatMap((page) => page.items.filter((i) => i.tool === 'tape').map((it) => ({ page, it })));
function coverAll(open) { for (const p of list()) if (p.items.some((i) => i.tool === 'tape' && !!i.open !== open)) { p.items = p.items.map((i) => i.tool === 'tape' ? { ...i, open } : i); mark(p); } draw(); }
const DAY = 864e5, GAPS = [0, 1, 3, 7, 16, 35, 90];
// Study: each tape is a card. Known ones come back after longer and longer gaps
async function study() {
  finishText(); clearSel(); const all = tapes(); if (!all.length) return toast('Cover some answers with the Tape tool first. Each tape becomes a card.');
  let q = all.filter((c) => (c.it.due || 0) <= Date.now());
  if (!q.length) { const next = Math.ceil((Math.min(...all.map((c) => c.it.due)) - Date.now()) / DAY); if (!await dialog('Nothing to review today', () => h('p', {}, `The next cards are due in ${next} ${next === 1 ? 'day' : 'days'}.`), [['Close', null], ['Study all anyway', true, 'main']])) return; q = all; }
  let done = 0; const d = doc, total = q.length; q = [...q];
  while (q.length && doc === d) {
    const { page, it } = q.shift(), b = K.geom(it).box, w = Math.min(page.w, Math.max(340, b[2] - b[0] + 60)), hh = Math.min(page.h, Math.max(230, b[3] - b[1] + 60));
    const x0 = clampN((b[0] + b[2] - w) / 2, 0, page.w - w), y0 = clampN((b[1] + b[3]) / 2 - hh * 0.6, 0, page.h - hh), k = 1600 / w, c = h('canvas', { width: 1600, height: Math.round(hh * k) }), x = c.getContext('2d'), with_ = await assets(page, k);
    const show = (open) => { x.setTransform(k, 0, 0, k, -x0 * k, -y0 * k); K.drawPage(x, { ...page, items: page.items.map((i) => i.tool === 'tape' ? { ...i, open: open && i.id === it.id } : i) }, with_); if (!open) { x.strokeStyle = '#4a63ff'; x.lineWidth = 2; x.strokeRect(...[b[0], b[1], b[2] - b[0], b[3] - b[1]]); } };
    show(false);
    const r = await dialog(`Card ${done + 1} of ${total}`, (end) => {
      const foot = h('div', { className: 'foot' }), btn = (t, v, cls = '') => h('button', { className: `btn ${cls}`, onclick: () => end(v) }, t);
      const flip = () => { show(true); foot.replaceChildren(btn('Again', 'no'), btn('Got it', 'yes', 'main'), btn('Easy', 'easy')); };
      foot.append(btn('Stop', null), h('button', { className: 'btn main', onclick: flip }, 'Show answer'));
      setTimeout(() => c.closest('dialog')?.classList.add('study')); return [c, foot];
    });
    if (!r || doc !== d) return;
    const now = page.items.find((i) => i.id === it.id) || it;
    if (r === 'no') { swapItem(page, it, { lvl: 0, due: 0, open: false }); q.push({ page, it }); continue; }
    const lvl = Math.min(GAPS.length - 1, (now.lvl || 0) + (r === 'easy' ? 2 : 1)); swapItem(page, it, { lvl, due: Date.now() + GAPS[lvl] * DAY, open: false }); done++;
  }
  toast(`Done: ${total} ${total === 1 ? 'card' : 'cards'} reviewed`);
}

// ---------- Ruler ----------
let ruler = null; const rp = new Map();
function onRuler(r, x, y) { const co = Math.cos(r.a), si = Math.sin(r.a), t = (x - r.x) * co + (y - r.y) * si; return [r.x + t * co - r.off * si, r.y + t * si + r.off * co]; }
function rulerEdge(x, y, half) { // ink started just outside an edge follows that edge
  if (!ruler) return null; const n = -(x - ruler.x) * Math.sin(ruler.a) + (y - ruler.y) * Math.cos(ruler.a), t = (x - ruler.x) * Math.cos(ruler.a) + (y - ruler.y) * Math.sin(ruler.a);
  return Math.abs(t) < 800 && Math.abs(n) >= 38 && Math.abs(n) < 72 ? { ...ruler, off: Math.sign(n) * (42 + half) } : null;
}
function toggleRuler() {
  if (ruler) { ruler = null; rp.clear(); $('ruler').remove(); return; }
  ruler = { x: W / 2, y: H * 0.45, a: 0 };
  const deg = h('button', { 'aria-label': 'Ruler angle', onclick: (e) => menu(e.currentTarget, [0, 30, 45, 60, 90, 135].map((n) => ['undo', `${n}°`, () => { ruler.a = -n * Math.PI / 180; put(); }])) });
  const el = h('div', { id: 'ruler' }, deg), put = () => { el.style.transform = `translate(${ruler.x}px,${ruler.y}px) rotate(${ruler.a}rad)`; deg.textContent = ((Math.round(-ruler.a * 180 / Math.PI) % 180 + 180) % 180) + '°'; };
  el.onpointerdown = (e) => { if (e.target === deg || (e.pointerType === 'touch' && (act?.pen || performance.now() - lastPen < 350))) return; e.preventDefault(); try { el.setPointerCapture(e.pointerId); } catch { /* gone */ } rp.set(e.pointerId, [e.clientX, e.clientY]); };
  el.onpointermove = (e) => {
    if (!rp.has(e.pointerId)) return; const other = [...rp].find(([id]) => id !== e.pointerId)?.[1], was = rp.get(e.pointerId), now = [e.clientX, e.clientY]; rp.set(e.pointerId, now);
    if (!other) { ruler.x += now[0] - was[0]; ruler.y += now[1] - was[1]; } else { // turn around the finger that is still
      const r = Math.atan2(now[1] - other[1], now[0] - other[0]) - Math.atan2(was[1] - other[1], was[0] - other[0]), dx = ruler.x - other[0], dy = ruler.y - other[1];
      ruler.a += r; ruler.x = other[0] + dx * Math.cos(r) - dy * Math.sin(r); ruler.y = other[1] + dx * Math.sin(r) + dy * Math.cos(r);
    }
    ruler.x = clampN(ruler.x, 0, W); ruler.y = clampN(ruler.y, 0, H); put();
  };
  el.onpointerup = el.onpointercancel = (e) => rp.delete(e.pointerId);
  stage.append(el); put();
}

// ---------- Stickers ----------
async function saveSticker() {
  const its = picked().map((i) => ({ ...i, id: uid() })), fm = new Map();
  try {
    for (const i of its) if (i.file) { if (!fm.has(i.file)) { const f = await S.getFile(i.file), id = uid(); await S.putFile({ ...f, id, doc: 'stickers' }); fm.set(i.file, id); } i.file = fm.get(i.file); }
    await S.putFile({ id: uid(), doc: 'stickers', items: its, t: Date.now() }); toast('Saved. Find it under Insert, then Stickers.');
  } catch (e) { console.error(e); toast('The sticker could not be saved'); }
}
async function stickerBox(removing) {
  const all = (await S.stickers()).sort((a, b) => b.t - a.t), d = doc;
  const cells = await Promise.all(all.map(async (s) => {
    const b = K.unionBox(s.items), w = b[2] - b[0], hh = b[3] - b[1], k = 180 / Math.max(w, hh), c = h('canvas', { width: 200, height: 200 }), x = c.getContext('2d'), pg = { items: s.items, paper: 'white' }, { img: im } = await assets(pg, 1);
    x.translate((200 - w * k) / 2, (200 - hh * k) / 2); x.scale(k, k); x.translate(-b[0], -b[1]); s.items.forEach((i) => K.drawItem(x, i, pg, im)); return [s, c];
  }));
  const s = await dialog(removing ? 'Tap a sticker to delete it' : 'Stickers', (end) => all.length ? h('div', { className: 'stick' }, cells.map(([v, c], i) => h('button', { 'aria-label': `Sticker ${i + 1}`, onclick: () => end(v) }, c))) : h('p', {}, 'None yet. Circle anything with the Select tool, then tap the sticker button to keep it for any notebook.'), [...(all.length && !removing ? [['Delete one', 'del', 'bad']] : []), ['Close', null]]);
  if (!s || doc !== d) return; if (s === 'del') return stickerBox(true); if (removing) { await S.dropSticker(s); return stickerBox(); }
  const pg = list()[curPage()], m = local(pg, W / 2, H / 2), its = [...s.items]; its.doc = 'stickers'; paste(pg, pg.w / 2, clampN(m.y, 40, pg.h - 40), its);
}

// ---------- Selection ----------
function select(page, ids) { sel = { page, ids: new Set(ids) }; refit(); showSel(); drawLive(); }
function refit() { sel.box = K.unionBox(sel.page.items.filter((i) => sel.ids.has(i.id))); }
function clearSel() { if (!sel) return; sel = null; $('selbar').hidden = true; drawLive(); }
const picked = () => sel.page.items.filter((i) => sel.ids.has(i.id));
function showSel() {
  const b = $('selbar'), its = picked(), [x, y] = onScreen(sel.page, (sel.box[0] + sel.box[2]) / 2, sel.box[1]), [, y2] = onScreen(sel.page, 0, sel.box[3]);
  b.replaceChildren(...[its.length === 1 && its[0].k === 't' && ib('edit', 'Edit text', () => openText(sel.page, its[0])), its.some((i) => i.c) && ib('drop', 'Change colour', recolor), ib('dup', 'Duplicate', () => { copy(); paste(sel.page); }), ib('sticker', 'Save as sticker', saveSticker), ib('copy', 'Copy', () => { copy(); toast('Copied. With the select tool, tap a page to paste.'); }), ib('trash', 'Delete', removeSel)].filter(Boolean));
  b.hidden = false; const up1 = y - 90 > inset().t - 60; b.style.left = clampN(x, b.offsetWidth / 2 + 8, W - b.offsetWidth / 2 - 8) + 'px'; b.style.top = clampN(up1 ? y - 90 : y2 + 16, 62, H - 120) + 'px';
}
const removeSel = () => { const { page, ids } = sel; clearSel(); setItems([[page, page.items.filter((i) => !ids.has(i.id))]]); draw(); };
const copy = () => { copied = picked().map((i) => ({ ...i })); copied.doc = doc.id; };
async function paste(page = list()[curPage()], x, y, from) {
  const clip = from || copied; if (!clip?.length) return; const b = K.unionBox(clip), fm = new Map(), d = doc;
  if (clip.doc !== doc.id) for (const i of clip) if (i.file && !fm.has(i.file)) { const f = await S.getFile(i.file); if (!f) return toast('That picture is no longer available'); const id = uid(); await S.putFile({ ...f, id, doc: d.id }); fm.set(i.file, id); }
  if (doc !== d) return;
  const m = { dx: x === undefined ? 16 : x - (b[0] + b[2]) / 2, dy: y === undefined ? 16 : y - (b[1] + b[3]) / 2, k: 1, r: 0, cx: 0, cy: 0 };
  const its = clip.map((i) => ({ ...K.transform(i, m), id: uid(), t: Date.now(), ...(fm.has(i.file) ? { file: fm.get(i.file) } : {}) }));
  setItems([[page, [...page.items, ...its]]]); tool('select'); select(page, its.map((i) => i.id)); draw();
}
async function recolor() {
  const all = [...new Set([...prefs.pen.colors, ...prefs.hl.colors])], c = await dialog('Colour', (done) => h('div', { className: 'row' }, all.map((x) => sw(x, false, () => done(x)))));
  if (!c || !sel) return; const { page, ids } = sel; setItems([[page, page.items.map((i) => ids.has(i.id) && i.c ? { ...i, c } : i)]]); draw();
}
function grab(e) {
  const [a, b, c, d] = sel.box, S1 = (x, y) => { const p = onScreen(sel.page, x, y); return Math.hypot(p[0] - e.clientX, p[1] - e.clientY); }, m = { dx: 0, dy: 0, k: 1, r: 0, cx: (a + c) / 2, cy: (b + d) / 2 };
  if (S1((a + c) / 2, b - 26 / view.s) < 24) return { type: 'drag', mode: 'turn', m };
  for (const [x, y, px, py] of [[a, b, c, d], [c, b, a, d], [a, d, c, b], [c, d, a, b]]) if (S1(x, y) < 22) return { type: 'drag', mode: 'size', m: { ...m, cx: px, cy: py } };
  const q = local(sel.page, e.clientX, e.clientY); if (q.x > a && q.x < c && q.y > b && q.y < d) return { type: 'drag', mode: 'move', m };
}
function dragTo(e) {
  const m = act.m, p = local(sel.page, act.sx, act.sy), q = local(sel.page, e.clientX, e.clientY);
  if (act.mode === 'move') { m.dx = q.x - p.x; m.dy = q.y - p.y; }
  if (act.mode === 'size') m.k = clampN(Math.hypot(q.x - m.cx, q.y - m.cy) / Math.max(1, Math.hypot(p.x - m.cx, p.y - m.cy)), 0.05, 20);
  if (act.mode === 'turn') { let r = Math.atan2(q.y - m.cy, q.x - m.cx) - Math.atan2(p.y - m.cy, p.x - m.cx); const n = Math.round(r / (Math.PI / 4)) * Math.PI / 4; if (Math.abs(r - n) < 0.05) r = n; m.r = r; }
}
function drop(a) {
  const { m } = a, { page, ids } = sel;
  if (m.dx || m.dy || m.k !== 1 || m.r) {
    const cx = (sel.box[0] + sel.box[2]) / 2 + m.dx, cy = (sel.box[1] + sel.box[3]) / 2 + m.dy, [sx, sy] = onScreen(page, cx, cy), to = a.mode === 'move' ? toPage(sx, sy).page : page;
    if (to === page) { setItems([[page, page.items.map((i) => ids.has(i.id) ? K.transform(i, m) : i)]]); } else { // dropped on another page
      const o = local(to, ...onScreen(page, 0, 0)), n = { ...m, dx: m.dx + o.x, dy: m.dy + o.y };
      setItems([[page, page.items.filter((i) => !ids.has(i.id))], [to, [...to.items, ...picked().map((i) => K.transform(i, n))]]]); sel.page = to;
    }
    refit();
  }
  draw(); showSel();
}

// ---------- Bars ----------
const TOOLS = [['pen', 'Pen', 'p'], ['hl', 'Highlighter', 'h'], ['eraser', 'Eraser', 'e'], ['tape', 'Tape', 'a'], ['select', 'Select', 's'], ['shape', 'Shapes', 'r'], ['text', 'Text', 't'], ['laser', 'Laser pointer', 'l'], ['hand', 'Move page', 'm']];
function tool(t) { finishText(); if (t !== 'select') clearSel(); prefs.tool = t; savePrefs(); bar(); options(); }
let bUndo, bRedo;
function top() {
  bUndo = ib('undo', 'Undo', doUndo); bRedo = ib('redo', 'Redo', doRedo);
  $('top').replaceChildren(ib('back', 'Back to notes', () => { location.hash = ''; }), h('button', { className: 'name', title: 'Rename', onclick: async () => { const t = await ask('Rename', doc.title); if (t) { doc.title = t; mark(); top(); } } }, doc.title), bUndo, bRedo, h('span', { className: 'sp' }),
    ib('image', 'Insert', (e) => menu(e.currentTarget, [['image', 'Picture', () => addImage()], ['camera', 'Take a photo', () => addImage({ capture: 'environment' })], ['file', 'Pages from a PDF', addPdf], ['sticker', 'Stickers', () => stickerBox()], copied && ['paste', 'Paste', () => paste()]].filter(Boolean))),
    ib('mic', 'Record sound', (e) => audioMenu(e.currentTarget)), ib('plus', 'Add page', () => addPage(), { className: 'ib wide' }), ib('pages', 'All pages', () => { $('pages').hidden = !$('pages').hidden; panel(); }), ib('more', 'More', (e) => moreMenu(e.currentTarget)));
  bar();
}
function bar() {
  if (!doc) return; if (bUndo) { bUndo.disabled = !undo.length; bRedo.disabled = !redo.length; }
  $('tools').replaceChildren(...TOOLS.map(([k, n, key]) => ib(k, `${n} (${key.toUpperCase()})`, () => tool(k), { 'aria-pressed': String(prefs.tool === k) })));
}
const sw = (c, on, onclick) => h('button', { className: 'sw', 'aria-label': `Colour ${c}`, 'aria-pressed': String(on), style: { '--c': c }, onclick }, h('i'));
const seg = (t, on, onclick) => h('button', { className: 'seg', 'aria-pressed': String(on), onclick }, t), sep = () => h('span', { className: 'sep' });
function options() {
  if (!doc) return; const o = $('opts'), re = () => { savePrefs(); options(); }, out = [], t = box ? 'text' : prefs.tool;
  // Tap the chosen colour again to change it
  const colors = (p, pal) => pal.map((c, i) => sw(c, p.c === c, () => { if (p.c !== c) { p.c = c; return re(); } const n = h('input', { type: 'color', value: c }); n.onchange = () => { pal[i] = p.c = n.value; re(); }; n.click(); }));
  const widths = (p, ws, k) => ws.map((w) => h('button', { className: 'ib wd', title: `Thickness ${w}`, 'aria-label': `Thickness ${w}`, 'aria-pressed': String(p.w === w), onclick: () => { p.w = w; re(); } }, h('i', { style: { '--s': clampN(w * k, 3, 26) + 'px' } })));
  if (t === 'pen' || t === 'shape') { const p = prefs.pen; if (t === 'pen') out.push(...[['ball', 'Ball'], ['fountain', 'Fountain'], ['brush', 'Brush'], ['pencil', 'Pencil']].map(([k, n]) => seg(n, p.style === k, () => { p.style = k; re(); })), sep()); out.push(...colors(p, p.colors), sep(), ...widths(p, [0.8, 1.4, 2.2, 3.6, 6], 2.6)); }
  if (t === 'hl') out.push(...colors(prefs.hl, prefs.hl.colors), sep(), ...widths(prefs.hl, [8, 14, 22], 1.1));
  if (t === 'tape') out.push(...colors(prefs.tape, prefs.tape.colors), sep(), ...widths(prefs.tape, [16, 24, 40], 0.6), sep(), seg('Cover all', false, () => coverAll(false)), seg('Show all', false, () => coverAll(true)), seg('Study', false, study));
  if (t === 'eraser') out.push(...[['stroke', 'Whole stroke'], ['part', 'Precise']].map(([k, n]) => seg(n, prefs.eraser.mode === k, () => { prefs.eraser.mode = k; re(); })), sep(), ...widths(prefs.eraser, [5, 10, 20], 1.2), sep(), seg('Highlighter only', !!prefs.eraser.hl, () => { prefs.eraser.hl = !prefs.eraser.hl; re(); }), seg('Clear page', false, clearPage));
  if (t === 'text') {
    const p = box ? box.set : prefs.text, keep = (e) => e.preventDefault(), ch = (f) => () => { f(); Object.assign(prefs.text, p); if (box) sizeBox(); re(); };
    out.push(...prefs.pen.colors.map((c) => sw(c, p.c === c, ch(() => { p.c = c; }))), sep(), seg('A−', false, ch(() => { p.size = Math.max(6, Math.round(p.size - 2)); })), h('span', {}, String(Math.round(p.size))), seg('A+', false, ch(() => { p.size = Math.min(120, Math.round(p.size + 2)); })), seg('Bold', p.b, ch(() => { p.b = !p.b; })));
    if (box) out.push(sep(), seg('Done', true, finishText)); out.forEach((b) => b.addEventListener('pointerdown', keep)); // keeps the keyboard open
  }
  if (t === 'pen' || t === 'hl') out.push(sep(), seg('Ruler', !!ruler, () => { toggleRuler(); re(); }));
  if (t === 'pen') out.push(seg('Scribble erases', prefs.scribble, () => { prefs.scribble = !prefs.scribble; re(); }));
  if (t !== 'laser' && t !== 'hand' && t !== 'text') out.push(...(out.length ? [sep()] : []), seg('Finger draws', prefs.finger, () => { prefs.finger = !prefs.finger; prefs.fingerSet = true; re(); }));
  o.replaceChildren(...out);
}
async function clearPage() { const p = list()[curPage()]; if (p.items.length) { setItems([[p, []]]); draw(); toast('Page cleared. Undo brings it back.'); } }
function moreMenu(at) {
  menu(at, [['share', 'Export notebook as PDF', () => toPdf(list(), doc.title)], ['file', 'Export this page as PDF', () => toPdf([list()[curPage()]], `${doc.title} p${curPage() + 1}`)], ['image', 'Export this page as picture', toPng], null,
    ['cards', 'Study tape cards', study], ['paper', 'Change paper', changePaper], ['fit', 'Fit to width', () => { const c = curPage(); view.s = fitScale(); goPage(c); }], ['full', 'Full screen', () => document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen?.().catch(() => {})]]);
}
async function toPdf(ps, title) {
  finishText(); try { deliver(await exportPdf(title, ps, (i, n) => toast(`Making the PDF: page ${i} of ${n}`)), safeName(title) + '.pdf'); } catch (e) { console.error(e); toast('The PDF could not be made.'); }
}
async function toPng() {
  finishText(); const i = curPage(), p = list()[i], k = 2.5, c = h('canvas', { width: Math.round(p.w * k), height: Math.round(p.h * k) }), x = c.getContext('2d');
  try {
    const with_ = await assets(p, k); x.scale(k, k); K.drawPage(x, p, with_); deliver(await new Promise((ok) => c.toBlob(ok, 'image/png')), `${safeName(doc.title)} p${i + 1}.png`);
  } catch (e) { console.error(e); toast('The picture could not be made.'); }
}
async function changePaper() {
  const p = list()[curPage()]; if (p.bg) return toast('This page is a PDF, so its paper stays as it is');
  const o = { tpl: p.tpl, paper: p.paper }, r = await dialog('Change paper', () => paperPicker(o), [['Cancel', null], ['All pages', 2], ['This page', 1, 'main']]); if (!r) return;
  const ps = (r === 2 ? list() : [p]).filter((x) => !x.bg), old = ps.map((x) => ({ tpl: x.tpl, paper: x.paper }));
  push(() => { ps.forEach((x) => { Object.assign(x, o); mark(x); }); draw(); }, () => { ps.forEach((x, i) => { Object.assign(x, old[i]); mark(x); }); draw(); });
}

// ---------- Pages ----------
function insert(news, at) { news.forEach((p) => pages.set(p.id, p)); const ids = [...doc.pages]; ids.splice(at, 0, ...news.map((p) => p.id)); setPages(ids); goPage(at); }
function addPage(at = curPage() + 1) { finishText(); const l = list()[Math.max(0, at - 1)]; insert([S.newPage(doc.id, l.bg ? { w: l.w, h: l.h, tpl: 'blank' } : { w: l.w, h: l.h, tpl: l.tpl, paper: l.paper })], at); }
$('addend').onclick = () => addPage(doc.pages.length);
async function addPdf() {
  const f = await pickFile('application/pdf'), d = doc; if (!f || !d) return; toast('Opening the PDF…');
  try { const r = await pagesFromPdf(d.id, new Blob([await f.arrayBuffer()], { type: 'application/pdf' }), f.name); await S.putFile(r.file); if (doc === d) insert(r.pages, curPage() + 1); } catch (e) { console.error(e); toast(e.message); }
}
async function addImage(props, given) {
  const f = given || await pickFile('image/*', props), d = doc; if (!f || !d) return;
  try {
    const b = await createImageBitmap(f), k = Math.min(1, 2400 / Math.max(b.width, b.height)), c = h('canvas', { width: Math.round(b.width * k), height: Math.round(b.height * k) }); c.getContext('2d').drawImage(b, 0, 0, c.width, c.height);
    const blob = await new Promise((ok) => c.toBlob(ok, f.type === 'image/png' ? 'image/png' : 'image/jpeg', 0.88)), id = uid(); await S.putFile({ id, doc: d.id, name: f.name || 'Picture', blob }); if (doc !== d) return;
    const p = list()[curPage()], w = Math.min(p.w * 0.6, c.width), hh = w * c.height / c.width, z = Math.min(1, p.h * 0.7 / hh), mid = local(p, W / 2, H / 2);
    const it = { id: uid(), k: 'i', file: id, w: w * z, h: hh * z, x: (p.w - w * z) / 2, y: clampN(mid.y - hh * z / 2, 10, p.h - hh * z - 10), r: 0, t: Date.now() };
    imgs.set(id, await createImageBitmap(blob)); setItems([[p, [...p.items, it]]]); tool('select'); select(p, [it.id]); draw();
  } catch (e) { console.error(e); toast('That picture could not be opened'); }
}
let seen;
const stale = new Set(); let staleT;
function thumbStale(p) { if ($('pages').hidden) return; stale.add(p.id); clearTimeout(staleT); staleT = setTimeout(() => { for (const id of stale) { const c = $('pages').querySelector(`[data-id="${id}"]`); if (c) miniature(c); } stale.clear(); }, 400); }
async function miniature(c) {
  const p = pages.get(c.dataset.id); if (!p) return; const k = 320 / p.w, d = doc; const bg = p.bg && (pdfs.get(p.id)?.bmp || await pdfBitmap(p, k).catch(() => null)); if (doc !== d) return;
  c.width = 320; c.height = Math.round(320 * p.h / p.w); const x = c.getContext('2d'); x.scale(k, k); K.drawPage(x, p, { img, pdf: () => bg });
}
function panel() {
  const a = $('pages'); seen?.disconnect(); if (a.hidden || !doc) return a.replaceChildren();
  seen = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { seen.unobserve(e.target); miniature(e.target); } }), { root: a, rootMargin: '300px' });
  const y = a.scrollTop, swap = (i, j) => { const ids = [...doc.pages]; [ids[i], ids[j]] = [ids[j], ids[i]]; setPages(ids); };
  const marks = list().map((p, i) => [p, i]).filter(([p]) => p.mark);
  a.replaceChildren(...(marks.length ? [h('div', { className: 'marks' }, marks.map(([p, i]) => h('button', { onclick: () => { goPage(i); if (phone()) { a.hidden = true; panel(); } } }, `★ ${p.mark}`)))] : []), ...list().map((p, i) => {
    const c = h('canvas', { width: 32, height: Math.round(32 * p.h / p.w), 'data-id': p.id }); seen.observe(c);
    return h('div', { className: 'pg' }, h('button', { 'aria-label': `Go to page ${i + 1}`, onclick: () => { goPage(i); if (phone()) { a.hidden = true; panel(); } } }, c), h('div', { className: 'row' }, (p.mark ? '★ ' : '') + (i + 1), ib('more', `Options for page ${i + 1}`, (e) => menu(e.currentTarget, [
      i > 0 && ['up', 'Move up', () => swap(i, i - 1)], i < doc.pages.length - 1 && ['down', 'Move down', () => swap(i, i + 1)], ['plus', 'Add page after', () => addPage(i + 1)], ['mark', p.mark ? 'Remove bookmark' : 'Bookmark', async () => { const t = p.mark ? '' : await ask('Bookmark name', `Page ${i + 1}`); if (t === null) return; p.mark = t; mark(p); panel(); }],
      ['dup', 'Duplicate', () => insert([{ ...p, id: uid(), mark: '', items: p.items.map((x) => ({ ...x, id: uid() })) }], i + 1)], doc.pages.length > 1 && ['trash', 'Delete page', () => { clearSel(); setPages(doc.pages.filter((x) => x !== p.id)); toast('Page deleted. Undo brings it back.'); }, 1]].filter(Boolean)))));
  })); a.scrollTop = y; markPanel();
}
function markPanel() { const c = curPage(); $('pages').querySelectorAll('.pg').forEach((e, i) => e.classList.toggle('on', i === c)); }

// ---------- Recording. Ink remembers when it was written, so playback can follow it ----------
const clock = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
function audioMenu(at) {
  if (rec) return stopRec(); menu(at, [['mic', 'New recording', startRec], ...(doc.recs.length ? [null] : []), ...doc.recs.map((r) => ['play', `${r.name} (${clock(r.dur)})`, () => play(r)])]);
}
async function startRec() {
  const d = doc; let stream; closePlayer();
  try { stream = await navigator.mediaDevices.getUserMedia({ audio: true }); } catch { return toast('The microphone is blocked. Allow it in the browser settings for this app.'); }
  if (doc !== d) return stream.getTracks().forEach((t) => t.stop());
  const m = new MediaRecorder(stream), parts = [], r = { id: uid(), file: uid(), start: Date.now(), dur: 0, name: `Recording ${doc.recs.length + 1}` }; let n = 0, lock = null;
  const keep = () => { r.dur = (Date.now() - r.start) / 1000; return S.putFile({ id: r.file, doc: d.id, name: r.name, blob: new Blob(parts, { type: m.mimeType }) }).then(() => { if (!d.recs.includes(r)) d.recs = [...d.recs, r]; if (doc === d) mark(); }); };
  navigator.wakeLock?.request('screen').then((l) => { if (m.state === 'inactive') l.release(); else lock = l; }, () => {});
  const done = new Promise((ok) => {
    m.ondataavailable = (e) => { if (e.data.size) parts.push(e.data); if (++n % 10 === 0 && m.state !== 'inactive') keep().catch(() => toast('The recording may not be saving: check free space')); };
    m.onstop = () => { stream.getTracks().forEach((t) => t.stop()); lock?.release(); keep().catch(() => toast('The recording could not be saved')).then(ok); };
  });
  m.start(1000); rec = { m, done, tick: setInterval(() => { const t = $('audio').querySelector('.tm'); if (t) t.textContent = clock((Date.now() - r.start) / 1000); }, 500) };
  $('audio').hidden = false; $('audio').replaceChildren(h('span', { className: 'rec' }, icon('mic')), h('b', {}, 'Recording'), h('span', { className: 'tm' }, '0:00'), h('span', { style: { flex: 1 } }), h('button', { className: 'btn', onclick: stopRec }, 'Stop'));
}
async function stopRec() { if (!rec) return; const r = rec; rec = null; clearInterval(r.tick); if (r.m.state !== 'inactive') r.m.stop(); $('audio').hidden = true; await r.done; }
async function play(r) {
  closePlayer(); const f = await S.getFile(r.file); if (!f) return toast('This recording is missing'); const d = doc;
  const a = new Audio(URL.createObjectURL(f.blob)); a.preload = 'auto';
  // Browser recordings carry no length. Jumping far ahead makes the player work it out, so seeking works
  await new Promise((ok) => { a.onloadedmetadata = () => { if (a.duration !== Infinity) return ok(); a.ontimeupdate = () => { a.ontimeupdate = null; a.currentTime = 0; ok(); }; a.currentTime = 1e101; }; a.onerror = ok; setTimeout(ok, 3000); });
  if (doc !== d) return URL.revokeObjectURL(a.src);
  const len = () => Number.isFinite(a.duration) && a.duration ? a.duration : r.dur, bar1 = h('input', { type: 'range', min: 0, max: len(), step: 0.1, value: 0, 'aria-label': 'Position' }), tm = h('span', { className: 'tm' }), b = ib('pause', 'Play or pause', () => { a.paused ? start() : a.pause(); }), rates = [1, 1.5, 2, 0.75], sp = seg('1×', false, () => { const n = rates[(rates.indexOf(a.playbackRate) + 1) % rates.length]; a.playbackRate = n; sp.textContent = n + '×'; });
  const start = () => { if (a.ended) a.currentTime = 0; player.on = true; a.play().catch(() => toast('This recording could not be played')); };
  const show = () => { bar1.value = a.currentTime; tm.textContent = `${clock(a.currentTime)} / ${clock(len())}`; }; let last = 0;
  player = { a, r, on: true, start: r.start, end: r.start + len() * 1000, now: () => r.start + a.currentTime * 1000, seek: (s) => { a.currentTime = s; start(); } };
  a.ontimeupdate = () => { show(); if (Date.now() - last > 200) { last = Date.now(); draw(); } }; a.onplay = a.onpause = () => b.replaceChildren(icon(a.paused ? 'play' : 'pause')); a.onended = () => { player && (player.on = false); draw(); };
  bar1.oninput = () => { a.currentTime = +bar1.value; player.on = true; show(); draw(); };
  $('audio').hidden = false; $('audio').replaceChildren(b, bar1, tm, sp, ib('more', 'Recording options', (e) => menu(e.currentTarget, [
    ['edit', 'Rename', async () => { const t = await ask('Rename', r.name); if (t && doc === d) { doc.recs = doc.recs.map((x) => x.id === r.id ? { ...x, name: t } : x); mark(); } }], ['save', 'Save sound file', () => download(f.blob, `${safeName(r.name)}.${/mp4/.test(f.blob.type) ? 'm4a' : 'webm'}`)],
    ['trash', 'Delete recording', async () => { if (await confirmBox('Delete recording?', 'This can\'t be undone.', 'Delete', 1) && doc === d) { closePlayer(); doc.recs = doc.recs.filter((x) => x.id !== r.id); mark(); } }, 1]])), ib('x', 'Close player', closePlayer)); show(); start();
}
function closePlayer() { if (!player) return; player.a.pause(); URL.revokeObjectURL(player.a.src); player = null; $('audio').hidden = true; draw(); }

// ---------- Keyboard ----------
addEventListener('keydown', (e) => {
  if (!doc || document.querySelector('dialog[open]') || /INPUT|TEXTAREA/.test(e.target.tagName)) { if (box && e.key === 'Escape') finishText(); return; }
  const k = e.key.toLowerCase();
  if (e.ctrlKey || e.metaKey) {
    if (k === 'z') { e.preventDefault(); e.shiftKey ? doRedo() : doUndo(); } if (k === 'y') { e.preventDefault(); doRedo(); }
    if ((k === 'c' || k === 'x') && sel) { copy(); if (k === 'x') removeSel(); navigator.clipboard?.writeText('').catch(() => {}); } return;
  }
  if ((k === 'delete' || k === 'backspace') && sel) return removeSel(); if (k === 'escape') return clearSel();
  if (k === 'pagedown' || k === 'pageup') return goPage(clampN(curPage() + (k === 'pagedown' ? 1 : -1), 0, doc.pages.length - 1));
  const t = !e.altKey && TOOLS.find((x) => x[2] === k); if (t) tool(t[0]);
});
addEventListener('paste', (e) => { if (!doc || /INPUT|TEXTAREA/.test(e.target.tagName)) return; const f = [...(e.clipboardData?.files || [])].find((x) => x.type.startsWith('image/')); f ? addImage(null, f) : paste(); });

// ---------- Open and close ----------
export async function openEditor(d) {
  // One window at a time per notebook, or two copies would overwrite each other
  if (navigator.locks) {
    const got = await new Promise((ok) => { navigator.locks.request('likho-' + d.id, { ifAvailable: true }, (l) => { if (!l) return ok(false); return new Promise((free) => { release = free; ok(true); }); }); });
    if (!got) { toast('This notebook is open in another window'); return false; }
  }
  const rows = new Map((await S.pagesOf(d.id)).map((p) => [p.id, p])); d.pages = d.pages.filter((id) => rows.has(id));
  if (!d.pages.length) { const p = S.newPage(d.id); rows.set(p.id, p); d.pages = [p.id]; await S.saveAll(d, [p]); }
  // Clear out pages and files that nothing uses any more
  const usedP = new Set(d.pages), gone = [...rows.keys()].filter((id) => !usedP.has(id)); gone.forEach((id) => rows.delete(id));
  const used = new Set(d.recs.map((r) => r.file)); for (const p of rows.values()) { if (p.bg) used.add(p.bg.file); p.items.forEach((i) => i.file && used.add(i.file)); }
  await S.tx(['pages', 'files'], 'readwrite', (p, f) => { gone.forEach((id) => p.delete(id)); f.index('doc').getAllKeys(d.id).onsuccess = (e) => e.target.result.forEach((id) => { if (!used.has(id)) f.delete(id); }); });
  doc = d; pages = rows; undo = []; redo = []; dirty.clear(); docDirty = false; act = sel = box = null; touches.clear(); lastNo = '';
  stageColor = getComputedStyle(document.body).getPropertyValue('--stage').trim();
  lx ||= live.getContext('2d', { desynchronized: !!prefs.fast });
  document.title = d.title; $('editor').hidden = false; $('pages').hidden = true; $('audio').hidden = true; W = 0; layout(); top(); options(); resize(); view.s = fitScale(); goPage(clampN(d.last || 0, 0, d.pages.length - 1));
  return true;
}
export async function closeEditor() {
  if (!doc) return; finishText(); clearSel(); closePlayer(); $('editor').hidden = true; await stopRec(); cancelAnimationFrame(fling); act = null;
  const last = curPage(), d = doc; await save(); await saving;
  const thumb = await makeThumb(d, list()[0]).catch(() => null); await S.putDoc({ ...d, last, thumb }).catch(console.error);
  if (ruler) toggleRuler(); doc = null; pages.clear(); imgs.clear(); pdfs.clear(); closePdfs(); document.title = 'Likho: handwritten notes'; $('editor').hidden = true; if (document.fullscreenElement) document.exitFullscreen().catch(() => {}); release?.(); release = null;
}
