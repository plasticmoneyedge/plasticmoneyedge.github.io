// Autopay helper for Plastic Money Edge. Runs on Cloudflare Workers. Set-up steps: README.md in this folder.
// It keeps no data: Razorpay knows who has paid, and this turns that into a Pro key.
// Settings (never write them in this file): RZP_ID, RZP_SECRET, PRO_SECRET, PLAN_1, PLAN_6, PLAN_12, SITE
const COUNT = { 1: 120, 6: 20, 12: 10 }; // payments before the autopay ends: ten years
const GRACE = 3, DAY = 86400, IST = 19800;
const ymd = (t) => new Date((t + IST) * 1000).toISOString().slice(0, 10).replace(/-/g, '');
const b64 = (b) => btoa(String.fromCharCode(...new Uint8Array(b))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const bytes = (s) => Uint8Array.from(atob(s.trim().replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0));

async function razorpay(env, path, body) {
  const r = await fetch('https://api.razorpay.com/v1/' + path, { method: body ? 'POST' : 'GET', headers: { authorization: 'Basic ' + btoa(env.RZP_ID + ':' + env.RZP_SECRET), 'content-type': 'application/json' }, body: body && JSON.stringify(body) });
  const d = await r.json().catch(() => ({}));
  if (!r.ok) { console.log('Razorpay', r.status, path.split('/')[0], d.error && d.error.description); throw Object.assign(new Error('razorpay'), { status: r.status === 400 || r.status === 404 ? 400 : 502 }); }
  return d;
}
// The last moment someone has Pro, from what Razorpay says about their autopay. 0 means nothing paid.
export function paidUntil(s, now) {
  if (s.status === 'active' || s.status === 'pending') return s.current_end ? s.current_end + GRACE * DAY : 0; // a few days for a late payment
  if (s.status === 'authenticated') { const from = s.start_at || s.created_at; return now >= from - DAY && now < from + GRACE * DAY ? from + GRACE * DAY : 0; } // approved, first payment on its way
  return ['cancelled', 'completed', 'halted', 'paused'].includes(s.status) && s.current_end ? s.current_end : 0;
}
async function key(env, m, s, end) {
  // The same autopay always gets the same ID, so blocking it in pro.js also blocks its renewals
  const L = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789', h = new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s.id)));
  const body = `PME-${m}-${ymd(s.current_start || s.start_at || s.created_at)}-${ymd(end)}-${[...h.slice(0, 5)].map((n) => L[n % L.length]).join('')}`;
  const k = await crypto.subtle.importKey('pkcs8', bytes(env.PRO_SECRET), { name: 'ECDSA', namedCurve: 'P-256' }, false, ['sign']);
  return body + '-' + b64(await crypto.subtle.sign({ name: 'ECDSA', hash: 'SHA-256' }, k, new TextEncoder().encode(body)));
}
async function answer(env, s, now) {
  const m = [1, 6, 12].find((n) => env['PLAN_' + n] && env['PLAN_' + n] === s.plan_id);
  if (!m) throw Object.assign(new Error('other plan'), { status: 400 });
  const end = paidUntil(s, now), on = ['authenticated', 'active', 'pending'].includes(s.status);
  return { m, status: s.status, on, next: s.charge_at || s.start_at || s.current_end || null, key: end > now ? await key(env, m, s, end) : null };
}
export async function handle(req, env, now = Math.floor(Date.now() / 1000)) {
  const site = env.SITE || 'https://plasticmoneyedge.github.io', head = { 'access-control-allow-origin': site, 'access-control-allow-headers': 'content-type', 'access-control-allow-methods': 'POST', vary: 'Origin', 'content-type': 'application/json', 'cache-control': 'no-store' };
  const send = (d, status = 200) => new Response(JSON.stringify(d), { status, headers: head });
  if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: head });
  if (req.method !== 'POST' || req.headers.get('origin') !== site) return send({ error: 'Not allowed' }, 403);
  try {
    const d = await req.json(), what = new URL(req.url).pathname;
    if (what === '/start') {
      const m = +d.m, plan = COUNT[m] && env['PLAN_' + m]; if (!plan) return send({ error: 'Unknown plan' }, 400);
      const from = Date.parse(d.from + 'T06:00+05:30') / 1000, later = from > now + DAY / 2 && from < now + 400 * DAY; // first payment after the trial or the time already paid for
      const s = await razorpay(env, 'subscriptions', { plan_id: plan, total_count: COUNT[m], quantity: 1, customer_notify: 1, ...(later && { start_at: from }) });
      return send({ id: s.id, key_id: env.RZP_ID });
    }
    if (!/^sub_[A-Za-z0-9]{8,30}$/.test(d.id || '')) return send({ error: 'Unknown autopay' }, 400);
    if (what === '/check') return send(await answer(env, await razorpay(env, 'subscriptions/' + d.id), now));
    if (what === '/cancel') {
      const s = await razorpay(env, 'subscriptions/' + d.id); await answer(env, s, now); // only our own plans
      // Paid time is kept: only the next payment stops
      const c = ['cancelled', 'completed'].includes(s.status) ? s : await razorpay(env, `subscriptions/${d.id}/cancel`, { cancel_at_cycle_end: false });
      return send({ ...(await answer(env, { ...s, ...c, current_end: c.current_end || s.current_end }, now)), on: false });
    }
    return send({ error: 'Not found' }, 404);
  } catch (e) { return send({ error: 'Something went wrong' }, e.status || (e instanceof SyntaxError ? 400 : 500)); }
}
export default { fetch: (req, env) => handle(req, env) };
