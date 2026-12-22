// Plans, the free trial and Pro keys. Everything here is public: never put the secret key in this folder.
(function (root) {
  const SET = Object.assign({
    // Plans stay hidden, and every feature stays open, until there is a way to pay: fill in auto, upi, or a payment link for every plan.
    auto: '',       // sign-in and autopay: the address of autopay/worker.js, for example https://pme-autopay.name.workers.dev
    google: '',     // the Google client ID that goes with it, ending in .apps.googleusercontent.com
    owner: { name: '', email: '', phone: '', address: '' }, // shown on the contact and policy pages. Razorpay asks for these
    upi: '',        // your UPI ID, for example name@bank
    lock: true,     // true: after the trial, the app needs a plan. false: it falls back to a free plan that compares 3 cards
    payee: 'Plastic Money Edge',
    links: {},      // or payment page links: { 1: 'https://…', 6: 'https://…', 12: 'https://…' }
    contact: 'https://www.instagram.com/the_plasticmoney_edge/', // where buyers ask for their key: https link, https://wa.me/91… or mailto:…
    blocked: [],    // IDs of keys to switch off, for example after a refund: ['K3X9Q']
    pub: 'BP2bM8I_uDppm6bkI1kCbq-y3tvKiHwEOniqtmgUVrRzqjZEszE0aHTeJLLFJz6HlejdsqeDUBXqEFlbdwCSbY4', // checks keys. Its secret half makes them, in the owner's key maker file
  }, root.KC_SELL);
  const TRIAL = 15, FREE = 3, PLANS = [{ m: 1, name: '1 month', price: 100, every: 'every month' }, { m: 6, name: '6 months', price: 400, every: 'every 6 months' }, { m: 12, name: '12 months', price: 666, every: 'every year' }];
  const once = !!(SET.upi || PLANS.every((p) => SET.links[p.m])), login = !!(SET.auto && SET.google), on = login || once;
  const lock = on && !!SET.lock;
  const saving = (p) => PLANS[0].price * p.m - p.price, monthly = (p) => Math.round(p.price / p.m);

  // Dates are plain YYYY-MM-DD text
  const add = (d, n) => new Date(Date.parse(d + 'T00:00Z') + n * 864e5).toISOString().slice(0, 10);
  const gap = (a, b) => Math.round((Date.parse(b + 'T00:00Z') - Date.parse(a + 'T00:00Z')) / 864e5);
  // The last day of a plan: a month from 31 Jan runs to the end of February
  const last = (start, m) => {
    const [y, mo, d] = start.split('-').map(Number), end = new Date(Date.UTC(y, mo - 1 + m + 1, 0)).getUTCDate();
    return add(new Date(Date.UTC(y, mo - 1 + m, Math.min(d, end))).toISOString().slice(0, 10), d > end ? 0 : -1);
  };

  // A key reads PME-12-20270106-20280105-K3X9Q-signature
  const ALG = { name: 'ECDSA', namedCurve: 'P-256' }, SIG = { name: 'ECDSA', hash: 'SHA-256' };
  const enc = (b) => btoa(String.fromCharCode(...new Uint8Array(b))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  const dec = (s) => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0));
  const read = (t) => {
    const k = String(t).replace(/\s+/g, ''), x = /PME-(\d+)-(\d{4})(\d\d)(\d\d)-(\d{4})(\d\d)(\d\d)-([A-Z0-9]{5})-([\w-]{86})/.exec(k);
    return x && { key: x[0], body: x[0].slice(0, -87), m: +x[1], start: x.slice(2, 5).join('-'), end: x.slice(5, 8).join('-'), id: x[8], sig: x[9] };
  };
  async function check(t, pub = SET.pub) {
    const k = read(t); if (!k) return null;
    const p = await crypto.subtle.importKey('raw', dec(pub), ALG, false, ['verify']);
    return await crypto.subtle.verify(SIG, p, dec(k.sig), new TextEncoder().encode(k.body)) ? k : null;
  }
  async function make(secret, m, start) {
    const p = await crypto.subtle.importKey('pkcs8', dec(secret.replace(/\s+/g, '')), ALG, false, ['sign']);
    const L = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789', id = [...crypto.getRandomValues(new Uint8Array(5))].map((n) => L[n % L.length]).join('');
    const body = `PME-${m}-${start.replace(/-/g, '')}-${last(start, m).replace(/-/g, '')}-${id}`;
    return body + '-' + enc(await crypto.subtle.sign(SIG, p, new TextEncoder().encode(body)));
  }
  // What someone has today. saved = { trial: first day, seen: latest day seen, keys: [checked keys] }
  function state(saved, today) {
    if (!on) return { pro: true, kind: 'off' };
    const now = saved.seen > today ? saved.seen : today; // turning the phone's date back doesn't add days
    const later = saved.keys.filter((k) => !SET.blocked.includes(k.id)).map((k) => k.end).sort().pop();
    const end = saved.trial ? add(saved.trial, TRIAL - 1) : login ? '' : add(now, TRIAL - 1); // with sign-in, the trial starts there
    if (later >= now) return { pro: true, kind: 'paid', end: later, next: add(later, 1) };
    if (end >= now) return { pro: true, kind: 'trial', end, left: gap(now, end) + 1, next: add(end, 1) };
    return { pro: false, kind: 'free', next: now, fresh: !end };
  }
  root.KC_PRO = { SET, TRIAL, FREE, PLANS, on, once, login, lock, saving, monthly, add, last, read, check, make, state };
  if (typeof module !== 'undefined') module.exports = root.KC_PRO;
})(typeof window !== 'undefined' ? window : globalThis);
