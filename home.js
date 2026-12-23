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
const CREW = ['icici-amazon', 'axis-flipkart', 'sbi-cashback', 'hdfc-swiggy', 'axis-ace'].map(card);
$('#show').innerHTML = `<div class="stage pile">${pic('coin', 'bit b0')}${pic('sparkles', 'bit b1')}<div id="mood"></div><div class="say" id="says"></div><div class="fan stand">${CREW.map((c) => face(c)).join('')}</div></div><button class="wish" id="wish" type="button"></button>`;
let turn = 0, best = 0, fanned = 0;
const fans = $$('#show .fan .face'), mix = (a, b, k) => a + (b - a) * k, part = (k, a, b) => Math.min(1, Math.max(0, (k - a) / (b - a)));
// k goes from 0, a pile, to 1: the cards are spread and the best one has come to the front
function fan(k) {
  const room = Math.min(1, ($('#show').offsetWidth || 440) / 440), open = part(k, 0, 0.62), won = part(k, 0.55, 0.95), big = won * won * (3 - 2 * won);
  fans.forEach((e, i) => {
    const o = i - 2, x = mix(o * 5, o * 38 * room, open), y = mix(Math.abs(o) * 2, o * o * 7, open), r = mix(o * 3, o * 11 * room, open), top = i === best;
    e.style.transform = top ? `translate(${mix(x, 0, big)}px,${mix(y, -20, big)}px) rotate(${mix(r, -3, big)}deg) scale(${mix(1, 1.2, big)})` : `translate(${mix(x, x * 1.12, big)}px,${mix(y, y + 10, big)}px) rotate(${r}deg)`;
    e.style.zIndex = top && won > 0.12 ? 9 : 5 - Math.abs(o);
  });
  if ((k > 0.75) !== fanned) { fanned = k > 0.75; tell(); }
}
// Until the cards open, the smiley only asks. Then it shows the answer, worked out by the same engine as the app
function tell() {
  const [id, amt, line] = LINES[turn % LINES.length], p = at(id), b = KC.rank(CREW, p, amt, {})[0]; best = CREW.indexOf(b.card);
  $('#mood').innerHTML = buddy(fanned ? 'love' : 'hi'); $('#says').textContent = fanned ? `${inr(b.value)} back!` : 'Which one?';
  if (fanned) KC_MOVE.count($('#says'), 0, b.value, (n) => `${inr(n)} back!`, 600);
  $('#wish').innerHTML = `${tileOf(p)}<div><b>${line}</b><span>${inr(amt)} at ${esc(p.name)}${fanned ? ': ' + esc(full(b.card)) : ''}</span></div>${icon('right')}`;
  $('#wish').setAttribute('aria-label', `${inr(amt)} at ${p.name}: ${full(b.card)} gives ${inr(b.value)} back. Show the next example`);
}
// At the top the example plays by itself: the pile opens, the answer holds, and it folds back for the next shop.
// Scrolling opens it too. After one round it rests on the answer, and tapping the shop shows the next one
let lift = 0, tale = 0, left = LINES.length, tick = 0, shown = false, moving = false;
const ROUND = 6, glide = (u) => u * u * u * (10 - 15 * u + 6 * u * u);
const pose = () => fan(calm.matches ? 1 : Math.max(lift, glide(part(tale, 1.3, 2.9)) * (1 - glide(part(tale, 5.3, 5.95)))));
function spin(n) {
  moving = shown && !document.hidden && !(tale >= 5.2 && tale < 5.3 && (left <= 1 || lift > 0)); if (!moving) return;
  tale += Math.min(0.1, (n - tick) / 1000); tick = n; if (tale >= ROUND) { tale = 0; left--; turn++; tell(); }
  pose(); requestAnimationFrame(spin);
}
const start = () => { if (!moving && !calm.matches && shown) { moving = true; tick = performance.now(); requestAnimationFrame(spin); } };
$('#wish').onclick = () => { if (calm.matches) { turn++; tell(); pose(); return; } left = Math.max(left, 2); if (tale > 1 && tale < 5.3) tale = 5.3; start(); };
tell(); pose(); if ('IntersectionObserver' in window) new IntersectionObserver((l) => { shown = l[0].isIntersecting; start(); }, { threshold: 0.2 }).observe($('#show')); document.addEventListener('visibilitychange', start);

// ---- moving belt of shops ----
const BELT = ['amazon', 'swiggy', 'zepto', 'flipkart', 'uber', 'myntra', 'blinkit', 'iocl', 'makemytrip', 'zomato', 'bookmyshow', 'nykaa', 'bigbasket', 'irctc', 'caratlane', 'tanishq', 'croma'].map((i) => PLACES.find((p) => p.id === i)).filter(Boolean);
const run = BELT.map((p) => `<span>${tileOf(p)}${esc(p.name)}</span>`).join('');
$('#belt').innerHTML = `<div>${run}</div><div aria-hidden="true">${run}</div>`;

