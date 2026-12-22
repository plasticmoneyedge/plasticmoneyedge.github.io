const { CARDS, PLACES, CHECKED } = KC_DATA, { pic, face, buddy, stage, tile, shows, icon, inr, esc } = KC_ART, $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
document.body.insertAdjacentHTML('afterbegin', KC_ART.DEFS);
const card = (id) => CARDS.find((c) => c.id === id), at = (id) => { const p = PLACES.find((x) => x.id === id); return { ...p, online: p.where !== 0 }; };
const calm = matchMedia('(prefers-reduced-motion:reduce)'), full = (c) => c.bank + ' ' + c.name;
const tileOf = (p) => `<i style="--t:${tile(p)}">${pic(shows(p))}</i>`;
$('#checked').textContent = CHECKED;
$('#count').textContent = `${CARDS.length} cards from ${new Set(CARDS.map((c) => c.bank)).size} banks, at ${PLACES.length} shops, apps and bills`;

// ---- what this browser already has saved by the app ----
let saved = {}; try { saved = JSON.parse(localStorage.getItem('kc.v1') || '{}') || {}; } catch (e) {}
const old = (Array.isArray(saved.mine) ? saved.mine : []).filter(card);
if (saved.mine && saved.mine.length) $$('.cta .btn:first-child,.last .btn').forEach((b) => { b.textContent = 'Open my wallet'; });

// ---- search at the top: tap a match to open the app with that card picked ----
$('#hfind').insertAdjacentHTML('afterbegin', icon('find'));
$('#hq').oninput = (e) => {
  const q = e.target.value.trim(), l = q ? KC.find(CARDS, q).slice(0, 5) : [], box = $('#hits');
  box.hidden = !q;
  box.innerHTML = l.map((c) => `<li><a href="app.html?add=${c.id}">${face(c, 1)}<div class="g"><b>${esc(full(c))}</b><span>Tap to add</span></div></a></li>`).join('') || '<li><a href="app.html?own=1"><div class="g"><b>We don’t have that card yet</b><span>Tap to add it yourself</span></div></a></li>';
};

// ---- hero: one example after another, worked out by the same engine as the app ----
const LINES = [
  ['zepto', 1200, 'Doodh, bread, cashback.'], ['swiggy', 600, 'Biryani bhi, bachat bhi.'], ['myntra', 2000, 'New kurta. Right card.'],
  ['billgpay', 3000, 'Bijli bill se bhi kamai.'], ['amazon', 2500, 'Cart ready. Card ready.'],
];
const CREW = ['sbi-cashback', 'hdfc-millennia', 'axis-ace', 'axis-flipkart', 'hdfc-swiggy', 'icici-amazon'].map(card);
let turn = 0;
function hero() {
  const [id, amt, line] = LINES[turn % LINES.length], p = at(id), b = KC.rank(CREW, p, amt, {})[0];
  $('#show').innerHTML = `${stage(['hi', 'love', 'happy'][turn % 3], `${inr(b.value)} back!`, b.card, 'tall')}<div class="wish">${tileOf(p)}<div><b>${line}</b><span>${inr(amt)} at ${esc(p.name)}: ${esc(full(b.card))}</span></div></div>`;
  if (turn) $$('#show .who').forEach((e) => { e.style.animation = 'none'; });
}
hero();
if (!calm.matches) setInterval(() => { if (!document.hidden && scrollY < 700) { turn++; hero(); } }, 4200);

// ---- moving belt of shops ----
const BELT = ['amazon', 'swiggy', 'zepto', 'flipkart', 'uber', 'myntra', 'blinkit', 'iocl', 'makemytrip', 'zomato', 'bookmyshow', 'nykaa', 'bigbasket', 'irctc', 'tanishq', 'croma'].map((i) => PLACES.find((p) => p.id === i)).filter(Boolean);
const run = BELT.map((p) => `<span>${tileOf(p)}${esc(p.name)}</span>`).join('');
$('#belt').innerHTML = `<div>${run}</div><div aria-hidden="true">${run}</div>`;

