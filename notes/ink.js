// Ink geometry, shape snapping, paper templates and page drawing. No DOM, no storage.
export const BLACK = '#1c1c1e';
const f = (n) => Math.round(n * 100) / 100;
const TAU = Math.PI * 2;

// ---------- Strokes. Points are a flat Float32Array: x, y, pressure ----------
const radius = (s, pr) => s.tool === 'brush' ? s.w * (0.12 + 1.5 * Math.pow(pr, 1.4)) / 2 * 1.3 : s.w * (0.45 + 1.1 * pr) / 2;
export const uniform = (s) => s.u || s.tool === 'tape' || s.tool === 'ball' || s.tool === 'hl';

function linePath(s) {
  const p = s.p, n = p.length / 3;
  let d = `M${f(p[0])} ${f(p[1])}`;
  if (n === 1) return d + `L${f(p[0]) + 0.01} ${f(p[1])}`;
  if (s.g || n === 2) { for (let i = 1; i < n; i++) d += `L${f(p[i * 3])} ${f(p[i * 3 + 1])}`; return s.z ? d + 'Z' : d; }
  for (let i = 1; i < n - 1; i++) {
    const x = p[i * 3], y = p[i * 3 + 1];
    d += `Q${f(x)} ${f(y)} ${f((x + p[i * 3 + 3]) / 2)} ${f((y + p[i * 3 + 4]) / 2)}`;
  }
  return d + `L${f(p[n * 3 - 3])} ${f(p[n * 3 - 2])}`;
}

// Variable width: a ribbon with round ends, split at sharp corners so every piece winds the same way
function ribbonPath(s) {
  const P = [];
  for (let i = 0; i < s.p.length; i += 3) {
    const x = s.p[i], y = s.p[i + 1], r = Math.max(0.12, radius(s, s.p[i + 2])), q = P[P.length - 1];
    if (q && Math.hypot(x - q.x, y - q.y) < 0.05) { q.r = Math.max(q.r, r); continue; }
    P.push({ x, y, r });
  }
  const dot = (c) => `M${f(c.x - c.r)} ${f(c.y)}A${f(c.r)} ${f(c.r)} 0 1 1 ${f(c.x + c.r)} ${f(c.y)}A${f(c.r)} ${f(c.r)} 0 1 1 ${f(c.x - c.r)} ${f(c.y)}Z`;
  if (P.length === 1) return dot(P[0]);
  const dir = [];
  for (let i = 0; i < P.length - 1; i++) { const dx = P[i + 1].x - P[i].x, dy = P[i + 1].y - P[i].y, l = Math.hypot(dx, dy); dir.push([dx / l, dy / l]); }
  let out = '', from = 0;
  const side = (pts) => {
    let d = '';
    for (let i = 1; i < pts.length - 1; i++) d += `Q${f(pts[i][0])} ${f(pts[i][1])} ${f((pts[i][0] + pts[i + 1][0]) / 2)} ${f((pts[i][1] + pts[i + 1][1]) / 2)}`;
    const e = pts[pts.length - 1];
    return d + `L${f(e[0])} ${f(e[1])}`;
  };
  const piece = (a, b) => {
    const L = [], R = [];
    for (let i = a; i <= b; i++) {
      const u = dir[Math.max(a, i - 1)], v = dir[Math.min(b - 1, i)];
      let nx = u[0] + v[0], ny = u[1] + v[1]; const l = Math.hypot(nx, ny) || 1; nx /= l; ny /= l;
      const { x, y, r } = P[i];
      L.push([x + ny * r, y - nx * r]); R.push([x - ny * r, y + nx * r]);
    }
    R.reverse();
    const ra = f(P[a].r), rb = f(P[b].r);
    out += `M${f(L[0][0])} ${f(L[0][1])}${side(L)}A${rb} ${rb} 0 0 1 ${f(R[0][0])} ${f(R[0][1])}${side(R)}A${ra} ${ra} 0 0 1 ${f(L[0][0])} ${f(L[0][1])}Z`;
  };
  for (let i = 1; i < P.length - 1; i++) {
    if (dir[i - 1][0] * dir[i][0] + dir[i - 1][1] * dir[i][1] < 0.72) { piece(from, i); from = i; }
  }
  piece(from, P.length - 1);
  return out;
}