// ---- try it ----
const STRIP = [...new Set([...old, 'sbi-cashback', 'hdfc-swiggy', 'axis-ace', 'hdfc-millennia', 'icici-amazon', 'axis-flipkart', 'axis-airtel', 'hdfc-tataneu', 'hsbc-live', 'hdfc-regalia-gold', 'sbi-simplyclick', 'kotak-cashback', 'idfc-millennia', 'indus-tiger', 'csb-edgeplus', 'amex-mrcc'])].map(card).filter(Boolean);
const SHOPS = ['amazon', 'zepto', 'swiggy', 'flipkart', 'myntra', 'caratlane', 'zomato', 'blinkit', 'uber', 'bookmyshow', 'makemytrip', 'billgpay', 'restaurant', 'supermarket', 'iocl'];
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
function year(again) {
  if (again === true) lastGap = 0;
  const m = +$('#mon').value; $('#monv').textContent = inr(m); fill($('#mon'));
  const cs = [...have].map(card), sp = MIX.map(([id, s]) => [at(id), m * s / 100]), box = $('#gap');
  if (cs.length < 2) { box.innerHTML = `${buddy('sly')}<p>Pick two or more cards above, and I’ll compare.</p>`; return; }
  const get = (l) => KC.year(l, sp, { opts: ctx.opts }).rewards, ones = cs.map((c) => [c, get([c])]).sort((a, b) => b[1] - a[1]), best = Math.max(get(cs), ones[0][1]), gap = best - ones[0][1];
  const wide = again === true ? [] : $$('dl i', box).map((e) => getComputedStyle(e).width);
  box.innerHTML = `${buddy(gap >= 500 ? 'shock' : 'happy')}<div><p>${gap >= 1 ? 'You could miss' : 'You miss nothing'}</p><strong>${inr(gap)}</strong><p>a year by using only ${esc(full(ones[0][0]))}</p></div>
    <dl><div><dt>Only that card</dt><dd>${inr(ones[0][1])}</dd><i style="width:${best ? ones[0][1] / best * 100 : 0}%"></i></div><div><dt>Best card each time</dt><dd>${inr(best)}</dd><i class="full" style="width:100%"></i></div></dl>`;
  KC_MOVE.bars($$('dl i', box), wide); KC_MOVE.count($('strong', box), lastGap, gap, inr, 350); lastGap = gap;
}
$('#mon').oninput = year;

// ---- pictures ----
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
  const P = KC_PRO; if (P.lock) { document.querySelector('#nolog').remove(); document.querySelector('#cost').textContent = `${P.TRIAL} days free`; } else if (P.login) document.querySelector('#nolog').textContent = 'No login to start'; const el = document.querySelector('#plans'); el.hidden = el.parentNode.hidden = false;
  el.innerHTML = `<h2>Start with ${P.TRIAL} days of Pro, free</h2><p class="mute">${P.login ? 'Sign in with Google to start. ' : ''}No payment details needed. ${P.lock ? 'When the trial ends, choose a plan to keep using the app. Nothing is charged by itself.' : 'When the trial ends, you keep the free plan unless you choose to buy.'}</p>
    <div class="cols"><div class="free">${P.lock ? `<h3>First ${P.TRIAL} days</h3><strong>₹0</strong><ul><li>Everything in Pro</li><li>One trial for each person and phone</li><li>The calculators on this page are always free</li></ul>` : `<h3>Free forever</h3><strong>₹0</strong><ul><li>Your best card at every shop</li><li>Compares ${P.FREE} cards</li><li>All three calculators</li></ul>`}</div>
    <div class="pro"><h3>Pro</h3><ul><li>${P.lock ? 'The best of all your cards at every shop' : 'Compares all your cards'}</li><li>Adds up rewards earned and missed</li><li>Tracks each card’s monthly limit</li><li>Finds the next card worth getting</li></ul>
    <dl>${P.PLANS.map((p) => `<div><dt>${p.name}${p.m > 1 ? `<small>₹${P.monthly(p)} a month, save ₹${P.saving(p)}</small>` : ''}</dt><dd>₹${p.price}</dd></div>`).join('')}</dl></div></div>
    <a class="btn" href="app.html">Start my free trial</a><p class="small mute">${P.login ? 'Plans renew by themselves through autopay until you cancel. You can cancel in the app at any time and keep the days you paid for.' : 'Each plan is one payment. It does not renew by itself.'} Buy inside the app, under your plan at the top.</p>`;
}
answer(); year();
if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {});