// ---- try it ----
const STRIP = [...new Set([...old, 'sbi-cashback', 'hdfc-swiggy', 'axis-ace', 'hdfc-millennia', 'icici-amazon', 'axis-flipkart', 'axis-airtel', 'hdfc-tataneu', 'hsbc-live', 'hdfc-regalia-gold', 'sbi-simplyclick', 'kotak-cashback', 'idfc-millennia', 'indus-tiger', 'csb-edgeplus', 'amex-mrcc'])].map(card).filter(Boolean);
const SHOPS = ['amazon', 'zepto', 'swiggy', 'flipkart', 'myntra', 'zomato', 'blinkit', 'uber', 'bookmyshow', 'makemytrip', 'billgpay', 'restaurant', 'supermarket', 'iocl'];
const have = new Set(old.length ? old : ['sbi-cashback', 'hdfc-swiggy', 'axis-ace']); let shop = 'zepto', amt = 1200, was = '', lastBack = 0, lastGap = 0;
const ctx = { opts: saved.opts || {}, log: saved.log || [] };
$('#have').innerHTML = STRIP.map((c) => `<button data-c="${c.id}" aria-label="${esc(full(c))}">${face(c)}<span class="tick">${icon('check')}</span></button>`).join('');
$('#where').innerHTML = SHOPS.map((id) => `<button class="sign" data-p="${id}">${tileOf(at(id))}<b>${esc(at(id).name)}</b></button>`).join('');
$$('#have button').forEach((b) => b.onclick = () => { const c = b.dataset.c; have.has(c) ? have.delete(c) : have.add(c); answer(); year(); });
$$('#where button').forEach((b) => b.onclick = () => { shop = b.dataset.p; answer(); KC_MOVE.hop($('img', b)); KC_MOVE.travel($('#ans .bar2 i'), $('i', b).getBoundingClientRect(), 560); });
$('#amt').oninput = (e) => { amt = +e.target.value; answer(); };
const fill = (r) => r.style.setProperty('--f', (r.value - r.min) / (r.max - r.min) * 100 + '%');
function answer() {
  $$('#have button').forEach((b) => b.setAttribute('aria-pressed', have.has(b.dataset.c)));
  $$('#where button').forEach((b) => b.setAttribute('aria-pressed', b.dataset.p === shop));
  $('#amtv').textContent = inr(amt); fill($('#amt'));
  const p = at(shop), l = KC.rank([...have].map(card), p, amt, ctx), b = l[0], n = l[1], box = $('#ans');
  const head = `<div class="bar2">${tileOf(p)}<b>${esc(p.name)}</b><span>${inr(amt)}</span></div>`;
  if (!b) box.innerHTML = `${head}${stage('sly', 'Pick a card first.', null, 'wide', [shows(p), 'coin', 'sparkles'])}<div class="mid"><p>Tap at least one card you have.</p></div>`;
  else if (b.value < 0.005) box.innerHTML = `${head}${stage('sad', 'Nothing here.', null, 'wide', [shows(p), 'coin', shows(p)])}<div class="mid"><h2>None of these cards earns here</h2><p class="mute">Try another card or shop.</p></div>`;
  else {
    const more = n ? b.value - n.value : 0;
    box.innerHTML = `${head}${stage(b.value / amt >= 0.03 ? 'love' : 'happy', 'This one!', b.card)}<div class="mid"><p>Pay with <b>${esc(full(b.card))}</b></p><div class="back">${inr(b.value)}</div><p class="mute">back on ${inr(amt)}</p>${n ? `<div class="more">${more > 0.005 ? `${inr(more)} more than ${esc(full(n.card))}` : `Same as ${esc(full(n.card))}`}</div>` : ''}</div>`;
    const same = was === b.card.id + shop; if (same) $$('.up,.who', box).forEach((e) => { e.style.animation = 'none'; });
    KC_MOVE.count($('.back', box), same ? lastBack : 0, b.value, inr, same ? 250 : 700); lastBack = b.value;
  }
  was = b ? b.card.id + shop : '';
  box.insertAdjacentHTML('beforeend', `<a class="btn full" href="app.html" id="take">${have.size ? `Continue with ${have.size === 1 ? 'this card' : `these ${have.size} cards`}` : 'Pick my cards'}</a>`);
  // Hand the picked cards to the app. Cards already saved there are kept
  $('#take').onclick = () => { try { const s = JSON.parse(localStorage.getItem('kc.v1') || '{}') || {}; s.mine = [...new Set([...(s.mine || []), ...have])]; s.place = shop; s.on = true; s.amount = amt; localStorage.setItem('kc.v1', JSON.stringify(s)); } catch (e) {} };
}

