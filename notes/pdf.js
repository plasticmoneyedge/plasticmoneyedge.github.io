// PDF in (pdf.js) and out (pdf-lib). Both load only when needed.
import { uid, newPage, getFile } from './store.js';
import { PAPERS, template, geom, inkOn, drawText } from './ink.js';
const here = (p) => new URL(p, import.meta.url).href;

let lib; const open = new Map();
async function pdfjs() {
  lib ||= import('./lib/pdf.min.mjs').then((m) => { m.GlobalWorkerOptions.workerSrc = here('lib/pdf.worker.min.mjs'); return m; });
  return lib;
}
const load = async (blob) => (await pdfjs()).getDocument({ data: await blob.arrayBuffer(), isEvalSupported: false, standardFontDataUrl: here('lib/fonts/') }).promise;
export function openPdf(fileId) {
  if (!open.has(fileId)) {
    const p = getFile(fileId).then((x) => load(x.blob)); open.set(fileId, p); p.catch(() => open.delete(fileId));
  }
  return open.get(fileId);
}
export function closePdfs() { for (const p of open.values()) p.then((d) => d.destroy(), () => {}); open.clear(); }

export async function pagesFromPdf(docId, blob, name) {
  let pdf;
  try { pdf = await load(blob); } catch (e) { throw new Error(e?.name === 'PasswordException' ? 'This PDF has a password. Remove the password first.' : 'This PDF could not be opened.'); }
  const file = { id: uid(), doc: docId, name, blob }, pages = [];
  for (let i = 1; i <= pdf.numPages; i++) {
    const v = (await pdf.getPage(i)).getViewport({ scale: 1 });
    pages.push(newPage(docId, { w: Math.round(v.width * 100) / 100, h: Math.round(v.height * 100) / 100, tpl: 'blank', bg: { file: file.id, n: i } }));
  }
  pdf.destroy();
  return { file, pages };
}
export async function pdfBitmap(page, scale) {
  const pg = await (await openPdf(page.bg.file)).getPage(page.bg.n);
  const s = Math.min(scale, 4096 / Math.max(page.w, page.h)), viewport = pg.getViewport({ scale: s });
  const c = document.createElement('canvas'); c.width = Math.round(viewport.width); c.height = Math.round(viewport.height);
  await pg.render({ canvasContext: c.getContext('2d'), viewport }).promise;
  return c;
}

const toBytes = (canvas, type) => new Promise((ok) => canvas.toBlob(async (b) => ok(await b.arrayBuffer()), type, 0.9));
export async function exportPdf(title, pages, progress) {
  const L = await import('./lib/pdf-lib.mjs'), out = await L.PDFDocument.create(), src = new Map(), imgs = new Map();
  const col = (h) => { const n = parseInt(h.slice(1), 16); return L.rgb((n >> 16) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255); };
  out.setTitle(title);
  const original = async (id) => { // null when it can't be reused as it is (locked, say)
    if (!src.has(id)) src.set(id, await L.PDFDocument.load(await (await getFile(id)).blob.arrayBuffer()).catch(() => null));
    return src.get(id);
  };
  for (const [i, page] of pages.entries()) {
    progress?.(i + 1, pages.length);
    let pg; const { w, h } = page;
    if (page.bg) {
      const s = await original(page.bg.file), o = s?.getPage(page.bg.n - 1), b = o?.getCropBox();
      if (o && o.getRotation().angle % 360 === 0 && !b.x && !b.y && Math.abs(b.width - w) < 1 && Math.abs(b.height - h) < 1) pg = out.addPage((await out.copyPages(s, [page.bg.n - 1]))[0]);
      else { pg = out.addPage([w, h]); pg.drawImage(await out.embedJpg(await toBytes(await pdfBitmap(page, 2.5), 'image/jpeg')), { x: 0, y: 0, width: w, height: h }); }
    } else {
      pg = out.addPage([w, h]); const P = PAPERS[page.paper];
      pg.drawRectangle({ x: 0, y: 0, width: w, height: h, color: col(P.bg) });
      for (const t of template(page.tpl, w, h)) pg.drawSvgPath(t.d, { x: 0, y: h, borderColor: col(P[t.kind]), borderWidth: t.lw, borderLineCap: L.LineCapStyle.Round });
    }
    pg.pushOperators(L.setLineJoin(L.LineJoinStyle.Round));
    for (const it of page.items) {
      const c = it.c && col(inkOn(it.c, page.paper));
      if (it.k === 's') {
        const g = geom(it), hl = it.tool === 'hl', tape = it.tool === 'tape'; if (tape && it.open) continue;
        pg.drawSvgPath(g.d, { x: 0, y: h, ...(g.u ? { borderColor: c, borderWidth: it.w, borderLineCap: tape ? L.LineCapStyle.Butt : L.LineCapStyle.Round, borderOpacity: hl ? 0.38 : 1 } : { color: c, opacity: it.tool === 'pencil' ? 0.65 : 1 }), ...(hl && page.paper !== 'dark' ? { blendMode: L.BlendMode.Multiply } : {}) });
        continue;
      }
      let im;
      if (it.k === 't') { // drawn as a picture so every language comes out right
        if (!it.text.trim()) continue;
        const cv = document.createElement('canvas'), x = cv.getContext('2d'), z = Math.min(4, 4000 / Math.max(it.w, it.h)); cv.width = Math.ceil(it.w * z); cv.height = Math.ceil(it.h * z); x.scale(z, z);
        drawText(x, it, inkOn(it.c, page.paper)); im = await out.embedPng(await toBytes(cv, 'image/png'));
      } else {
        if (!imgs.has(it.file)) { const b = (await getFile(it.file)).blob, d = await b.arrayBuffer(); imgs.set(it.file, b.type === 'image/png' ? await out.embedPng(d) : await out.embedJpg(d)); }
        im = imgs.get(it.file);
      }
      const r = -(it.r || 0), co = Math.cos(r), si = Math.sin(r), cx = it.x + it.w / 2, cy = h - it.y - it.h / 2;
      pg.drawImage(im, { x: cx - it.w / 2 * co + it.h / 2 * si, y: cy - it.w / 2 * si - it.h / 2 * co, width: it.w, height: it.h, rotate: L.radians(r) });
    }
  }
  return new Blob([await out.save()], { type: 'application/pdf' });
}