// ---- sections stack like cards ----
// Each section stops when its end is on screen, and the next one slides over it. A small mark before each keeps its true place
(() => {
  if (!KC_MOVE.on()) return;
  const panes = $$('.pane').filter((p) => !p.hidden), marks = panes.map((p) => { const m = document.createElement('i'); m.className = 'mark'; p.before(m); return m; });
  document.body.classList.add('stack');
  const HEAD = 64, LAP = 34; let size = [], tall = 0, asked = false;
  const measure = () => {
    tall = innerHeight; size = panes.map((p) => p.offsetHeight);
    panes.forEach((p, i) => p.style.setProperty('--h', size[i] + 'px')); ask();
  };
  function paint() {
    asked = false; const at = marks.map((m) => m.getBoundingClientRect().bottom - LAP), rest = panes.map((p, i) => Math.min(HEAD, tall - size[i]));
    panes.forEach((p, i) => {
      if (i === panes.length - 1) return;
      const end = rest[i] + size[i], next = Math.max(at[i + 1], rest[i + 1]), k = part(end - LAP - next, 0, Math.min(size[i], tall - HEAD) - LAP), low = Math.max(HEAD, rest[i]) - rest[i];
      p.style.transform = k > 0 ? `scale(${(1 - k * 0.07).toFixed(4)})` : ''; p.style.transformOrigin = `50% ${low}px`; p.style.setProperty('--dim', (k * 0.42).toFixed(3));
    });
    const from = Math.max(0, size[0] - tall + HEAD) * 0.4, to = Math.max(0, size[0] - tall + HEAD) + tall * 0.3; lift = part(scrollY, from, to); pose(); start();
  }
  const ask = () => { if (!asked) { asked = true; requestAnimationFrame(paint); } };
  addEventListener('scroll', ask, { passive: true }); addEventListener('resize', measure);
  const w = new ResizeObserver(measure); panes.forEach((p) => w.observe(p)); measure();
  // With the keyboard, a link inside a covered section brings that section back
  let tab = false; addEventListener('keydown', (e) => { tab = e.key === 'Tab'; }, true); addEventListener('pointerdown', () => { tab = false; }, true);
  document.addEventListener('focusin', (e) => {
    const t = e.target, i = panes.findIndex((p) => p.contains(t)); if (!tab || i < 0) return;
    const look = () => {
      if (!tab || document.activeElement !== t) return; const r = t.getBoundingClientRect(), top = panes[i].getBoundingClientRect().top;
      const over = i === panes.length - 1 ? tall : Math.max(marks[i + 1].getBoundingClientRect().bottom - LAP, Math.min(HEAD, tall - size[i + 1]));
      if (r.bottom > Math.min(over, tall) || r.top < HEAD) {
        const place = scrollY + marks[i].getBoundingClientRect().bottom - (i ? LAP : 0); // never past the point where the next section starts to cover this one
        scrollTo({ top: Math.max(0, Math.min(place + r.top - top - tall * 0.35, place - Math.min(HEAD, tall - size[i]))), behavior: 'instant' });
      }
    };
    requestAnimationFrame(look); setTimeout(look, 500); // the browser may still be scrolling by itself at first
  });
})();

// ---- pictures pop in and amounts count up when they reach the screen ----
(() => {
  if (!KC_MOVE.on() || !('IntersectionObserver' in window)) return;
  const pops = [...$$('.home .tools summary span'), $('#fq'), $('#bye')];
  const see = new IntersectionObserver((l) => l.forEach((x) => {
    if (!x.isIntersecting) return; see.unobserve(x.target); const e = x.target;
    if (e.id === 'gap') { year(true); return; } if (e.id === 'ans') { KC_MOVE.count($('.back', e), 0, lastBack, inr, 900); KC_MOVE.hop($('.who', e)); return; }
    if (e.id === 'count') { KC_MOVE.count(e, 0, CARDS.length, (n) => e.dataset.all.replace(/^\d+/, n), 1000); return; }
    e.classList.remove('wait'); e.animate([{ opacity: 0, transform: 'translateY(46px) scale(.8)' }, { opacity: 1, transform: 'translateY(-7px) scale(1.03)', offset: 0.65 }, { opacity: 1, transform: 'none' }], { duration: 620, easing: 'ease-out', fill: 'backwards' });
  }), { threshold: 0.18 });
  pops.forEach((e) => { e.classList.add('wait'); see.observe(e); });
  $('#count').dataset.all = $('#count').textContent; [$('#gap'), $('#ans'), $('#count')].forEach((e) => see.observe(e));
})();