// ---- a year with one card against the best card each time ----
const MIX = [['amazon', 18], ['flipkart', 8], ['online', 10], ['blinkit', 16], ['swiggy', 10], ['restaurant', 8], ['supermarket', 10], ['shop', 12], ['billgpay', 8]];
function year() {
  const m = +$('#mon').value; $('#monv').textContent = inr(m); fill($('#mon'));
  const cs = [...have].map(card), sp = MIX.map(([id, s]) => [at(id), m * s / 100]), box = $('#gap');
  if (cs.length < 2) { box.innerHTML = `${buddy('sly')}<p>Pick two or more cards above, and I’ll compare.</p>`; return; }
  const get = (l) => KC.year(l, sp, { opts: ctx.opts }).rewards, ones = cs.map((c) => [c, get([c])]).sort((a, b) => b[1] - a[1]), best = Math.max(get(cs), ones[0][1]), gap = best - ones[0][1];
  const wide = $$('dl i', box).map((e) => getComputedStyle(e).width);
  box.innerHTML = `${buddy(gap >= 500 ? 'shock' : 'happy')}<div><p>${gap >= 1 ? 'You could miss' : 'You miss nothing'}</p><strong>${inr(gap)}</strong><p>a year by using only ${esc(full(ones[0][0]))}</p></div>
    <dl><div><dt>Only that card</dt><dd>${inr(ones[0][1])}</dd><i style="width:${best ? ones[0][1] / best * 100 : 0}%"></i></div><div><dt>Best card each time</dt><dd>${inr(best)}</dd><i class="full" style="width:100%"></i></div></dl>`;
  KC_MOVE.bars($$('dl i', box), wide); KC_MOVE.count($('strong', box), lastGap, gap, inr, 350); lastGap = gap;
}
$('#mon').oninput = year;

// ---- pictures ----
$('#h1').innerHTML = '<div></div>';
const roller = KC_DECK($('#h1 div'), ['sbi-cashback', 'icici-amazon', 'hdfc-millennia', 'axis-flipkart', 'hdfc-swiggy'].map(card));
let seen = false; if ('IntersectionObserver' in window) new IntersectionObserver((l) => { seen = l[0].isIntersecting; }).observe($('#h1'));
if (!calm.matches) setInterval(() => { if (seen && !document.hidden) roller.roll(1); }, 2200);
$('#h2').innerHTML = ['amazon', 'swiggy', 'uber', 'zepto', 'myntra', 'iocl'].map((i) => tileOf(at(i))).join('');
$('#h3').innerHTML = buddy('hi') + pic('coin', 'c1') + pic('coin', 'c2') + pic('sparkles', 'c3');
$('#t1').innerHTML = pic('calendar'); $('#t2').innerHTML = pic('phone'); $('#t3').innerHTML = pic('trophy');
$('#fq').innerHTML = buddy('sly'); $('#bye').innerHTML = buddy('hi') + pic('coin', 'c1') + pic('coin', 'c2') + pic('sparkles', 'c3');