const cache = new WeakMap(); // items never change in place, so this can't go stale
export function geom(it) {
  let g = cache.get(it);
  if (g) return g;
  if (it.k === 's') {
    let a = Infinity, b = Infinity, c = -Infinity, d = -Infinity;
    for (let i = 0; i < it.p.length; i += 3) { const x = it.p[i], y = it.p[i + 1]; if (x < a) a = x; if (x > c) c = x; if (y < b) b = y; if (y > d) d = y; }
    const m = it.w * 1.2 + 1, u = uniform(it);
    g = { u, d: u ? linePath(it) : ribbonPath(it), box: [a - m, b - m, c + m, d + m] };
    if (typeof Path2D !== 'undefined') g.path = new Path2D(g.d);
  } else {
    const cx = it.x + it.w / 2, cy = it.y + it.h / 2, co = Math.abs(Math.cos(it.r || 0)), si = Math.abs(Math.sin(it.r || 0));
    const hw = (it.w * co + it.h * si) / 2, hh = (it.w * si + it.h * co) / 2;
    g = { box: [cx - hw, cy - hh, cx + hw, cy + hh] };
  }
  cache.set(it, g);
  return g;
}
export const meets = (a, b) => a[0] <= b[2] && a[2] >= b[0] && a[1] <= b[3] && a[3] >= b[1];
export const unionBox = (items) => items.map((i) => geom(i).box).reduce((a, b) => [Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.max(a[2], b[2]), Math.max(a[3], b[3])], [Infinity, Infinity, -Infinity, -Infinity]);

// Move, scale and turn: m = {dx, dy, k, r, cx, cy}
export function transform(it, m) {
  const co = Math.cos(m.r) * m.k, si = Math.sin(m.r) * m.k;
  const at = (x, y) => [m.cx + (x - m.cx) * co - (y - m.cy) * si + m.dx, m.cy + (x - m.cx) * si + (y - m.cy) * co + m.dy];
  if (it.k === 's') {
    const p = new Float32Array(it.p);
    for (let i = 0; i < p.length; i += 3) [p[i], p[i + 1]] = at(it.p[i], it.p[i + 1]);
    return { ...it, p, w: it.w * m.k };
  }
  const [cx, cy] = at(it.x + it.w / 2, it.y + it.h / 2), w = it.w * m.k, h = it.h * m.k;
  const o = { ...it, x: cx - w / 2, y: cy - h / 2, w, h, r: (it.r || 0) + m.r };
  if (it.k === 't') o.size = it.size * m.k;
  return o;
}

// ---------- Hit tests ----------
function segDist(px, py, ax, ay, bx, by) {
  const dx = bx - ax, dy = by - ay, l = dx * dx + dy * dy;
  const t = l ? Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / l)) : 0;
  return Math.hypot(px - ax - t * dx, py - ay - t * dy);
}
export function hits(it, x, y, r) {
  const b = geom(it).box;
  if (x < b[0] - r || x > b[2] + r || y < b[1] - r || y > b[3] + r) return false;
  if (it.k !== 's') {
    const cx = it.x + it.w / 2, cy = it.y + it.h / 2, co = Math.cos(-(it.r || 0)), si = Math.sin(-(it.r || 0));
    const u = (x - cx) * co - (y - cy) * si, v = (x - cx) * si + (y - cy) * co;
    return Math.abs(u) <= it.w / 2 + r && Math.abs(v) <= it.h / 2 + r;
  }
  const p = it.p, n = p.length, R = r + it.w / 2;
  if (n === 3) return Math.hypot(x - p[0], y - p[1]) <= R;
  for (let i = 3; i < n; i += 3) if (segDist(x, y, p[i - 3], p[i - 2], p[i], p[i + 1]) <= R) return true;
  return !!it.z && segDist(x, y, p[n - 3], p[n - 2], p[0], p[1]) <= R;
}

