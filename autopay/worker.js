// Sign-in and autopay helper for Plastic Money Edge. Runs on Cloudflare Workers. Set-up steps: README.md in this folder.
// It saves only an email, a scrambled phone code, the day the trial started and the autopay's ID. Razorpay knows who has paid, and this turns that into a Pro key.
// Settings (never write them in this file): GOOGLE_ID, RZP_ID, RZP_SECRET, PRO_SECRET, PLAN_1, PLAN_6, PLAN_12, SITE,
// BLOCKED (emails without Pro, separated by commas), and a KV storage named DB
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
const text = (t) => new TextEncoder().encode(t), hex = async (t) => [...new Uint8Array(await crypto.subtle.digest('SHA-256', text(t)))].map((n) => n.toString(16).padStart(2, '0')).join('');
const no = (status, t) => Object.assign(new Error(t), { status });

// The sign-in token comes from Google. Trust it only if Google signed it, for this app, just now.
async function google(env, token, now) {
  const [h, p, sig] = String(token).split('.'); let head, d;
  try { head = JSON.parse(new TextDecoder().decode(bytes(h))); d = JSON.parse(new TextDecoder().decode(bytes(p))); } catch (e) { throw no(401, 'token'); }
  const jwk = (await (await fetch('https://www.googleapis.com/oauth2/v3/certs')).json()).keys.find((k) => k.kid === head.kid);
  if (!jwk || head.alg !== 'RS256') throw no(401, 'key');
  const k = await crypto.subtle.importKey('jwk', { kty: jwk.kty, n: jwk.n, e: jwk.e }, { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' }, false, ['verify']);
  const ok = await crypto.subtle.verify('RSASSA-PKCS1-v1_5', k, bytes(sig), text(h + '.' + p));
  if (!ok || d.aud !== env.GOOGLE_ID || !['accounts.google.com', 'https://accounts.google.com'].includes(d.iss) || d.exp < now || d.email_verified !== true || !d.email) throw no(401, 'token');
  return d.email.toLowerCase();
}
// After that, our own signed pass keeps the person signed in for a year
const passKey = (env) => crypto.subtle.importKey('raw', text('session ' + env.PRO_SECRET.trim()), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign', 'verify']);
async function pass(env, email, trial, now) { const b = b64(text(JSON.stringify({ email, trial, at: now }))); return b + '.' + b64(await crypto.subtle.sign('HMAC', await passKey(env), text(b))); }
async function who(env, t, now) {
  try { const [b, sig] = String(t).split('.'); if (await crypto.subtle.verify('HMAC', await passKey(env), bytes(sig), text(b))) { const d = JSON.parse(new TextDecoder().decode(bytes(b))); if (d.at + 365 * DAY > now) return d; } } catch (e) {}
  throw no(401, 'signed out');
}
const SUB = /^sub_[A-Za-z0-9]{8,30}$/;
async function mine(env, email, id) { // an autopay opens only for the person who started it
  if (!SUB.test(id || '')) throw no(400, 'id');
  const s = await razorpay(env, 'subscriptions/' + id); if (!s.notes || s.notes.email !== email) throw no(400, 'not theirs'); return s;
}
// Storage can take a minute to show a new account, so for ten minutes the pass itself is enough
async function user(env, p, now) { const u = await env.DB.get('u:' + p.email, 'json') || (now - p.at < 600 && { trial: p.trial }); if (!u) throw no(401, 'deleted'); return u; }
// Everything the app needs to know about one person
async function account(env, p, now) {
  const u = await user(env, p, now), email = p.email;
  let auto = null;
  for (const id of [u.opened, u.sub].filter((x, i, l) => x && l.indexOf(x) === i)) {
    const s = await mine(env, email, id), r = { id, ...(await answer(env, s, now)) };
    if (r.on || (r.key && !auto)) { auto = r; if (r.on) { if (u.sub !== id) await env.DB.put('u:' + email, JSON.stringify({ ...u, sub: id })); break; } }
  }
  if (auto && String(env.BLOCKED || '').toLowerCase().split(/[\s,]+/).includes(email)) auto.key = null;
  return { email, trial: u.trial, auto };
}
export async function handle(req, env, now = Math.floor(Date.now() / 1000)) {
  const site = env.SITE || 'https://plasticmoneyedge.github.io', head = { 'access-control-allow-origin': site, 'access-control-allow-headers': 'content-type', 'access-control-allow-methods': 'POST', vary: 'Origin', 'content-type': 'application/json', 'cache-control': 'no-store' };
  const send = (d, status = 200) => new Response(JSON.stringify(d), { status, headers: head });
  if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: head });
  if (req.method !== 'POST' || req.headers.get('origin') !== site) return send({ error: 'Not allowed' }, 403);
  try {
    const d = await req.json(), what = new URL(req.url).pathname;
    if (what === '/login') {
      const email = await google(env, d.token, now), h = 't:' + await hex(email);
      const u = await env.DB.get('u:' + email, 'json');
      if (!u) {
        // One trial per email, even if the account is deleted and made again, and one per phone. The phone's code is random, and only its hash is kept.
        const f = /^[a-f0-9]{32}$/.test(d.phone) && 'p:' + await hex(d.phone), own = await env.DB.get(h), other = !own && f && await env.DB.get(f);
        const day = ymd(now).replace(/(....)(..)(..)/, '$1-$2-$3'), trial = own || other || day;
        await env.DB.put(h, trial); if (f && !other) await env.DB.put(f, trial); await env.DB.put('u:' + email, JSON.stringify({ trial, since: day }));
        return send({ pass: await pass(env, email, trial, now), email, trial, used: !!other, auto: null });
      }
      return send({ pass: await pass(env, email, u.trial, now), ...(await account(env, { email, trial: u.trial, at: now }, now)) });
    }
    const p = await who(env, d.pass, now), email = p.email;
    if (what === '/me') return send(await account(env, p, now));
    if (what === '/start') {
      const m = +d.m, plan = COUNT[m] && env['PLAN_' + m]; if (!plan) throw no(400, 'plan');
      const u = await user(env, p, now);
      if ((await account(env, p, now)).auto?.on) return send({ error: 'Autopay is already on' }, 409);
      const from = Date.parse(d.from + 'T06:00+05:30') / 1000, later = from > now + DAY / 2 && from < now + 400 * DAY; // first payment after the trial or the time already paid for
      const s = await razorpay(env, 'subscriptions', { plan_id: plan, total_count: COUNT[m], quantity: 1, customer_notify: 1, notes: { email }, ...(later && { start_at: from }) });
      await env.DB.put('u:' + email, JSON.stringify({ ...u, opened: s.id }));
      return send({ id: s.id, key_id: env.RZP_ID });
    }
    if (what === '/check') { const r = { id: d.id, ...(await answer(env, await mine(env, email, d.id), now)) }; if (r.on) await env.DB.put('u:' + email, JSON.stringify({ ...(await user(env, p, now)), sub: d.id })); return send({ email, auto: r }); }
    if (what === '/cancel') {
      const s = await mine(env, email, d.id);
      // Paid time is kept: only the next payment stops
      const c = ['cancelled', 'completed'].includes(s.status) ? s : await razorpay(env, `subscriptions/${d.id}/cancel`, { cancel_at_cycle_end: false });
      return send({ email, auto: { id: d.id, ...(await answer(env, { ...s, ...c, current_end: c.current_end || s.current_end }, now)), on: false } });
    }
    if (what === '/forget') {
      const a = (await account(env, p, now)).auto; if (a && a.on) return send({ error: 'Cancel autopay first' }, 409);
      await env.DB.delete('u:' + email); return send({ ok: true });
    }
    return send({ error: 'Not found' }, 404);
  } catch (e) { return send({ error: 'Something went wrong' }, e.status || (e instanceof SyntaxError ? 400 : 500)); }
}
export default { fetch: (req, env) => handle(req, env) };