// ---- calculators ----
const long = (m) => { const y = Math.floor(m / 12), r = m % 12; return [y && `${y} year${y > 1 ? 's' : ''}`, r && `${r} month${r > 1 ? 's' : ''}`].filter(Boolean).join(' '); };
function calc(id, fields, out) {
  const box = $('#c-' + id);
  box.innerHTML = `<div class="in">${fields.map(([k, n, v, step = 'any']) => `<div class="field"><label for="${id}-${k}">${n}</label><input type="number" inputmode="decimal" min="0" step="${step}" id="${id}-${k}" value="${v}"></div>`).join('')}</div><div class="out" aria-live="polite"></div>`;
  const go = () => { const v = fields.map(([k]) => Math.max(0, +$(`#${id}-${k}`).value || 0)); $('.out', box).innerHTML = out(...v); };
  $$('input', box).forEach((i) => i.oninput = go); go();
}
const T = KC_TOOLS, line = (a, b) => `<li><span>${a}</span><b>${b}</b></li>`;
calc('min', [['b', 'Card bill (₹)', 50000], ['r', 'Interest a month (%)', 3.5], ['p', 'Or pay this much a month (₹)', 5000]], (b, r, p) => {
  if (!b) return '<p>Enter your bill.</p>';
  const m = T.minDue(b, r), f = T.fixed(b, r, p);
  return `${m.never ? '<strong>Never clears</strong><p>At this rate the interest is as big as the minimum due.</p>' : `<strong>${long(m.months)}</strong><p>to clear it, and ${inr(m.extra)} paid on top of the bill.</p>`}<ul>${line(`Paying ${inr(p)} a month`, f.never ? 'Never clears' : long(f.months))}${f.never ? '' : line('Paid on top of the bill', inr(f.extra))}</ul><p class="small">Assumes no new spending, a minimum due of 5% of the bill (at least ₹200) and 18% GST on interest. Your bank’s formula can differ, so use the interest rate from your statement.</p>`;
});
calc('emi', [['p', 'Price (₹)', 60000], ['m', 'Months', 6, 1], ['r', 'Bank’s EMI interest a year (%)', 16], ['f', 'Processing fee (₹)', 199], ['w', 'Reward you’d get without EMI (%)', 5]], (p, m, r, f, w) => {
  if (!p || m < 1) return '<p>Enter the price and the number of months.</p>';
  const e = T.emi(p, Math.round(m), r, f, w);
  return `<strong>${inr(e.total)}</strong><p>is what the “no-cost” EMI costs you.</p><ul>${line('GST on the interest', inr(e.gst))}${line('Processing fee with GST', inr(e.fees))}${line('Reward you lose', inr(e.lost))}</ul><p class="small">Assumes the shop’s discount covers all the interest and the card gives no reward on EMI. Check both before you buy.</p>`;
});
calc('fee', [['f', 'Yearly fee (₹)', 999], ['a', 'This card’s average reward (%)', 5], ['b', 'Your other card’s reward (%)', 1.5]], (f, a, b) => {
  const s = T.worth(f, a, b);
  return s === Infinity ? '<strong>Not on rewards</strong><p>Your other card earns the same or more. Keep this one only for its other benefits, such as lounge visits.</p>' : `<strong>${inr(s)}</strong><p>a year is the spending where this card starts to win. That’s ${inr(s / 12)} a month.</p><p class="small">Includes 18% GST on the fee. Many banks drop the fee when you spend enough in a year, so check that first.</p>`;
});

// Plans show only when there is a way to pay (see pro.js)
if (KC_PRO.on) {
  const P = KC_PRO; if (P.lock) { document.querySelector('#nolog').remove(); document.querySelector('#cost').textContent = `${P.TRIAL} days free`; } else if (P.login) document.querySelector('#nolog').textContent = 'No login to start'; const el = document.querySelector('#plans'); el.hidden = false;
  el.innerHTML = `<h2>Start with ${P.TRIAL} days of Pro, free</h2><p class="mute">${P.login ? 'Sign in with Google to start. ' : ''}No payment details needed. ${P.lock ? 'When the trial ends, choose a plan to keep using the app. Nothing is charged by itself.' : 'When the trial ends, you keep the free plan unless you choose to buy.'}</p>
    <div class="cols"><div class="free">${P.lock ? `<h3>First ${P.TRIAL} days</h3><strong>₹0</strong><ul><li>Everything in Pro</li><li>One trial for each person and phone</li><li>The calculators on this page are always free</li></ul>` : `<h3>Free forever</h3><strong>₹0</strong><ul><li>Your best card at every shop</li><li>Compares ${P.FREE} cards</li><li>All three calculators</li></ul>`}</div>
    <div class="pro"><h3>Pro</h3><ul><li>${P.lock ? 'The best of all your cards at every shop' : 'Compares all your cards'}</li><li>Adds up rewards earned and missed</li><li>Tracks each card’s monthly limit</li><li>Finds the next card worth getting</li></ul>
    <dl>${P.PLANS.map((p) => `<div><dt>${p.name}${p.m > 1 ? `<small>₹${P.monthly(p)} a month, save ₹${P.saving(p)}</small>` : ''}</dt><dd>₹${p.price}</dd></div>`).join('')}</dl></div></div>
    <a class="btn" href="app.html">Start my free trial</a><p class="small mute">${P.login ? 'Plans renew by themselves through autopay until you cancel. You can cancel in the app at any time and keep the days you paid for.' : 'Each plan is one payment. It does not renew by itself.'} Buy inside the app, under your plan at the top.</p>`;
}
answer(); year();
if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {});