// Rub out part of a stroke. Gives back the pieces that are left
export function cut(it, x, y, r, id) {
  if (!hits(it, x, y, r)) return [it];
  if (it.tool === 'tape') return [];
  const src = it.z ? [...it.p, it.p[0], it.p[1], it.p[2]] : it.p, step = Math.max(0.4, r / 4), pts = [];
  for (let i = 0; i < src.length; i += 3) {
    if (i) {
      const ax = src[i - 3], ay = src[i - 2], ap = src[i - 1], n = Math.ceil(Math.hypot(src[i] - ax, src[i + 1] - ay) / step);
      for (let j = 1; j < n; j++) { const t = j / n; pts.push([ax + (src[i] - ax) * t, ay + (src[i + 1] - ay) * t, ap + (src[i + 2] - ap) * t]); }
    }
    pts.push([src[i], src[i + 1], src[i + 2]]);
  }
  const out = []; let run = [];
  const R = r + it.w / 4;
  const flush = () => { if (run.length > 1) out.push({ ...it, id: id(), z: 0, p: new Float32Array(run.flat()) }); run = []; };
  for (const q of pts) { if (Math.hypot(q[0] - x, q[1] - y) <= R) flush(); else run.push(q); }
  flush();
  return out;
}

export function inside(poly, x, y) {
  let c = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [ax, ay] = poly[i], [bx, by] = poly[j];
    if ((ay > y) !== (by > y) && x < (bx - ax) * (y - ay) / (by - ay) + ax) c = !c;
  }
  return c;
}
export function lassoed(it, poly) {
  if (it.k !== 's') return inside(poly, it.x + it.w / 2, it.y + it.h / 2);
  let n = 0, t = 0;
  for (let i = 0; i < it.p.length; i += 3) { t++; if (inside(poly, it.p[i], it.p[i + 1])) n++; }
  return n / t > 0.5;
}

// A quick back and forth over ink. Gives the items it covers, or none if it isn't a scribble
export function scribbled(flat, items) {
  const xs = [], ys = []; for (let i = 0; i < flat.length; i += 3) { xs.push(flat[i]); ys.push(flat[i + 1]); }
  const a = Math.min(...xs), c = Math.max(...xs), b = Math.min(...ys), d = Math.max(...ys), v = c - a >= d - b ? xs : ys, need = Math.max(c - a, d - b) * 0.35;
  let turns = 0, dir = 0, far = v[0];
  for (const n of v) { if (!dir) { if (Math.abs(n - far) > need) { dir = Math.sign(n - far); far = n; } } else if ((n - far) * dir > 0) far = n; else if (Math.abs(n - far) > need) { dir = -dir; far = n; turns++; } }
  if (turns < 5) return [];
  return items.filter((it) => {
    if (it.k !== 's' || it.tool === 'tape') return false; let n = 0;
    for (let i = 0; i < it.p.length; i += 3) if (it.p[i] >= a - 3 && it.p[i] <= c + 3 && it.p[i + 1] >= b - 3 && it.p[i + 1] <= d + 3) n++;
    return n / (it.p.length / 3) > 0.6;
  });
}

