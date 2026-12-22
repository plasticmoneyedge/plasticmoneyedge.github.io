// Run: node test.js
const assert = require('assert'), D = require('./rates.js'), { earn, rank, own, year } = require('./engine.js');
const A = require('./art.js');
const C = (id) => D.CARDS.find((c) => c.id === id), P = (id) => D.PLACES.find((p) => p.id === id), shop = (id) => ({ ...P(id), online: false }), now = new Date('2026-12-22T12:00');
const v = (c, p, a, x = {}) => +earn(C(c), P(p), a, { now, ...x }).value.toFixed(2);
const T = {
  'data is consistent'() {
    const ids = new Set(D.PLACES.map((p) => p.id));
    assert.equal(new Set(D.CARDS.map((c) => c.id)).size, D.CARDS.length); assert.equal(ids.size, D.PLACES.length);
    assert.equal(new Set(D.CARDS.map((c) => c.bank + c.name)).size, D.CARDS.length);
    for (const p of D.PLACES) assert(D.CATS[p.cat] && [0, 1, 2].includes(p.where), p.id);
    for (const c of D.CARDS) {
      for (const k of c.none) assert(D.CATS[k], c.id + ' ' + k);
      for (const r of [...c.rules, c.base]) {
        (r.places || []).forEach((p) => assert(ids.has(p), c.id + ' ' + p)); (r.cats || []).forEach((k) => assert(D.CATS[k], c.id + ' ' + k));
        assert(r.pct != null || (r.pts && r.per && c.pv), c.id); assert(r.online == null || typeof r.online === 'boolean', c.id);
        // No card gives more than 25% (Airtel recharges); anything higher is a typing mistake
        assert((r.pct != null ? r.pct : r.pts * c.pv / r.per * 100) <= 25, c.id + ' rate');
      }
      assert(/^https:/.test(c.url) && ['page', 'search'].includes(c.seen), c.id);
      for (const q of D.PLACES) for (const p of q.where === 2 ? [q, { ...q, online: false }] : [q]) for (const a of [1, 99, 500, 1e6]) { const x = earn(c, p, a, { now }); assert(x.value >= 0 && x.value <= a, c.id + ' ' + p.id); }
    }
  },
  'SBI Cashback: 5% online, 1% in shops, ₹2,000 limit each, nothing on bills'() {
    assert.equal(v('sbi-cashback', 'zepto', 1000), 50); assert.equal(v('sbi-cashback', 'shop', 1000), 10);
    assert.equal(v('sbi-cashback', 'online', 100000), 2000); assert.equal(v('sbi-cashback', 'bill', 1000), 0); assert.equal(v('sbi-cashback', 'irctc', 1000), 0);
  },
  'points come in blocks'() { assert.equal(v('hdfc-infinia', 'shop', 299), 5); assert.equal(v('hdfc-infinia', 'shop', 149), 0); assert.equal(v('hdfc-moneyback', 'amazon', 399), 4); },
  'SimplyCLICK drops to 1 point after 10,000 points'() { assert.equal(v('sbi-simplyclick', 'zomato', 300000), 2500 + 250); },
  'ACE: bank example, 5% and 4% share ₹500'() {
    const log = [{ card: 'axis-ace', grp: 'fast', special: 250, date: '2026-12-05' }];
    assert.equal(v('axis-ace', 'billgpay', 5000), 250); assert.equal(v('axis-ace', 'swiggy', 10000, { log }), 250); assert.equal(v('axis-ace', 'shop', 15000), 225);
    assert.equal(v('axis-ace', 'bill', 5000), 0);
  },
  'Airtel: bank example, bill cashback limited by base cashback'() {
    const opts = { usual: 25000 };
    assert.equal(v('axis-airtel', 'recairtel', 2500, { opts }), 500); assert.equal(v('axis-airtel', 'billairtel', 4000, { opts }), 250);
    assert.equal(v('axis-airtel', 'recairtel', 2500, { opts: { usual: 0 } }), 0);
  },
  'Flipkart Axis: bank example, quarterly limit'() {
    const log = [{ card: 'axis-flipkart', grp: 'flipkart', special: 3000, date: '2026-10-20' }];
    assert.equal(v('axis-flipkart', 'flipkart', 30000, { log }), 1000);
    assert.equal(v('axis-flipkart', 'flipkart', 30000, { log: [{ ...log[0], date: '2026-09-20' }] }), 1500);
  },
  'last month does not use up this month'() {
    const log = [{ card: 'hdfc-millennia', grp: 'five', special: 1000, date: '2026-11-30' }];
    assert.equal(v('hdfc-millennia', 'amazon', 1000, { log }), 50); assert.equal(v('hdfc-millennia', 'amazon', 1000, { log: [{ ...log[0], date: '2026-12-01' }] }), 0);
  },
  'minimum order'() { assert.equal(v('hdfc-swiggy', 'swiggy', 248), 2.48); assert.equal(v('hdfc-swiggy', 'swiggy', 249), 24.9); assert.equal(v('hdfc-swiggy', 'swiggy', 99), 0); assert.equal(v('axis-airtel', 'zomato', 400), 4); },
  'Amazon Prime switch'() { assert.equal(v('icici-amazon', 'amazon', 1000), 50); assert.equal(v('icici-amazon', 'amazon', 1000, { opts: { prime: false } }), 30); },
  'HPCL: fuel only at HPCL, ₹200 and 400-point limits'() { assert.equal(v('icici-hpcl', 'hpcl', 10000), 200); assert.equal(v('icici-hpcl', 'pump', 1000), 0); assert.equal(v('icici-hpcl', 'supermarket', 5000), 100); },
  'your own point value'() { assert.equal(v('hdfc-infinia', 'shop', 1500, { opts: { pv: 0.3 } }), 15); },
  'the best card changes when its limit runs out'() {
    const w = ['hdfc-millennia', 'axis-flipkart'].map(C);
    assert.equal(rank(w, P('swiggy'), 1000, { now })[0].card.id, 'hdfc-millennia');
    const log = [{ card: 'hdfc-millennia', grp: 'five', special: 980, date: '2026-12-02' }];
    assert.equal(rank(w, P('swiggy'), 1000, { now, log })[0].card.id, 'axis-flipkart');
  },
  'a shop that sells both ways follows the Online / In a shop switch'() {
    const e = (c, p) => +earn(C(c), p, 1000, { now }).value.toFixed(2);
    assert.equal(e('sbi-cashback', P('croma')), 50); assert.equal(e('sbi-cashback', shop('croma')), 10);
    assert.equal(e('sbi-titan', shop('titan')), 75); assert.equal(e('sbi-titan', P('titan')), 15);
    assert.equal(e('sbi-simplyclick', P('dominos')), 25); assert.equal(e('sbi-simplyclick', shop('dominos')), 2.5);
  },
  'bank figures for the new cards'() {
    assert.equal(v('sbi-flipkart', 'myntra', 1000), 75); assert.equal(v('sbi-flipkart', 'flipkart', 2999), 149.95); assert.equal(v('sbi-flipkart', 'flipkart', 200000), 4000);
    assert.equal(v('sbi-bpcl', 'bpcl', 4000), 130); assert.equal(v('sbi-bpcl-octane', 'bpcl', 4000), 250); assert.equal(v('sbi-bpcl', 'hpcl', 4000), 0);
    assert.equal(v('sbi-phonepe-black', 'billphonepe', 1000), 100); assert.equal(v('sbi-phonepe-black', 'bill', 1000), 0);
    assert.equal(v('kotak-indianoil', 'iocl', 7500), 300); assert.equal(v('rbl-indianoil-xtra', 'iocl', 1000), 75);
    assert.equal(v('hsbc-live', 'supermarket', 20000), 1200); assert.equal(v('idfc-wealth', 'restaurant', 2000), 25); assert.equal(v('idfc-wealth', 'bill', 2000), 2.5);
    assert.equal(v('axis-shoppersstop', 'shop', 150000), 750); assert.equal(v('amex-smartearn', 'zomato', 500), 25);
  },
  'limit per payment'() { assert.equal(v('rbl-jalsa', 'zepto', 500), 25); assert.equal(v('rbl-jalsa', 'zepto', 5000), 50); },
  'a site you typed in uses its type'() {
    const site = { id: 'site-1', name: 'My shop', cat: 'grocery', where: 2, online: true };
    assert.equal(earn(C('kotak-cashback'), site, 1000, { now }).value, 50); assert.equal(earn(C('kotak-cashback'), { ...site, online: false }, 1000, { now }).value, 5);
  },
  'a card you typed in'() {
    const c = own({ id: 'own-1', name: 'X', bank: '', online: 2, shop: 1, cap: 100, bills: false, extra: [{ place: 'zepto', pct: 5 }] }), e = (p, a, log = []) => earn(c, P(p), a, { now, log }).value;
    assert.equal(e('zepto', 1000), 50); assert.equal(e('zepto', 9000), 100); assert.equal(e('amazon', 1000), 20); assert.equal(e('shop', 1000), 10); assert.equal(e('bill', 1000), 0); assert.equal(e('pump', 1000), 0);
  },
  'Tiger steps up with yearly spend (bank example: ₹6 lakh gives 20,000 points)'() {
    assert.equal(v('indus-tiger', 'amazon', 600000), 8000); assert.equal(v('indus-tiger', 'amazon', 1000, { opts: { spent: 600000 } }), 24);
    assert.equal(v('indus-tiger', 'bill', 1000, { opts: { spent: 600000 } }), 4); assert.equal(v('indus-tiger', 'pump', 1000), 0);
  },
  'Edge+ needs ₹15,000 a cycle for its shopping rate, with limits per payment and per shop'() {
    const opts = { over15: true }, log = [{ card: 'csb-edgeplus', grp: 'shop:amazon', special: 500, base: 0, date: '2026-12-05' }];
    assert.equal(v('csb-edgeplus', 'amazon', 1000), 10); assert.equal(v('csb-edgeplus', 'amazon', 1000, { opts }), 100); assert.equal(v('csb-edgeplus', 'amazon', 9000, { opts }), 200);
    assert.equal(v('csb-edgeplus', 'amazon', 2000, { opts, log }), 100); assert.equal(v('csb-edgeplus', 'flipkart', 2000, { opts, log }), 200); assert.equal(v('csb-edgeplus', 'bill', 1000, { opts }), 0);
  },
  'Eterna'() { assert.equal(v('bob-eterna', 'amazon', 1000), 37.5); assert.equal(v('bob-eterna', 'shop', 1000), 7.5); assert.equal(v('bob-eterna', 'bill', 1000), 7.5); assert.equal(v('bob-eterna', 'restaurant', 1000), 37.5); },
  'a year of spending'() {
    const am = [[P('amazon'), 10000]], c = C('sbi-cashback');
    assert.deepEqual([year([c], am, { now }).rewards, +year([c], am, { now }).fees.toFixed(2)], [6000, 1178.82]);
    assert.equal(year([c], [[P('amazon'), 100000]], { now }).rewards, 24000 + 0); // ₹2,000 a month limit
    assert.equal(year([c], [[P('amazon'), 20000]], { now }).fees, 0); // over the ₹2 lakh waiver target
    assert.equal(year([], am, { now }).net, 0);
    const two = year([c, C('icici-amazon')], am, { now }); assert(two.rewards >= 6000);
  },
  'every card name fits its card in one or two lines'() { for (const c of D.CARDS) { const h = A.face(c); assert(h.includes(A.esc(c.bank)) && !/NaN|undefined/.test(h), c.id); } },
  'calculators'() {
    const t = require('./tools.js'), near = (a, b) => assert(Math.abs(a - b) < 0.5, `${a} not ${b}`);
    const one = t.fixed(1000, 3.5, 5000); assert.equal(one.months, 1); near(one.extra, 41.3); // 3.5% + 18% GST on it
    const m = t.minDue(50000, 3.5); assert(m.months > 200 && !m.never && m.extra > 50000, JSON.stringify(m));
    assert(t.minDue(50000, 6).never); assert(t.fixed(50000, 3.5, 1000).never); assert(t.fixed(50000, 3.5, 5000).months < 15);
    const e = t.emi(12000, 1, 12, 100, 5); near(e.gst, (12000 - 12000 / 1.01) * .18); near(e.fees, 118); near(e.lost, 600); near(t.emi(6000, 6, 0, 0, 0).total, 0);
    near(t.worth(1000, 5, 1), 29500); assert.equal(t.worth(1000, 1, 1), Infinity);
  },
  'every place has a colour and a picture, and every picture is there'() {
    const fs = require('fs'), have = (n) => fs.existsSync(`${__dirname}/pics/${n}.webp`);
    for (const p of D.PLACES) { assert(/^#/.test(A.tile(p)), p.id); assert(have(A.shows(p)), p.id); }
    for (const n of A.FILES) assert(have(n), n);
    for (const [, f] of fs.readFileSync(__dirname + '/sw.js', 'utf8').matchAll(/'([\w./-]+\.(?:js|css|html|png|svg|woff2|webmanifest))'/g)) assert(fs.existsSync(__dirname + '/' + f), f);
    for (const f of fs.readdirSync(__dirname + '/pics')) if (f.endsWith('.webp')) assert(A.FILES.includes(f.slice(0, -5)), 'unused ' + f);
    for (const id of Object.keys(A.TILE)) assert(P(id), 'colour without a place: ' + id);
    for (const [n] of D.SECTIONS) assert(have(A.SEC[n]), n); for (const k of Object.keys(D.CATS)) assert(A.CATPIC[k] && A.KIND[k], k);
  },
};
Object.assign(T, {
  'plan prices and dates'() {
    const P = require('./pro.js');
    assert.deepEqual(P.PLANS.map((p) => [p.m, p.price, P.saving(p), P.monthly(p)]), [[1, 100, 0, 100], [6, 400, 200, 67], [12, 666, 534, 56]]);
    assert.equal(P.last('2026-12-22', 1), '2027-01-21'); assert.equal(P.last('2027-01-31', 1), '2027-02-28'); assert.equal(P.last('2027-01-01', 12), '2027-12-31'); assert.equal(P.last('2027-08-31', 6), '2028-02-29');
  },
  'plans stay off until there is a way to pay'() { const P = require('./pro.js'); if (!P.SET.upi && !Object.keys(P.SET.links).length) assert.equal(P.state({ trial: '2020-01-01', seen: '', keys: [] }, '2026-12-22').pro, true); },
  'trial, free, paid, and switched-off keys'() {
    const P = fresh({ upi: 'a@b', blocked: ['BLOCK'] }), st = (o, d) => P.state({ trial: '2026-12-01', seen: '', keys: [], ...o }, d);
    assert.deepEqual([st({}, '2026-12-01').left, st({}, '2026-12-15').left, st({}, '2026-12-16').kind], [15, 1, 'free']);
    assert.equal(st({ seen: '2026-12-20' }, '2026-12-02').kind, 'free'); // date turned back
    assert.equal(st({}, '2026-12-10').next, '2026-12-16'); // buying during the trial keeps the days left
    const k = (id) => [{ id, start: '2026-12-16', end: '2027-01-15' }];
    assert.deepEqual([st({ keys: k('AAAAA') }, '2027-01-15').kind, st({ keys: k('AAAAA') }, '2027-01-16').kind, st({ keys: k('BLOCK') }, '2026-12-20').kind, st({ keys: k('AAAAA') }, '2026-12-20').next], ['paid', 'free', 'free', '2027-01-16']);
  },
  async 'a key works only when our secret made it and nothing was changed'() {
    const P = require('./pro.js'), s = globalThis.crypto.subtle, b = (x) => Buffer.from(x).toString('base64url');
    const pair = () => s.generateKey({ name: 'ECDSA', namedCurve: 'P-256' }, true, ['sign', 'verify']), a = await pair(), pub = b(await s.exportKey('raw', a.publicKey)), sec = b(await s.exportKey('pkcs8', a.privateKey));
    const key = await P.make(sec, 6, '2026-12-22'), ok = await P.check(' ' + key.slice(0, 40) + '\n' + key.slice(40) + ' ', pub);
    assert.deepEqual([ok.m, ok.start, ok.end], [6, '2026-12-22', '2027-06-21']);
    assert.equal(await P.check(key.replace('20270621', '20290621'), pub), null); assert.equal(await P.check(key), null); assert.equal(await P.check('PME-hello', pub), null);
  },
  'backup: comes back the same, and a harmful file brings nothing in'() {
    const B = require('./backup.js'), X = '"><img src=x onerror=alert(1)>', e = { id: 'a1', date: '2026-12-01', card: 'sbi-cashback', place: 'amazon', pn: 'Amazon', amount: 1000, value: 50, best: 50, bestCard: 'sbi-cashback', grp: 'online', special: 50, base: 0 };
    const S = { mine: ['sbi-cashback', 'own-abc'], own: [{ id: 'own-abc', name: 'My card', bank: 'Bank', online: 2, shop: 1, cap: 0, bills: false, extra: [{ place: 'zepto', pct: 5 }] }], sites: [{ id: 'site-x1', name: 'Shop', cat: 'food', where: 2, own: true }], opts: { 'icici-amazon': { prime: false } }, log: [e], plan: { amazon: 3000 }, pass: 'private' };
    const b = B.read(B.make(S, '2026-12-22')); for (const k of ['mine', 'own', 'sites', 'opts', 'log', 'plan']) assert.deepEqual(b[k], S[k], k); assert(!B.make(S, '').includes('private'));
    const phone = { mine: ['hdfc-swiggy'], own: [], sites: [], opts: {}, log: [e, { ...e, id: 'b2', date: '2026-11-01' }], plan: null, amount: 7 }, m = B.merge(phone, b); assert.deepEqual([m.mine, m.log.map((x) => x.id), m.amount], [['hdfc-swiggy', 'sbi-cashback', 'own-abc'], ['b2', 'a1'], 7]);
    for (const t of ['', 'x', '[]', 'null', '{"app":"other","v":1}', '{"app":"plastic-money-edge","v":1}']) assert.equal(B.read(t), null);
    const bad = B.read(JSON.stringify({ app: 'plastic-money-edge', v: 1, mine: ['sbi-cashback', X, ['sbi-cashback'], 5], own: [{ ...S.own[0], id: X }, { ...S.own[0], id: 'own-n', name: '4111 1111 1111 1111' }, { ...S.own[0], id: 'own-o', online: X, extra: [{ place: X, pct: X }] }], sites: [{ id: 'site-a', name: 'a', cat: 'constructor' }, { id: ['site-a'], name: 'a', cat: 'food' }], opts: { 'icici-amazon': { prime: X, pv: X }, __proto__: { a: 1 } }, log: [{ ...e, id: X }, { ...e, date: X }, { ...e, date: '2026-13-01' }, { ...e, card: X }, { ...e, amount: X }, { ...e, place: X, grp: X, value: X, best: X, bestCard: X }], plan: { [X]: 5, amazon: X } }));
    assert(!JSON.stringify(bad).includes('<img')); assert.deepEqual([bad.mine, bad.own.length, bad.own[0].online, bad.sites, bad.opts, bad.log.length, bad.log[0].place, bad.plan], [['sbi-cashback'], 1, 0, [], {}, 1, 'other', null]);
  },
  'browser safety rule: on every page, and it allows what is switched on'() {
    const fs = require('fs'), P = require('./pro.js'), pages = fs.readdirSync(__dirname).filter((f) => f.endsWith('.html')); assert(pages.length >= 7);
    for (const f of pages) { const h = fs.readFileSync(__dirname + '/' + f, 'utf8'), c = (h.match(/Content-Security-Policy" content="([^"]+)"/) || [])[1]; assert(c, f); assert(!/script-src[^;]*(unsafe|\*[ ;])/.test(c), f); assert(!/<script(?! src="[\w.]+")|\son\w+=/.test(h), f + ' has code inside the page'); if (f === 'app.html' && P.SET.auto) assert(c.includes(new URL(P.SET.auto).origin), 'Add the autopay address after connect-src in app.html'); }
    assert(!pages.includes('keys.html'));
  },
  async 'helper: sign in, trial, autopay, renewal, cancel, block and delete'() {
    const W = await import('./autopay/worker.js'), P = require('./pro.js'), s = globalThis.crypto.subtle, b = (x) => Buffer.from(x).toString('base64url'), EC = { name: 'ECDSA', namedCurve: 'P-256' }, RS = { name: 'RSASSA-PKCS1-v1_5', modulusLength: 2048, publicExponent: new Uint8Array([1, 0, 1]), hash: 'SHA-256' };
    const [a, g, bad] = await Promise.all([s.generateKey(EC, true, ['sign', 'verify']), s.generateKey(RS, true, ['sign', 'verify']), s.generateKey(RS, true, ['sign', 'verify'])]), pub = b(await s.exportKey('raw', a.publicKey)), SITE = 'https://site.test';
    const kv = {}, DB = { get: async (k, t) => (k in kv ? (t ? JSON.parse(kv[k]) : kv[k]) : null), put: async (k, v) => { kv[k] = v; }, delete: async (k) => { delete kv[k]; } };
    const env = { GOOGLE_ID: 'app', RZP_ID: 'rzp', RZP_SECRET: 's', PRO_SECRET: b(await s.exportKey('pkcs8', a.privateKey)), PLAN_1: 'plan_1', PLAN_6: 'plan_6', PLAN_12: 'plan_12', SITE, DB }, now = Date.parse('2026-12-22T12:00+05:30') / 1000, at = (d) => Date.parse(d + 'T06:00+05:30') / 1000;
    const token = async (d, k = g) => { const m = b(JSON.stringify({ alg: 'RS256', kid: 'k1' })) + '.' + b(JSON.stringify({ aud: 'app', iss: 'https://accounts.google.com', exp: now + 3600, email: 'Me@x.in', email_verified: true, ...d })); return m + '.' + b(await s.sign(RS.name, k.privateKey, Buffer.from(m))); };
    const jwk = { ...(await s.exportKey('jwk', g.publicKey)), kid: 'k1' }, subs = {}; let sent, n = 0; const real = globalThis.fetch;
    globalThis.fetch = async (u, o) => {
      if (/googleapis/.test(u)) return new Response(JSON.stringify({ keys: [jwk] })); sent = o.body && JSON.parse(o.body); const id = u.split('/')[5];
      if (!id) { const x = { id: 'sub_ABCDEFGH' + ++n, status: 'created', created_at: now, ...sent }; subs[x.id] = x; return new Response(JSON.stringify(x)); }
      if (/cancel$/.test(u)) subs[id].status = 'cancelled'; return new Response(JSON.stringify(subs[id] || {}), { status: subs[id] ? 200 : 400 });
    };
    const ask = async (p, d, t = now, origin = SITE) => { const r = await W.handle(new Request('https://w.test' + p, { method: 'POST', headers: { origin }, body: JSON.stringify(d) }), env, t); return { code: r.status, ...(await r.json()) }; };
    try {
      for (const [d, k] of [[{ aud: 'other' }], [{ iss: 'https://evil.test' }], [{ exp: now - 1 }], [{ email_verified: false }], [{}, bad]]) assert.equal((await ask('/login', { token: await token(d, k) })).code, 401);
      assert.equal((await ask('/login', { token: 'x' })).code, 401); assert.equal((await ask('/login', { token: await token({}) }, now, 'https://evil.test')).code, 403);
      const me = await ask('/login', { token: await token({}) }), pass = me.pass; assert.deepEqual([me.email, me.trial, me.auto], ['me@x.in', '2026-12-22', null]);
      assert.equal((await ask('/me', { pass: pass.slice(0, -4) + 'AAAA' })).code, 401); assert.equal((await ask('/me', {})).code, 401); assert.equal((await ask('/start', { pass, m: 2 })).code, 400);
      const keptKv = kv['u:me@x.in']; delete kv['u:me@x.in']; assert.equal((await ask('/start', { pass, m: 1 })).code, 200); assert.equal((await ask('/me', { pass }, now + 700 + 0)).code, 200); kv['u:me@x.in'] = keptKv; // storage slow to show a new account
      const id = (await ask('/start', { pass, m: 1, from: '2027-01-06' })).id; assert.deepEqual([sent.plan_id, sent.start_at, sent.notes.email], ['plan_1', at('2027-01-06'), 'me@x.in']);
      assert.equal((await ask('/check', { pass, id })).auto.on, false); // opened, never paid
      subs[id].status = 'authenticated'; let r = (await ask('/check', { pass, id })).auto; assert.deepEqual([r.on, r.key], [true, null]); // the trial covers these days
      assert.equal((await ask('/start', { pass, m: 12 })).code, 409); // no second autopay
      const other = (await ask('/login', { token: await token({ email: 'you@x.in' }) })).pass; for (const p of ['/check', '/cancel']) assert.equal((await ask(p, { pass: other, id })).code, 400); // not theirs
      Object.assign(subs[id], { status: 'active', current_start: at('2027-01-06'), current_end: at('2027-02-06') }); r = (await ask('/me', { pass }, at('2027-01-10'))).auto;
      let k = await P.check(r.key, pub); assert.deepEqual([k.m, k.end], [1, '2027-02-09']); const one = k.id;
      subs[id].current_end = at('2027-03-06'); k = await P.check((await ask('/me', { pass }, at('2027-02-10'))).auto.key, pub); assert.deepEqual([k.id, k.end], [one, '2027-03-09']); // renewed
      env.BLOCKED = 'a@b.c, ME@x.in'; assert.equal((await ask('/me', { pass }, at('2027-02-10'))).auto.key, null); env.BLOCKED = '';
      assert.equal((await ask('/forget', { pass }, at('2027-02-10'))).code, 409); // autopay still on
      r = (await ask('/cancel', { pass, id }, at('2027-02-10'))).auto; k = await P.check(r.key, pub); assert.deepEqual([r.on, k.end], [false, '2027-03-06']); // keeps the paid days
      assert.equal((await ask('/me', { pass }, at('2027-03-07'))).auto, null);
      assert.equal((await ask('/forget', { pass }, at('2027-03-07'))).ok, true); assert.equal((await ask('/me', { pass }, at('2027-03-07'))).code, 401); assert(!JSON.stringify(kv).includes('me@x.in'));
      assert.equal((await ask('/login', { token: await token({ exp: at('2027-03-08') }) }, at('2027-03-07'))).trial, '2026-12-22'); // no second trial
      // One trial per phone: another email gets the first one's dates, and an email with its own trial keeps it
      const T = (e, phone, day) => token({ email: e, exp: at('2099-01-01') }).then((token) => ask('/login', { token, phone }, at(day))), F = 'ab'.repeat(16); let z = await T('p1@x.in', F, '2027-04-01'); assert.deepEqual([z.trial, z.used], ['2027-04-01', false]);
      z = await T('p2@x.in', F, '2027-05-01'); assert.deepEqual([z.trial, z.used], ['2027-04-01', true]); z = await T('p2@x.in', 'cd'.repeat(16), '2027-05-02'); assert.equal(z.trial, '2027-04-01'); z = await T('p3@x.in', 'cd'.repeat(16), '2027-05-02'); assert.deepEqual([z.trial, z.used], ['2027-05-02', false]);
      z = await T('p4@x.in', "x' or 1", '2027-05-03'); assert.equal(z.used, false); assert(!JSON.stringify(kv).includes(F));
    } finally { globalThis.fetch = real; }
  },
});
function fresh(set) { const f = require.resolve('./pro.js'), old = require.cache[f]; delete require.cache[f]; globalThis.KC_SELL = set; const P = require('./pro.js'); delete globalThis.KC_SELL; require.cache[f] = old; return P; }
(async () => {
let bad = 0;
for (const [n, f] of Object.entries(T)) { try { await f(); console.log('ok   ' + n); } catch (e) { bad++; console.log('FAIL ' + n + '\n     ' + e.message.split('\n').slice(0, 6).join(' ')); } }
process.exit(bad ? 1 : 0);
})();
