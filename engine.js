// Works out what a card earns on one payment.
(function (root) {
  const EPS = 1e-9;
  const raw = (r, amt, pv) => (r.pct != null ? amt * r.pct / 100 : Math.floor(amt / r.per + EPS) * r.pts * pv);
  // Slabs: each part of the payment earns at the step the yearly spend has reached
  function slabbed(r, amt, pv, spent) {
    let from = 0, value = 0;
    for (const [to, times] of r.slabs) { value += raw(r, Math.max(0, Math.min(to, spent + amt) - Math.max(from, spent)), pv) * times; from = to; }
    return value;
  }
  const rateOf = (r, pv) => (r.pct != null ? r.pct : r.pts * pv / r.per * 100);

  function periodStart(per, now) {
    return new Date(now.getFullYear(), per === 'quarter' ? Math.floor(now.getMonth() / 3) * 3 : now.getMonth(), 1);
  }
  // log: [{card, grp, special, base, date}] where special = ₹ earned under grp's cap, base = ₹ earned at the base rate
  function sum(log, card, now, per, pick) {
    const from = periodStart(per, now), to = new Date(from.getFullYear(), from.getMonth() + (per === 'quarter' ? 3 : 1), 1);
    return log.reduce((s, e) => {
      const d = new Date(e.date + 'T00:00');
      return e.card === card.id && d >= from && d < to ? s + pick(e) : s;
    }, 0);
  }

  function matches(r, place, opts) {
    // “All online spends” often leaves gift cards out, so only a rate that names them counts
    if (place.cat === 'gift' && !r.places && !(r.cats || []).includes('gift')) return false;
    if (r.places && !r.places.includes(place.id)) return false;
    if (r.cats && !r.cats.includes(place.cat)) return false;
    if (r.online != null && r.online !== place.online) return false;
    if (r.when && opts[r.when[0]] !== r.when[1]) return false;
    return true;
  }

  function earn(card, place, amount, { opts = {}, log = [], now = new Date() } = {}) {
    const o = { ...(card.opt ? { [card.opt.key]: card.opt.def } : {}), ...opts };
    const pv = o.pv != null ? o.pv : (card.pv || 1);
    const out = { card, value: 0, special: 0, base: 0, rate: 0, grp: '', cap: null, capLeft: null, capPer: 'month', why: '', note: '' };
    if (!(amount > 0)) return out;
    if (place.bank && card.bank !== place.bank) return { ...out, why: 'bank' };
    let tooSmall = null;
    // A rate for a named place beats the no-reward list (ACE pays on bills through Google Pay)
    let rule = card.rules.find((r) => {
      if (!matches(r, place, o)) return false;
      if (card.none.includes(place.cat) && !r.places) return false;
      if (r.min && amount < r.min) { tooSmall = tooSmall || r; return false; }
      return true;
    });
    if (!rule) {
      if (card.none.includes(place.cat)) return { ...out, why: 'none' };
      // Every rate on the card has a minimum and this payment is below all of them
      if (tooSmall && card.rules.some((r) => r.min && r.pct === card.base.pct && matches(r, place, o))) return { ...out, why: 'min', min: tooSmall.min };
      rule = card.base;
    }
    let full = rule.slabs ? slabbed(rule, amount, pv, o.spent || 0) : raw(rule, amount, pv);
    if (rule.tx) full = Math.min(full, rule.tx * (rule.pct != null ? 1 : pv));
    out.rate = rule.slabs ? full / amount * 100 : rateOf(rule, pv);
    out.note = rule.note || ''; if (rule.cash) out.cash = true; // real cashback on a card that otherwise gives points
    if (tooSmall) out.min = tooSmall.min;
    if (place.cat === 'gift' && rule === card.base && !card.gifts) out.note = 'We found no clear gift card rule for this card, so this is its normal rate. Try a small one first.';
    if (rule === card.base) return { ...out, value: full, base: full, why: tooSmall ? 'min' : 'base' };

    out.grp = rule.each ? rule.grp + ':' + place.id : rule.grp;
    out.capPer = rule.capPer || 'month';
    if (rule.capBase) out.cap = rule.capBase * Math.max(raw(card.base, o.usual || 0, pv), sum(log, card, now, 'month', (e) => e.base || 0));
    else if (rule.cap != null) out.cap = rule.cap * (rule.pct != null ? 1 : pv);
    if (out.cap == null) return { ...out, value: full, special: full, why: 'special' };

    const used = sum(log, card, now, out.capPer, (e) => (e.grp === out.grp ? e.special || 0 : 0));
    out.capLeft = Math.max(0, out.cap - used);
    if (full <= out.capLeft + EPS) return { ...out, value: full, special: full, why: 'special' };
    const left = full > 0 ? amount * (1 - out.capLeft / full) : 0;
    const extra = rule.after === 'base' ? raw(card.base, left, pv) : 0;
    return { ...out, value: out.capLeft + extra, special: out.capLeft, base: extra, why: 'capped' };
  }

  // Best first. Ties: the card with more of its limit left, then the cheaper one.
  function rank(cards, place, amount, ctx = {}) {
    return cards.map((c) => earn(c, place, amount, { ...ctx, opts: (ctx.opts || {})[c.id] }))
      .sort((a, b) => (Math.abs(b.value - a.value) > 0.005 ? b.value - a.value : (b.capLeft ?? Infinity) - (a.capLeft ?? Infinity) || (a.card.fee || 0) - (b.card.fee || 0)) || 0);
  }

  // A year with these cards: each monthly spend is split into four payments, and every payment goes to the best card
  // left. spends: [[place, ₹ a month]]. Limits by quarter are counted as a third a month.
  function year(cards, spends, { opts = {}, now = new Date() } = {}) {
    const wallet = cards.map((c) => ({ ...c, rules: c.rules.map((r) => (r.capPer === 'quarter' ? { ...r, cap: r.cap / 3, capPer: 'month' } : r)) }));
    const log = [], date = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-01`, spent = {};
    let rewards = 0;
    for (let i = 0; i < 4 && wallet.length; i++) for (const [place, amt] of spends) {
      if (!(amt > 0)) continue;
      const b = rank(wallet, place, amt / 4, { opts, log, now })[0];
      rewards += b.value * 12; if (b.value) spent[b.card.id] = (spent[b.card.id] || 0) + amt * 3;
      log.push({ card: b.card.id, grp: b.grp, special: b.special, base: b.base, date });
    }
    // Fees carry 18% GST and drop when the yearly spend reaches the bank's waiver target
    const fees = cards.reduce((s, c) => s + (c.waive && (spent[c.id] || 0) >= c.waive ? 0 : (c.fee || 0) * 1.18), 0);
    return { rewards, fees, net: rewards - fees, spent };
  }

  // Turns a card the person typed in ({id, bank, name, online, shop, cap, bills, extra: [{places, pct}]}) into a rate card
  function own(d) {
    const cap = d.cap > 0 ? { cap: d.cap } : {};
    return {
      id: d.id, bank: d.bank || 'My card', name: d.name, col: ['#3f3f46', '#a1a1aa'], seen: 'you', fee: 0, own: d,
      none: ['fuel', 'rent', 'wallet', 'govt', ...(d.bills ? [] : ['utility', 'telecom', 'insurance', 'education'])],
      rules: [...(d.extra || []).map((x) => ({ grp: 'extra', places: [x.place], pct: x.pct, ...cap })), { grp: 'online', online: true, pct: d.online }],
      base: { pct: d.shop },
    };
  }

  // Card search. Forgives small spelling mistakes ("ashwa"), spaces and words like "card" or "credit"
  const plain = (s) => String(s).toLowerCase().replace(/[’'`]/g, '').replace(/[^a-z0-9+]+/g, ' ').trim();
  const near = (x, y) => { // same word with one letter wrong, missing or extra. Double letters don’t matter
    const a = x.replace(/(.)\1+/g, '$1'), b = y.replace(/(.)\1+/g, '$1');
    if (Math.abs(a.length - b.length) > 1) return false;
    let i = 0, j = 0, off = 0;
    while (i < a.length && j < b.length) { if (a[i] === b[j]) { i++; j++; } else { if (off++) return false; const d = a.length - b.length; if (d >= 0) i++; if (d <= 0) j++; } }
    return off + (a.length - i) + (b.length - j) <= 1;
  };
  // Other names people type
  const ALSO = { 'sbi-doctors': 'medical', 'sbi-doctors-ima': 'medical', 'hdfc-diners-black': 'dcb', 'icici-emeralde-private': 'epm metal', 'csb-edgeplus': 'upi', 'pnb-kiwi': 'upi', 'yes-kiwi': 'upi', 'axis-gpay-flex': 'gpay', 'sbi-kvb-platinum': 'kvb', 'sbi-kvb-signature': 'kvb', 'amex-platinum': 'charge' };
  const ALSOBANK = { PNB: 'punjab national', 'American Express': 'amex', 'Standard Chartered': 'sc scb', BOBCARD: 'bank of baroda', 'IDFC FIRST Bank': 'idfc' };
  function find(cards, text) {
    const words = plain(text).split(' ').filter((w) => w && !/^(credit|cards?|bank|the|my)$/.test(w));
    if (!words.length) return cards;
    const list = cards.map((c) => { const t = plain([c.bank, c.name, ALSOBANK[c.bank] || '', ALSO[c.id] || ''].join(' ')); return { c, tight: t.replace(/ /g, ''), parts: t.split(' ') }; });
    const hit = list.filter((x) => words.every((w) => x.tight.includes(w)) || x.tight.includes(words.join('')));
    if (hit.length) return hit.map((x) => x.c);
    return list.filter((x) => words.every((w) => x.tight.includes(w) || (w.length > 3 && x.parts.some((p) => near(w, p) || near(w, p.slice(0, w.length)))))).map((x) => x.c);
  }

  const api = { earn, rank, own, year, find };
  if (typeof module !== 'undefined') module.exports = api; else root.KC = api;
})(this);