// ---------- Shape snapping ----------
function rdp(pts, eps) {
  if (pts.length < 3) return pts;
  const a = pts[0], b = pts[pts.length - 1]; let m = 0, at = 0;
  for (let i = 1; i < pts.length - 1; i++) { const d = segDist(pts[i][0], pts[i][1], a[0], a[1], b[0], b[1]); if (d > m) { m = d; at = i; } }
  return m <= eps ? [a, b] : [...rdp(pts.slice(0, at + 1), eps).slice(0, -1), ...rdp(pts.slice(at), eps)];
}
// Points in, a clean shape out: {kind, pts, g (straight sides), z (closed)}
export function snapShape(flat) {
  const pts = []; for (let i = 0; i < flat.length; i += 3) pts.push([flat[i], flat[i + 1]]);
  let len = 0; for (let i = 1; i < pts.length; i++) len += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
  const a = pts[0], b = pts[pts.length - 1], gap = Math.hypot(a[0] - b[0], a[1] - b[1]);
  if (len < 4) return null;
  if (len / Math.max(gap, 0.01) < 1.12) {
    const e = [...b];
    if (Math.abs(b[1] - a[1]) < gap * 0.05) e[1] = a[1]; else if (Math.abs(b[0] - a[0]) < gap * 0.05) e[0] = a[0];
    return { kind: 'line', pts: [a, e], g: 1, z: 0 };
  }
  const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]);
  const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys), diag = Math.hypot(x1 - x0, y1 - y0);
  if (gap > len * 0.18) return { kind: 'path', pts: rdp(pts, diag * 0.06), g: 1, z: 0 };
  const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2; let rx = (x1 - x0) / 2, ry = (y1 - y0) / 2;
  const off = pts.reduce((s, p) => s + Math.abs(Math.hypot((p[0] - cx) / (rx || 1), (p[1] - cy) / (ry || 1)) - 1), 0) / pts.length;
  // Start from the point farthest from the middle, so a corner is never hidden in the join
  let s = 0; pts.forEach((p, i) => { if (Math.hypot(p[0] - cx, p[1] - cy) > Math.hypot(pts[s][0] - cx, pts[s][1] - cy)) s = i; });
  let c = rdp([...pts.slice(s), ...pts.slice(0, s + 1)], diag * 0.08).slice(0, -1);
  c = c.filter((p, i) => { const q = c[(i + 1) % c.length]; return Math.hypot(p[0] - q[0], p[1] - q[1]) > diag * 0.12; });
  if (off < 0.09 || c.length < 3) {
    if (Math.abs(rx - ry) < Math.max(rx, ry) * 0.14) rx = ry = (rx + ry) / 2;
    return { kind: 'ellipse', pts: Array.from({ length: 73 }, (_, i) => [cx + rx * Math.cos(i / 72 * TAU), cy + ry * Math.sin(i / 72 * TAU)]), g: 0, z: 0 };
  }
  if (c.length === 4) {
    const flatSide = (p, q) => { const t = Math.abs(Math.atan2(q[1] - p[1], q[0] - p[0])) % (Math.PI / 2); return Math.min(t, Math.PI / 2 - t) < 0.22; };
    if (c.every((p, i) => flatSide(p, c[(i + 1) % 4]))) return { kind: 'rect', pts: [[x0, y0], [x1, y0], [x1, y1], [x0, y1]], g: 1, z: 1 };
  }
  return { kind: 'polygon', pts: c, g: 1, z: 1 };
}

// ---------- Paper ----------
export const PAPERS = {
  white: { name: 'White', bg: '#ffffff', rule: '#c8d5e6', accent: '#e9a9a9', dot: '#a7b4c6' },
  cream: { name: 'Cream', bg: '#fbf5e4', rule: '#dccfae', accent: '#dea68e', dot: '#bfb08a' },
  dark: { name: 'Dark', bg: '#1f2126', rule: '#3d424d', accent: '#7a4b50', dot: '#5b6270' },
};
export const TEMPLATES = { ruled: 'Lined', narrow: 'Narrow lines', grid: 'Grid', dots: 'Dots', blank: 'Blank', cornell: 'Cornell', todo: 'To-do list', week: 'Week plan', music: 'Music' };
const tcache = new Map();
// Each part is one path drawn with a round pen, so the screen and the PDF use the same thing
export function template(tpl, w, h) {
  const key = `${tpl}|${w}|${h}`; if (tcache.has(key)) return tcache.get(key);
  const H = (y, a = 0, b = w) => `M${f(a)} ${f(y)}L${f(b)} ${f(y)}`, V = (x, a = 0, b = h) => `M${f(x)} ${f(a)}L${f(x)} ${f(b)}`;
  let rule = '', accent = '', dot = '';
  if (tpl === 'ruled' || tpl === 'narrow') { const s = tpl === 'ruled' ? 24 : 17; for (let y = 72; y < h - 20; y += s) rule += H(y); accent = V(56); }
  if (tpl === 'grid') { for (let x = 17; x < w; x += 17) rule += V(x); for (let y = 17; y < h; y += 17) rule += H(y); }
  if (tpl === 'dots') for (let y = 17; y < h; y += 17) for (let x = 17; x < w; x += 17) dot += `M${x} ${y}L${x + 0.01} ${y}`;
  if (tpl === 'cornell') { const l = w * 0.28, b = h - 130; for (let y = 96; y < b; y += 24) rule += H(y, l); accent = H(72) + V(l, 72, b) + H(b); }
  if (tpl === 'todo') for (let y = 90; y < h - 30; y += 32) { rule += H(y, 64, w - 36); accent += `M38 ${y - 18}L52 ${y - 18}L52 ${y - 4}L38 ${y - 4}Z`; }
  if (tpl === 'week') { const c = 2, r = 4, y0 = 64; for (let i = 0; i <= r; i++) rule += H(y0 + (h - y0 - 24) * i / r, 24, w - 24); for (let i = 0; i <= c; i++) rule += V(24 + (w - 48) * i / c, y0, h - 24); }
  if (tpl === 'music') for (let y = 72; y < h - 60; y += 72) for (let i = 0; i < 5; i++) rule += H(y + i * 8, 36, w - 36);
  const out = [['rule', rule, 0.7], ['accent', accent, 0.8], ['dot', dot, 1.5]].filter((p) => p[1]).map(([kind, d, lw]) => ({ kind, d, lw, path: typeof Path2D !== 'undefined' ? new Path2D(d) : null }));
  tcache.set(key, out);
  return out;
}
export const inkOn = (c, paper) => paper === 'dark' && c === BLACK ? '#f4f4f6' : c;

