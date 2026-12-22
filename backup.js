// Backup and restore. The file is made and read on the person's own phone, and never sent to us.
// A restored file is rebuilt value by value, so a changed or harmful file can't bring anything unexpected into the app.
// It never holds the sign-in, email or Pro keys.
(function (root) {
  const D = root.KC_DATA || require('./rates.js'), APP = 'plastic-money-edge', MAX = 5e6;
  const str = (v, n) => (typeof v === 'string' ? v.replace(/[\u0000-\u001f]/g, ' ').trim().slice(0, n) : ''), num = (v, hi = 1e9) => (typeof v === 'number' && v >= 0 && v <= hi ? v : 0), arr = (v, n) => (Array.isArray(v) ? v.slice(0, n) : []).filter((x) => x != null), obj = (v) => (v && typeof v === 'object' && !Array.isArray(v) ? v : {});
  const is = (re, v) => typeof v === 'string' && re.test(v), uniq = (l) => [...new Map(l.map((x) => [x.id || x, x])).values()], long = (t) => /\d[\d -]{10,}\d/.test(t); // never let a card number in
  const make = (s, day) => JSON.stringify({ app: APP, v: 1, day, mine: s.mine, own: s.own, sites: s.sites, opts: s.opts, log: s.log, plan: s.plan });
  function read(text) {
    if (typeof text !== 'string' || text.length > MAX) return null;
    let b; try { b = JSON.parse(text); } catch (e) { return null; }
    if (!b || b.app !== APP || b.v !== 1) return null;
    const own = arr(b.own, 100).filter((x) => is(/^own-\w{1,20}$/, x.id) && str(x.name, 40) && !long(str(x.name, 40) + ' ' + str(x.bank, 30))).map((x) => ({ id: x.id, name: str(x.name, 40), bank: str(x.bank, 30), online: num(x.online, 100), shop: num(x.shop, 100), cap: num(x.cap), bills: x.bills === true, extra: arr(x.extra, 8).filter((e) => D.PLACES.some((p) => p.id === e.place)).map((e) => ({ place: e.place, pct: num(e.pct, 100) })) }));
    const sites = arr(b.sites, 30).filter((x) => is(/^site-\w{1,20}$/, x.id) && str(x.name, 60) && !long(str(x.name, 60)) && typeof x.cat === 'string' && Object.hasOwn(D.CATS, x.cat)).map((x) => ({ id: x.id, name: str(x.name, 60), cat: x.cat, where: 2, own: true }));
    const cards = new Set([...D.CARDS, ...own].map((c) => c.id)), known = (id) => typeof id === 'string' && cards.has(id), opts = {};
    for (const c of D.CARDS) {
      const o = Object.hasOwn(obj(b.opts), c.id) ? obj(b.opts[c.id]) : {}, k = c.opt && c.opt.key, n = {};
      if (typeof o.pv === 'number' && o.pv >= 0 && o.pv <= 100) n.pv = o.pv;
      if (k && Object.hasOwn(o, k) && (c.opt.type === 'bool' ? typeof o[k] === 'boolean' : typeof o[k] === 'number' && o[k] >= 0 && o[k] <= 1e9)) n[k] = o[k];
      if (Object.keys(n).length) opts[c.id] = n;
    }
    const log = arr(b.log, 2e4).filter((e) => is(/^\w{1,20}$/, e.id) && known(e.card) && is(/^20\d\d-(0[1-9]|1[0-2])-([0-2]\d|3[01])$/, e.date) && !isNaN(Date.parse(e.date)) && num(e.amount)).map((e) => ({ id: e.id, date: e.date, card: e.card, place: is(/^[\w-]{1,40}$/, e.place) ? e.place : 'other', pn: str(e.pn, 70), amount: num(e.amount), value: num(e.value), best: num(e.best), bestCard: known(e.bestCard) ? e.bestCard : e.card, grp: is(/^[\w:-]{0,80}$/, e.grp) ? e.grp : '', special: num(e.special), base: num(e.base) }));
    const plan = Object.fromEntries(Object.entries(obj(b.plan)).filter(([k, v]) => D.PLACES.some((p) => p.id === k) && num(v)).slice(0, 60));
    const out = { mine: uniq(arr(b.mine, 200).filter(known)), own, sites, opts, log, plan: Object.keys(plan).length ? plan : null };
    return out.mine.length || log.length ? out : null;
  }
  // Adds the backup to what is already there. Nothing on the phone is removed.
  const merge = (s, b) => ({ ...s, own: uniq([...b.own, ...s.own]), mine: uniq([...s.mine, ...b.mine]), sites: uniq([...s.sites, ...b.sites]).slice(0, 30), opts: { ...b.opts, ...s.opts }, log: uniq([...b.log, ...s.log]).sort((x, y) => (x.date < y.date ? -1 : x.date > y.date ? 1 : 0)), plan: s.plan || b.plan });
  root.KC_BACKUP = { make, read, merge }; if (typeof module !== 'undefined') module.exports = root.KC_BACKUP;
})(typeof window !== 'undefined' ? window : globalThis);