// ---------- Text ----------
export const fontOf = (it) => `${it.b ? 700 : 400} ${it.size}px system-ui, Roboto, sans-serif`;
export const LINE = 1.35;
export function wrap(ctx, it) {
  ctx.font = fontOf(it);
  const out = [];
  for (const para of it.text.split('\n')) {
    let line = '';
    for (const word of para.split(/(?<=\s)/)) {
      if (ctx.measureText((line + word).trimEnd()).width <= it.w) { line += word; continue; }
      if (line) out.push(line);
      line = '';
      for (const ch of word) { if (line && ctx.measureText(line + ch).width > it.w) { out.push(line); line = ''; } line += ch; }
    }
    out.push(line);
  }
  return out;
}
export function drawText(ctx, it, color) {
  const lines = wrap(ctx, it);
  ctx.fillStyle = color; ctx.textBaseline = 'middle';
  lines.forEach((l, i) => ctx.fillText(l.trimEnd(), 0, (i + 0.5) * it.size * LINE));
}

// ---------- Drawing. ctx is already in page units ----------
export function drawItem(ctx, it, page, img, faint) {
  const g = geom(it), color = it.c && inkOn(it.c, page.paper);
  ctx.save();
  if (faint) ctx.globalAlpha = 0.15;
  if (it.k === 's') {
    if (it.tool === 'hl') { ctx.globalAlpha *= 0.38; if (page.paper !== 'dark') ctx.globalCompositeOperation = 'multiply'; }
    if (it.tool === 'pencil') ctx.globalAlpha *= 0.65;
    if (it.tool === 'tape' && it.open) ctx.globalAlpha *= 0.18;
    if (g.u) { ctx.strokeStyle = color; ctx.lineWidth = it.w; ctx.lineJoin = 'round'; ctx.lineCap = it.tool === 'tape' ? 'butt' : 'round'; ctx.stroke(g.path); }
    else { ctx.fillStyle = color; ctx.fill(g.path); }
  } else {
    ctx.translate(it.x + it.w / 2, it.y + it.h / 2); ctx.rotate(it.r || 0); ctx.translate(-it.w / 2, -it.h / 2);
    if (it.k === 't') drawText(ctx, it, color);
    else { const b = img(it.file); if (b) ctx.drawImage(b, 0, 0, it.w, it.h); else { ctx.fillStyle = '#8883'; ctx.fillRect(0, 0, it.w, it.h); } }
  }
  ctx.restore();
}
// o: vis (box to draw), img(file), pdf(page), skip (Set of ids), faint(item)
export function drawPage(ctx, page, o) {
  const P = PAPERS[page.paper] || PAPERS.white;
  let n = 0;
  ctx.save();
  ctx.beginPath(); ctx.rect(0, 0, page.w, page.h); ctx.clip();
  ctx.fillStyle = page.bg ? '#fff' : P.bg; ctx.fillRect(0, 0, page.w, page.h);
  if (page.bg) { const b = o.pdf(page); if (b) ctx.drawImage(b, 0, 0, page.w, page.h); }
  else for (const t of template(page.tpl, page.w, page.h)) { ctx.strokeStyle = P[t.kind]; ctx.lineWidth = t.lw; ctx.lineCap = 'round'; ctx.stroke(t.path); }
  for (const it of page.items) {
    if (o.skip?.has(it.id) || (o.vis && !meets(geom(it).box, o.vis))) continue;
    drawItem(ctx, it, page, o.img, o.faint?.(it)); n++;
  }
  ctx.restore();
  return n;
}
