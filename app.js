const { CARDS, SECTIONS, PLACES, CATS, CHECKED } = KC_DATA, { icon, pic, tile, shows, SEC, CATPIC, bg, face, buddy, stage, esc, inr } = KC_ART, $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)], app = $('#app');
document.body.insertAdjacentHTML('afterbegin', KC_ART.DEFS);
$('#checked').textContent = CHECKED;
const pct = (n) => +n.toFixed(2) + '%', short = (n) => +n.toFixed(n < 1 ? 2 : 1) + '%';
const all = () => [...S.own.map(KC.own), ...CARDS], card = (id) => all().find((c) => c.id === id);
const place = (id) => PLACES.find((p) => p.id === id) || S.sites.find((p) => p.id === id);
// A shop that sells both ways counts as online or in-shop depending on the switch
const at = (id, on = S.on) => { const p = place(id); return { ...p, online: p.where === 2 ? on : p.where === 1 }; };
const fits = (p, on = S.on) => p.where === 2 || p.where === (on ? 1 : 0);
const label = (p) => p.name + (p.where === 2 && !p.own ? (p.online ? ' online' : ' shop') : '');
const today = () => { const d = new Date(); return new Date(d - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 10); };
const wide = matchMedia('(min-width:960px)'), calm = matchMedia('(prefers-reduced-motion:reduce)');

// ---- saved on this device only ----
let S = { mine: [], opts: {}, log: [], place: 'amazon', on: true, last: { on: 'amazon', off: 'supermarket' }, recent: [], sites: [], own: [], amount: 1000, plan: null };
try { S = { ...S, ...JSON.parse(localStorage.getItem('kc.v1') || '{}') }; S.mine = S.mine.filter(card); S.log = S.log.filter((e) => card(e.card)); S.recent = S.recent.filter(place); if (!place(S.place)) S.place = 'amazon'; if (!fits(place(S.place))) S.on = !S.on; } catch (e) {}
try { localStorage.removeItem('kc.secret'); } catch (e) {} // left by the key maker, which is no longer on the website
function save() { try { localStorage.setItem('kc.v1', JSON.stringify(S)); return true; } catch (e) { return false; } }
// ---- plan: trial, free or Pro (see pro.js) ----
const P = KC_PRO; let mem = { trial: null, seen: '', keys: [], auto: null, user: null, hush: '' }, plan;
try { mem = { ...mem, ...JSON.parse(localStorage.getItem('kc.pro') || '{}') }; } catch (e) {}
mem.keys = mem.keys.map((k) => P.read(k)).filter(Boolean);
function keep() {
  const t = today(); if (P.once && !P.login && S.mine.length && !mem.trial) mem.trial = t; if (P.on && t > mem.seen) mem.seen = t;
  try { if (P.on) localStorage.setItem('kc.pro', JSON.stringify({ ...mem, keys: mem.keys.map((k) => k.key) })); } catch (e) {}
  plan = P.state(mem, t);
}
keep();
const day = (d) => new Date(d + 'T00:00').toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
// On the free plan, the cards being compared: the ones chosen in the wallet first, then the rest in order
const active = () => plan.pro ? S.mine : [...(S.use || []).filter((x) => S.mine.includes(x)), ...S.mine.filter((x) => !(S.use || []).includes(x))].slice(0, P.FREE);
let view = S.mine.length ? 'pay' : 'start', draft = new Set(), query = '', bank = '', sec = '', open = new Set(), form = null;
const toastBox = $('#toast'); // kept, because a sheet that redraws would drop it
function toast(t) { const e = toastBox; (($('dialog.pop[open]')) || document.body).append(e); e.textContent = t; e.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(() => e.classList.remove('on'), 2600); }

// ---- sounds: made here, except the coin, which is a small recording. Each tab has its own note, and a card swishes when it rolls ----
const sound = (() => {
  let ac; const NOTE = { pay: 523, cards: 587, find: 659, saved: 784 };
  const env = (g, t, top, len) => { g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(top, t + .008); g.gain.exponentialRampToValueAtTime(.0001, t + len); };
  const ring = (f, t, top, len) => { const o = ac.createOscillator(), g = ac.createGain(); o.type = 'sine'; o.frequency.value = f; env(g, t, top, len); o.connect(g).connect(ac.destination); o.start(t); o.stop(t + len); };
  // A wooden bar being struck: a long low note with short bright ones on top
  const bar = (f, t, top) => { ring(f, t, top, .55); ring(f * 3.93, t, top * .3, .11); ring(f * 9.2, t, top * .08, .035); };
  // A real coin spinning on a table. A new one stops the last, so they never pile up
  let coin, last; const load = () => (coin = coin || fetch('media/coin.mp3').then((r) => r.arrayBuffer()).then((b) => ac.decodeAudioData(b)).catch(() => { coin = null; }));
  const drop = async () => {
    const asked = performance.now(), b = await load(); if (!b || S.mute || performance.now() - asked > 900) return;
    if (last) { last.g.gain.setTargetAtTime(0, ac.currentTime, .02); last.s.stop(ac.currentTime + .1); }
    const s = ac.createBufferSource(), g = ac.createGain(), me = { s, g }; s.buffer = b; s.connect(g).connect(ac.destination); s.start(); last = me; s.onended = () => { if (last === me) last = null; };
  };
  return (kind, n = 0) => {
    if (S.mute) return;
    try {
      ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state !== 'running') ac.resume().catch(() => {});
      const t = ac.currentTime + .01;
      if (kind === 'wake') { load(); return; } // phones allow sound only from a tap, so get ready during it
      if (kind === 'coin') { drop(); return; }
      if (kind !== 'card') { const f = NOTE[kind] || 523; bar(f, t, .1); bar(f * 1.5, t + .085, .075); return; }
      const len = .17, b = ac.createBuffer(1, ac.sampleRate * len, ac.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = b; f.type = 'bandpass'; f.Q.value = 1.1; f.frequency.setValueAtTime(900, t); f.frequency.exponentialRampToValueAtTime(3200, t + len);
      env(g, t, .13, len); s.connect(f).connect(g).connect(ac.destination); s.start(t); bar([523, 587, 659, 784, 880][n % 5], t + .1, .06);
    } catch (e) {}
  };
})();
const muteBtn = () => { $('#mute').textContent = S.mute ? 'Turn sounds on' : 'Turn sounds off'; };
$('#mute').onclick = () => { S.mute = !S.mute; save(); muteBtn(); sound('pay'); }; muteBtn();
$('#nav').addEventListener('click', (e) => { const b = e.target.closest('[data-go]'); if (b) { sound(b.dataset.go); KC_MOVE.hop($('.ic', b)); } }, true);

// ---- drawings ----
const full = (c) => c.bank + ' ' + c.name;
const ranked = (p, a) => KC.rank(active().map(card), p, a, { opts: S.opts, log: S.log });

// ---- moving around ----
const TABS = [['pay', 'shop', 'Pay'], ['cards', 'wallet', 'Wallet'], ['find', 'cards', 'Next card'], ['saved', 'gift', 'Rewards']];
const tabs = TABS.map(([v, i, n]) => `<button data-go="${v}">${icon(i)}<span>${n}</span></button>`);
$('#nav div').innerHTML = `<i id="pill"></i>${tabs[0]}${tabs[1]}<button id="plus" aria-label="Add cards">${icon('plus')}</button>${tabs[2]}${tabs[3]}`;
// The soft pill slides to the tab that is open
function slide() {
  const b = $('#nav [data-go][aria-current]'), p = $('#pill'); p.style.opacity = b ? 1 : 0;
  if (b) { p.style.width = b.offsetWidth + 'px'; p.style.transform = `translateX(${b.offsetLeft}px)`; }
}
addEventListener('resize', slide);
const push = (st, replace) => { try { history[replace ? 'replaceState' : 'pushState'](st, ''); } catch (e) {} };
function go(v, back) {
  const same = view === v; closeAll(); view = v; if (!back) push({ v }); draw(); scrollTo(0, 0); app.focus({ preventScroll: true });
  if (!same) KC_MOVE.enter(app);
}
// The phone's back button closes a sheet first, then goes to the page before
addEventListener('popstate', (e) => {
  const d = $('dialog.pop[open]'), t = d && d.from && $(`[data-p="${CSS.escape(d.from)}"] i`);
  if (d && !d.leaving) { d.leaving = true; return KC_MOVE.close(d, t && t.getBoundingClientRect(), () => { d.getAnimations().forEach((a) => a.cancel()); if (d.open) { d.close(); KC_MOVE.hop(t); } d.leaving = false; }); }
  if (d) d.close(); // back was pressed again while it was still closing
  const v = (e.state && e.state.v) || 'pay';
  go(!S.mine.length ? 'start' : v === 'own' && !form ? 'cards' : v === 'start' ? 'pay' : v, true);
});
function closeAll() { $$('dialog.pop[open]').forEach((d) => d.close()); }
function sheet(d, id) {
  if (d.open) return; d.from = id; d.style.animation = ''; d.showModal(); d.scrollTop = 0; push({ v: view, sheet: 1 });
  const t = id && $(`[data-p="${CSS.escape(id)}"] i`), r = t && t.getBoundingClientRect(); if (r) { KC_MOVE.open(d, r); KC_MOVE.travel($('.top i', d), r); }
  d.oncancel = (e) => { e.preventDefault(); history.back(); };
  d.onclick = (e) => { if (e.target === d || e.target.closest('.x')) history.back(); };
}
const top_ = (t, id) => `<div class="top"><h2 id="${id}">${t}</h2><button class="x" aria-label="Close">${icon('close')}</button></div>`;
function draw() {
  keep(); badge(); const shut = P.lock && !plan.pro && S.mine.length > 0;
  $('#nav').hidden = !S.mine.length || shut;
  document.body.classList.toggle('start', !S.mine.length);
  $$('nav button').forEach((b) => ((b.dataset.go || 'add') === (view === 'own' ? 'add' : view) ? b.setAttribute('aria-current', 'page') : b.removeAttribute('aria-current')));
  slide();
  if (shut) return drawLock();
  ({ start: drawPick, add: drawPick, own: drawOwn, pay: drawPay, cards: drawCards, find: drawFind, saved: drawSaved })[view]();
}

// ---- choose cards ----
function drawPick() {
  const first = view === 'start', demo = ['sbi-cashback', 'hdfc-millennia', 'axis-ace'].map((id) => CARDS.find((c) => c.id === id)), ex = KC.rank(demo, at('zepto', true), 1200, {})[0];
  app.innerHTML = `<div class="field find" id="seek"><label for="q">Search your card</label><div class="find">${icon('find')}<input id="q" type="search" placeholder="Doctor, Ashva, Kiwi, Adani…" value="${esc(query)}" autocomplete="off" enterkeyhint="search"></div></div>${first ? `<section class="hero"><div><h1>Which card should you pay with?</h1><p class="lead">Tell us which credit cards you have. Pick a shop, and see the one that gives the most back.</p><button class="btn" id="jump">Pick my cards</button></div>
      <figure>${stage('love', `${inr(ex.value)} back!`, ex.card, 'tall')}<figcaption>Example: ₹1,200 at Zepto, best of three cards</figcaption></figure></section><h2 id="mine">Which cards do you have?</h2>` : `<h2>Add or change cards</h2><p class="mute">Tap every card you have, then save.</p>`}
    <div class="strip" id="banks" role="group" aria-label="Show one bank"></div><div id="grid"></div><div class="dock"><button class="btn full" id="done"></button></div>`;
  if (first) $('#jump').onclick = () => $('#mine').scrollIntoView({ behavior: calm.matches ? 'auto' : 'smooth' });
  $('#q').oninput = (e) => { query = e.target.value; bank = ''; grid(); };
  $('#done').onclick = () => { const had = S.mine; S.mine = all().filter((c) => draft.has(c.id)).map((c) => c.id); const nu = S.mine.find((x) => !had.includes(x)); if (nu) { front = nu; fresh = true; } if (!save()) toast('This browser isn’t saving data, so your cards will be gone when you close it.'); query = bank = ''; go(first ? 'pay' : 'cards'); };
  $('#banks').innerHTML = ['', ...new Set(CARDS.map((c) => c.bank))].map((b) => `<button data-b="${esc(b)}">${esc(b || 'All banks')}</button>`).join('');
  $$('#banks button').forEach((b) => b.onclick = () => { bank = b.dataset.b; $('#q').value = query = ''; grid(); });
  grid();
}
function grid() {
  const q = query.trim(), list = KC.find(all(), q).filter((c) => !bank || c.bank === bank), banks = [...new Set(list.map((c) => c.bank))];
  if ($('.hero')) $('.hero').hidden = $('#mine').hidden = !!q; // matches show right under the search box
  $$('#banks button').forEach((b) => b.setAttribute('aria-pressed', b.dataset.b === bank));
  $('#grid').innerHTML = (banks.map((b) => `<h3>${esc(b)}</h3><div class="pick">${list.filter((c) => c.bank === b).map((c) => `<button data-c="${c.id}" aria-pressed="${draft.has(c.id)}" aria-label="${esc(full(c))}">${face(c)}<span class="tick">${icon('check')}</span></button>`).join('')}</div>`).join('') || '<p>We don’t have that card yet. Add it yourself below.</p>')
    + `<div class="box" style="margin-top:28px"><b>Can’t find your card?</b><p class="mute small" style="margin:2px 0 12px">Add any card yourself. You only need its name and how much it gives back.</p><button class="btn alt" id="own">Add another card</button></div>`;
  $('#own').onclick = () => { form = { name: q ? query.trim() : '', bank: '', online: '', shop: '', cap: '', bills: false, extra: [], from: view }; go('own'); };
  $$('#grid [data-c]').forEach((b) => b.onclick = () => { const id = b.dataset.c; draft.has(id) ? draft.delete(id) : draft.add(id); b.setAttribute('aria-pressed', draft.has(id)); doneBtn(); });
  doneBtn();
}
function doneBtn() { const n = draft.size, b = $('#done'); b.disabled = !n; b.parentNode.hidden = !n && view === 'start'; b.textContent = !n ? 'Pick at least one card' : view === 'start' ? `Show my best card (${n} picked)` : `Save ${n} card${n > 1 ? 's' : ''}`; }
function openAdd() { draft = new Set(S.mine); go('add'); }

// ---- add a card we don't list ----
function drawOwn() {
  const f = form, opts = (v) => PLACES.map((p) => `<option value="${p.id}"${p.id === v ? ' selected' : ''}>${esc(p.name)}</option>`).join('');
  app.innerHTML = `<h2>${f.id ? 'Change your card' : 'Add another card'}</h2><p class="mute">Type the name only. Never type your card number.</p><form id="of" style="max-width:560px">
    <div class="field"><label for="on">Card name</label><input id="on" type="text" maxlength="40" value="${esc(f.name)}" autocomplete="off"></div>
    <div class="field"><label for="ob">Bank</label><input id="ob" type="text" maxlength="30" value="${esc(f.bank)}" autocomplete="off"></div>
    <div class="pair"><div class="field"><label for="oo">Online, % back</label><input id="oo" type="number" min="0" max="100" step="any" inputmode="decimal" value="${f.online}"></div>
      <div class="field"><label for="os">In shops, % back</label><input id="os" type="number" min="0" max="100" step="any" inputmode="decimal" value="${f.shop}"></div></div>
    <details class="small"><summary>My card gives points, not cashback</summary><p>Points per ₹100, times what one point is worth. Example: 4 points per ₹100 at ₹0.25 each is 1%.</p></details>
    <h3>Places with a better rate</h3><div id="ox">${f.extra.map((x, i) => `<div class="pair" style="align-items:end"><div class="field"><label for="xp${i}">Place</label><select id="xp${i}" data-i="${i}">${opts(x.place)}</select></div><div class="field"><label for="xr${i}">% back</label><input id="xr${i}" type="number" min="0" max="100" step="any" inputmode="decimal" value="${x.pct}"></div></div>`).join('')}</div>
    ${f.extra.length < 8 ? '<button type="button" class="btn alt" id="more">Add a place</button>' : ''}
    ${f.extra.length ? `<div class="field" style="margin-top:16px"><label for="oc">Most these places can pay in a month (₹)</label><input id="oc" type="number" min="0" inputmode="numeric" placeholder="Leave empty if there is no limit" value="${f.cap}"></div>` : ''}
    <label class="check" style="margin:14px 0"><input type="checkbox" id="oy" ${f.bills ? 'checked' : ''}> Also earns on bills, recharge, insurance and school fees</label>
    <p id="oe" class="warn" role="alert" hidden></p>
    <button class="btn full">Save card</button><button type="button" class="link" id="ox0">Cancel</button></form>`;
  const read = () => { f.name = $('#on').value.trim(); f.bank = $('#ob').value.trim(); f.online = $('#oo').value; f.shop = $('#os').value; f.bills = $('#oy').checked; if ($('#oc')) f.cap = $('#oc').value; f.extra = f.extra.map((x, i) => ({ place: $('#xp' + i).value, pct: $('#xr' + i).value })); };
  if ($('#more')) $('#more').onclick = () => { read(); f.extra.push({ place: 'amazon', pct: '' }); drawOwn(); $('#xp' + (f.extra.length - 1)).focus(); };
  $('#ox0').onclick = () => go(f.id ? 'cards' : f.from);
  $('#of').onsubmit = (e) => {
    e.preventDefault(); read();
    const ok = (v) => v !== '' && +v >= 0 && +v <= 100, bad = !f.name ? ['Type the card name.', '#on'] : /\d[\d -]{10,}\d/.test(f.name + ' ' + f.bank) ? ['That looks like a card number. Type only the name.', '#on'] : !ok(f.online) ? ['Type the online rate, from 0 to 100.', '#oo'] : !ok(f.shop) ? ['Type the in-shop rate, from 0 to 100.', '#os'] : f.extra.some((x) => x.pct !== '' && !ok(x.pct)) ? ['A place has a rate outside 0 to 100.', '#ox input'] : null;
    if (bad) { $('#oe').textContent = bad[0]; $('#oe').hidden = false; $(bad[1]).focus(); return; }
    const d = { id: f.id || 'own-' + Date.now().toString(36), name: f.name, bank: f.bank, online: +f.online, shop: +f.shop, cap: +f.cap || 0, bills: f.bills, extra: f.extra.filter((x) => +x.pct > 0).map((x) => ({ place: x.place, pct: +x.pct })) };
    const i = S.own.findIndex((x) => x.id === d.id);
    if (i >= 0) { S.own[i] = d; save(); toast('Card saved'); return go('cards'); }
    S.own.push(d); save(); draft.add(d.id); query = ''; toast('Card added'); go(f.from);
  };
}

// ---- pay ----
// What the person can call a website or shop we don't list. Each picks the reward category.
const KINDS = [['shopping', 'Shopping'], ['fashion', 'Clothes or beauty'], ['electronics', 'Electronics'], ['grocery', 'Groceries'], ['food', 'Food'], ['ota', 'Travel booking'], ['hotel', 'Hotel'], ['movies', 'Movies or shows'], ['pharmacy', 'Medicines'], ['cab', 'Cab or bike'], ['utility', 'Bill'], ['telecom', 'Recharge'], ['insurance', 'Insurance'], ['gift', 'Gift cards'], ['other', 'Something else']];
const SHORT = 8, TRY = 1000;
function drawPay() {
  app.innerHTML = `<div class="pay"><div><h2>Where are you paying?</h2>${remind() || some()}${stage('hi', 'Tell me the shop. I’ll pick the card!', null, 'wide', ['bags', 'noodles', 'plane'])}
      <div class="bar"><div class="find">${icon('find')}<input id="pq" type="search" aria-label="Website, app, shop or bill" placeholder="Any shop, app or bill" maxlength="40" autocomplete="off"></div>
      <div class="seg" role="group" aria-label="How are you paying?"><button data-m="1">Online</button><button data-m="0">In a shop</button></div></div>
      <div class="strip" id="secs" role="group" aria-label="Show one kind of place"></div>
      <p class="small mute" style="margin:4px 0 0">The % is your best rate there on a ₹1,000 payment.</p><div id="places"></div></div>
    <dialog id="pay" aria-labelledby="pt"></dialog></div>`;
  $$('[data-m]').forEach((b) => b.onclick = () => {
    S.last[S.on ? 'on' : 'off'] = S.place; S.on = b.dataset.m === '1'; sec = '';
    if (!fits(place(S.place))) { const l = place(S.last[S.on ? 'on' : 'off']); S.place = l && fits(l) ? l.id : S.on ? 'amazon' : 'supermarket'; }
    save(); places(); if (wide.matches) answer();
  });
  $('#pq').oninput = places; places(); side();
}
// Wide screens keep the answer beside the signs. Phones open it as a sheet.
function side() { const d = $('#pay'); if (!d) return; if (d.open) d.close(); d.className = wide.matches ? 'side' : 'pop'; d.innerHTML = ''; if (wide.matches) { d.show(); answer(); app.focus({ preventScroll: true }); } }
wide.addEventListener('change', () => view === 'pay' && side());
function signTile(p) {
  const q = at(p.id, fits(p) ? S.on : !S.on), w = ranked(q, TRY)[0], r = w.value / TRY * 100;
  return `<button class="sign" data-p="${esc(p.id)}" ${p.id === S.place && wide.matches ? 'aria-current="true"' : ''} aria-label="${esc(p.name)}. ${r ? `Best: ${esc(full(w.card))}, ${short(r)}` : 'No reward on your cards'}"><i style="--t:${tile(p)}">${pic(shows(p))}</i><b>${esc(p.name)}</b><u class="${r ? '' : 'no'}">${r ? short(r) : 'None'}</u></button>`;
}
function places() {
  const raw = $('#pq').value.trim(), q = raw.toLowerCase(), signs = (l, x = '') => `<div class="signs">${l.map(signTile).join('')}${x}</div>`;
  $$('[data-m]').forEach((b) => b.setAttribute('aria-pressed', (b.dataset.m === '1') === S.on));
  const secs = SECTIONS.map(([n]) => n).filter((n) => PLACES.some((p) => p.sec === n && fits(p)));
  $('#secs').innerHTML = ['', ...secs].map((n) => `<button data-s0="${esc(n)}" aria-pressed="${!q && n === sec}">${n ? pic(SEC[n]) : ''}${esc(n || 'All')}</button>`).join('');
  let h = '';
  if (q) {
    // Searching looks at both sides. Tapping a result flips the switch if needed.
    const l = [...S.sites, ...PLACES].filter((p) => (p.name + ' ' + CATS[p.cat] + ' ' + (p.also || '')).toLowerCase().includes(q));
    if (l.length) h += '<div style="height:16px"></div>' + signs(l);
    if (!l.some((p) => p.name.toLowerCase() === q)) h += `<div class="ask">${l.length ? 'Not the one?' : 'Not in our list, but you can still use it.'} What does “${esc(raw)}” sell?</div><div class="chips">${KINDS.map(([k, n]) => `<button data-k="${k}">${pic(CATPIC[k])}${n}</button>`).join('')}</div>`;
  } else {
    const rec = S.recent.map(place).filter((p) => p && fits(p)).slice(0, 4), mine = S.sites.filter((p) => fits(p));
    if (!sec && rec.length) h += `<h3 class="sec">${pic('clock')}Used lately</h3>${signs(rec)}`;
    if (!sec && mine.length) h += `<h3 class="sec">${pic('star')}Added by you</h3>${signs(mine)}<button class="link small" id="clr">Remove these</button>`;
    h += SECTIONS.filter(([n]) => !sec || n === sec).map(([n]) => {
      const l = PLACES.filter((p) => p.sec === n && fits(p) && (!p.bank || active().some((c) => card(c).bank === p.bank))); if (!l.length) return '';
      const cut = !sec && l.length > SHORT && !open.has(n), show = cut ? l.slice(0, SHORT - 1) : l;
      return `<h3 class="sec">${pic(SEC[n])}${esc(n)}</h3>${signs(show, cut ? `<button class="sign plus" data-s="${esc(n)}" aria-label="Show ${l.length - show.length} more in ${esc(n)}"><i>+${l.length - show.length}</i><b>More</b></button>` : '')}`;
    }).join('');
  }
  const box = $('#places'); box.innerHTML = h;
  const pick = (id) => {
    rung = ''; // a shop always answers with its coin sound, even the same one again
    S.place = id; if (!fits(place(id))) S.on = !S.on; S.last[S.on ? 'on' : 'off'] = id; S.recent = [id, ...S.recent.filter((x) => x !== id)].slice(0, 12); save();
    if (q) { $('#pq').value = ''; }
    if (wide.matches) { const y = scrollY; places(); scrollTo(0, y); answer(); $('#pay').scrollTop = 0; } else { if (q) places(); answer(); sheet($('#pay'), id); }
  };
  $$('[data-p]', box).forEach((b) => b.onclick = () => pick(b.dataset.p));
  $$('[data-s]', box).forEach((b) => b.onclick = () => { open.add(b.dataset.s); places(); });
  $$('#secs button').forEach((b) => b.onclick = () => { const x = $('#secs').scrollLeft; sec = b.dataset.s0; $('#pq').value = ''; places(); $('#secs').scrollLeft = x; });
  $$('[data-k]', box).forEach((b) => b.onclick = () => { const p = { id: 'site-' + Date.now().toString(36), name: raw, cat: b.dataset.k, where: 2, own: true }; S.sites = [p, ...S.sites].slice(0, 30); pick(p.id); });
  if ($('#clr')) $('#clr').onclick = () => { S.sites = S.sites.filter((p) => !fits(p)); S.recent = S.recent.filter(place); if (!place(S.place)) S.place = S.on ? 'amazon' : 'supermarket'; save(); places(); if (wide.matches) answer(); };
}
const per = (r) => (r.capPer === 'quarter' ? 'quarter' : 'month');
function reason(r, p) {
  if (r.why === 'none') return `Earns nothing on ${CATS[p.cat].toLowerCase()}`;
  if (r.why === 'bank') return `Only ${p.bank} cards work here`;
  if (r.why === 'min' && !r.value) return `Needs a payment of ${inr(r.min)} or more`;
  if (r.why === 'capped' && r.capLeft < 0.01) return `This ${per(r)}’s limit is used up`;
  if (r.why === 'capped') return `Goes past this ${per(r)}’s limit`;
  if (!r.rate) return 'We don’t have a rate for this';
  if (!r.value) return 'Payment too small to earn points';
  if (r.why === 'min') return `${pct(r.rate)} back. The higher rate needs ${inr(r.min)} or more`;
  return `${pct(r.rate)} back${r.why === 'base' ? ', its usual rate' : ''}`;
}
function answer() {
  const p = at(S.place);
  $('#pay').innerHTML = `${top_(`<i style="--t:${tile(p)}" aria-hidden="true">${pic(shows(p))}</i><span>${esc(label(p))}</span>`, 'pt')}<label for="amt" class="small">How much are you paying?</label><div class="amt" style="margin-top:4px"><span>₹</span><input id="amt" type="number" inputmode="decimal" min="1" step="any" value="${S.amount || ''}"></div>
    <div class="quick">${[500, 1000, 2000, 5000].map((n) => `<button data-n="${n}">${inr(n)}</button>`).join('')}</div><div id="res" aria-live="polite"></div>`;
  $('#amt').oninput = (e) => { S.amount = Math.max(0, +e.target.value || 0); save(); result(); };
  $$('[data-n]').forEach((b) => b.onclick = () => { S.amount = +b.dataset.n; $('#amt').value = S.amount; save(); result(); });
  result();
}
let shown = '', lastBack = 0, rung = '', soon = 0, tapped = '', again = 0;
// One soft coin sound when the reward settles on a new amount, not on every key press
function clink(key, wait) {
  if (key === rung) return; rung = key; clearTimeout(soon); if (!key || (navigator.userActivation && !navigator.userActivation.hasBeenActive)) return;
  sound('wake'); soon = setTimeout(() => { const e = $('#res .back'); if (e && e.getClientRects().length) sound('coin'); }, wait);
}
const month = () => S.log.filter((e) => e.date.startsWith(today().slice(0, 7))).reduce((s, e) => s + e.value, 0);
function result() {
  const p = at(S.place), a = S.amount, box = $('#res');
  if (!(a > 0)) { clink(''); shown = ''; box.innerHTML = stage('hi', 'How much is it? Type the amount.', null, 'wide', ['coin', 'sparkles', 'coin']); return; }
  const l = ranked(p, a), w = l[0], rest = l.slice(1), c = w.card;
  if (!w.value) {
    clink(''); shown = '';
    box.innerHTML = `${stage('sad', 'Nothing here today.', null, 'wide', [shows(p), 'coin', shows(p)])}<div class="mid"><h2>None of your cards earns a reward here</h2><p class="mute">${p.cat === 'fuel' ? 'Pay with a card that waives the fuel surcharge. Many cards waive 1% within limits.' : 'Check for a card fee before you pay. UPI or a bank transfer may cost less.'}</p></div>${list(l, p, 'Why')}`;
    return bind();
  }
  const next = rest[0], diff = next ? w.value - next.value : 0, why = [reason(w, p) + '.'];
  if (w.cash) why.push('Paid as cashback on your bill.');
  else if (c.pv) why.push(`Paid as points, counted at ₹${(S.opts[c.id] || {}).pv ?? c.pv} each. ${c.pvNote ? esc(c.pvNote) : ''}`);
  if (w.cap != null) why.push(`${inr(Math.max(0, w.capLeft - w.special))} of the ${inr(w.cap)} ${per(w) === 'quarter' ? 'quarterly' : 'monthly'} limit left after this.`);
  if (w.note) why.push(esc(w.note));
  const back = w.value / a * 100, same = shown === c.id + p.id;
  box.innerHTML = `${KC_TILL.html(c, a, w.value, diff, rest.map((r) => r.card))}
    <div class="mid"><p>Pay with <b>${esc(full(c))}</b></p><div class="back">${inr(w.value)}</div><p>back on ${inr(a)}</p>${back < 1 ? '<p class="mute">Small, but it’s your best.</p>' : ''}
      ${diff >= 1 ? `<div class="more">${inr(diff)} more than your next best card</div>` : next ? '<div class="more">Same as your next best card</div>' : ''}</div>
    <ul class="why">${why.map((x) => `<li>${icon('check')}${x}</li>`).join('')}</ul>
    ${month() ? `<div class="jar">${pic('coin')}<span>Earned this month</span><b>${inr(month())}</b></div>` : ''}
    <button class="btn full" data-log="${c.id}" style="margin-top:18px">I paid with this card</button>
    <p class="small mute" style="margin:14px 0 0">An estimate. The final reward depends on the shop’s merchant code (MCC) and your bank. <a href="disclaimer.html">Disclaimer</a></p>
    ${c.seen === 'search' ? `<div class="warn">We couldn’t open ${esc(c.bank)}’s page ourselves to check this rate. <a href="${c.url}" target="_blank" rel="noopener">See it on the bank’s site</a>.</div>` : ''}
    ${rest.length ? list(rest, p, 'Your other cards', w.value) : '<p class="mute" style="margin-top:16px">Add another card to compare. <button class="link" data-add>Add cards</button></p>'}`;
  // The film runs when the answer changes. While an amount is being typed the picture just keeps up, then the card taps again
  const key = p.id + inr(w.value) + a, till = $('.till', box), was = tapped; tapped = key; clearTimeout(again);
  if (!same) clink(key, KC_TILL.play(till) || 620); else if (was !== key) again = setTimeout(() => { if (till.isConnected) clink(key, KC_TILL.play(till, 1) || 420); }, 450);
  KC_MOVE.count($('.back', box), same ? lastBack : 0, w.value, inr, same ? 300 : 700); if (!same) KC_MOVE.bars($$('.len i', box));
  lastBack = w.value; shown = c.id + p.id; bind();
}
const list = (l, p, t, best) => l.length ? `<h3>${t}</h3><ul class="rows">${l.map((r) => `<li>${face(r.card, 1)}<div class="g"><b>${esc(full(r.card))}</b><span>${reason(r, p)}</span>${best ? `<div class="len"><i style="width:${r.value / best * 100}%"></i></div>` : ''}</div><div class="v">${inr(r.value)}<br><button class="link small" style="padding:0" data-log="${r.card.id}" aria-label="I paid with ${esc(full(r.card))}">I used this</button></div></li>`).join('')}</ul>` : '';
function bind() {
  $$('#res [data-log]').forEach((b) => b.onclick = () => {
    if (!plan.pro) return planSheet('Saving payments and tracking limits is part of Pro.');
    const p = at(S.place), l = ranked(p, S.amount), r = l.find((x) => x.card.id === b.dataset.log);
    S.log.push({ id: Date.now().toString(36), date: today(), card: r.card.id, place: p.id, pn: label(p), amount: S.amount, value: r.value, best: l[0].value, bestCard: l[0].card.id, grp: r.grp, special: r.special, base: r.base });
    const from = b.getBoundingClientRect(), had = month() - r.value, mine = b.classList.contains('btn'); save(); places(); result(); toast(`Saved. ${inr(r.value)} earned.`);
    const jar = $('#res .jar'), big = $('#res .btn[data-log]'); if (!jar) return;
    KC_MOVE.coins(from, $('img', jar), pic('coin'), $('#pay')); KC_MOVE.count($('b', jar), had, had + r.value, inr, 1100);
    // Says "Saved" for a moment, which also stops a double tap from saving twice
    if (mine && big) { const t = big.innerHTML; big.disabled = true; big.classList.add('ok'); big.innerHTML = `${icon('check')}Saved`; setTimeout(() => { big.disabled = false; big.classList.remove('ok'); big.innerHTML = t; }, 1500); }
  });
  const g = $('#res [data-add]'); if (g) g.onclick = openAdd;
}

// ---- wallet ----
const feeText = (c) => (c.own ? 'Added by you' : c.fee == null ? 'Fee not confirmed' : c.fee ? `${inr(c.fee)} a year + GST` : 'No yearly fee');
let front = null, fresh = false, seeAll = false; // the card on top of the deck
function drawCards() {
  const cs = S.mine.map(card), best = [['Amazon', 'amazon'], ['Flipkart', 'flipkart'], ['Myntra', 'myntra'], ['Blinkit', 'blinkit'], ['Zepto', 'zepto'], ['Swiggy', 'swiggy'], ['Zomato', 'zomato'], ['Any other website', 'online'], ['Supermarket', 'supermarket'], ['Restaurant', 'restaurant'], ['Any other shop', 'shop'], ['IndianOil pump', 'iocl'], ['Electricity, water or gas', 'bill'], ['Mobile recharge', 'recharge'], ['Insurance', 'insurance'], ['Gift cards', 'gift'], ['Flights', 'airline']];
  const m = today().slice(0, 7), got = S.log.filter((e) => e.date.startsWith(m)).reduce((s, e) => s + e.value, 0), nof = cs.filter((c) => !c.own && c.fee == null).length;
  const stats = `<div class="stats"><div><b>${cs.length}</b>card${cs.length > 1 ? 's' : ''}</div><div><b>${inr(cs.reduce((s, c) => s + (c.fee || 0), 0))}</b>fees a year, before GST${nof ? `. ${nof} not confirmed` : ''}</div><div><b>${inr(got)}</b>earned this month</div></div>`;
  app.innerHTML = `<button class="seek" id="seek">${icon('find')}Search a card to add</button><h2>Your wallet</h2>${some()}${cs.length > 1 ? '' : stats}
    ${cs.length > 1 ? `<div class="wal"><div><div id="deck" tabindex="0" role="group" aria-label="Your cards. Swipe or use the arrow keys"></div>
      <div class="turn"><button id="prev" aria-label="Card before">${icon('left')}</button><div id="now" aria-live="polite"></div><button id="next" aria-label="Next card">${icon('right')}</button></div><div class="wins" id="wins"></div></div>
      <div><h3 style="margin-top:4px">Tap a shop. The best card rolls up.</h3><div class="sl" id="rollto">${ROLL.map((id) => `<button class="sign" data-r="${id}"><i style="--t:${tile(place(id))}">${pic(shows(place(id)))}</i><b>${esc(place(id).name)}</b></button>`).join('')}</div>
      <div class="acts"><button class="btn alt" id="rates">Rates and settings</button><button class="btn alt" id="seeall" aria-expanded="${seeAll}">${seeAll ? 'Hide the full list' : `See all ${cs.length} cards`}</button><button class="btn alt" id="add2">Add or change</button></div></div></div>${stats}` : ''}
    <div class="mine" ${cs.length > 1 && !seeAll ? 'hidden' : ''} ${cs.length > 1 ? 'style="margin-top:22px"' : ''}>${cs.map((c) => `<button data-c="${c.id}" aria-label="${esc(full(c))}, rates and settings">${face(c)}<span>${feeText(c)}</span></button>`).join('')}<div><button class="new" id="add">${icon('plus')}Add or change</button></div></div>
    <h2 style="margin-top:40px">Which card for what</h2><p class="mute">Best of your cards on a ₹1,000 payment today.</p>
    <div class="two">${[best.slice(0, 9), best.slice(9)].map((b) => `<ul class="rows">${b.map(([n, id]) => { const r = ranked(at(id), 1000)[0]; return `<li>${r.value ? face(r.card, 1) : '<div style="width:54px"></div>'}<div class="g"><b>${n}</b><span>${r.value ? esc(full(r.card)) : 'None of your cards earns here'}</span></div><div class="v">${r.value ? short(r.value / 10) : ''}</div></li>`; }).join('')}</ul>`).join('')}</div>`;
  $('#add').onclick = openAdd; $('#seek').onclick = () => { query = bank = ''; openAdd(); $('#q').focus(); };
  if (cs.length > 1) deckUp(cs);
  $$('.mine [data-c]').forEach((b) => b.onclick = () => cardSheet(b.dataset.c));
}
const ROLL = ['amazon', 'flipkart', 'swiggy', 'zepto', 'blinkit', 'myntra', 'restaurant', 'supermarket', 'uber', 'bill', 'airline', 'iocl'];
function deckUp(cs) {
  const top = ROLL.map((id) => [id, ranked(at(id), 1000)[0]]).filter(([, r]) => r.value > 0.005);
  let said = ''; const press = (id) => $$('#rollto button').forEach((b) => b.setAttribute('aria-pressed', b.dataset.r === id));
  const d = KC_DECK($('#deck'), cs, { front: Math.max(0, cs.findIndex((c) => c.id === front)), onTap: (c) => cardSheet(c.id), onStep: (n) => sound('card', n), onFront: (c) => {
    front = c.id; const w = top.filter(([, r]) => r.card.id === c.id);
    $('#now').innerHTML = `<b>${esc(full(c))}</b><span>${cs.indexOf(c) + 1} of ${cs.length}. ${feeText(c)}</span>`;
    $('#wins').innerHTML = said || (!active().includes(c.id) ? 'Not compared on the free plan. Tap the card to use it instead of another.' : w.length ? `Your best card for ${w.slice(0, 3).map(([id, r]) => `${esc(place(id).name)} <b>${short(r.value / 10)}</b>`).join(', ')}${w.length > 3 ? ` and ${w.length - 3} more` : ''}` : 'Another of your cards gives the same or more at these shops.');
    said = ''; } });
  if (fresh) { fresh = false; $('#deck').classList.add('fresh'); setTimeout(() => $('#deck') && $('#deck').classList.remove('fresh'), 700); }
  $('#prev').onclick = () => { press(''); d.roll(-1); }; $('#next').onclick = () => { press(''); d.roll(1); };
  $('#deck').addEventListener('pointerdown', () => press(''));
  $$('#rollto button').forEach((b) => b.onclick = () => {
    const id = b.dataset.r, r = ranked(at(id), 1000)[0]; press(id);
    if (r.value < 0.005) { $('#wins').textContent = `None of your cards earns at ${place(id).name}.`; return; }
    said = `Best for ${esc(place(id).name)}: <b>${inr(r.value)} back</b> on ₹1,000`;
    if (front === r.card.id) { $('#wins').innerHTML = said; said = ''; } else d.to(r.card.id);
  });
  $('#rates').onclick = () => cardSheet(front); $('#add2').onclick = openAdd;
  $('#seeall').onclick = () => { seeAll = !seeAll; $('.mine').hidden = !seeAll; $('#seeall').setAttribute('aria-expanded', seeAll); $('#seeall').textContent = seeAll ? 'Hide the full list' : `See all ${cs.length} cards`; };
}
// One card: rates, settings, source. Also opens for cards you don't have, from Next card.
function cardSheet(id) {
  const c = card(id), have = S.mine.includes(id), o = S.opts[id] || {}, y = spend(id), d = $('#card');
  d.innerHTML = `${top_(esc(c.name), 'ct')}<div class="big">${face(c)}</div>
    <p style="margin:0">${c.own ? 'Added by you.' : c.feeNote ? esc(c.feeNote) : c.fee == null ? 'We couldn’t confirm the yearly fee. See the bank’s page.' : c.fee ? `Yearly fee ${inr(c.fee)} + GST${c.waive ? `, waived when you spend ${inr(c.waive)} in a year` : ''}.` : 'No yearly fee.'}${c.fee == null && c.waive && !c.own ? ` It is waived when you spend ${inr(c.waive)} in a year.` : ''}</p>
    ${have && c.waive ? `<div class="meter"><i style="width:${Math.min(100, y / c.waive * 100)}%"></i></div><div class="small mute">${inr(y)} saved here in the last 12 months${y >= c.waive ? '. Waiver target reached.' : `, ${inr(c.waive - y)} to go.`}</div>` : ''}
    ${have && c.opt ? (c.opt.type === 'bool' ? `<label class="check" style="margin-top:10px"><input type="checkbox" id="co" ${(o[c.opt.key] ?? c.opt.def) ? 'checked' : ''}> ${esc(c.opt.label)}</label>` : `<div class="field" style="margin:16px 0 0"><label for="co">${esc(c.opt.label)}</label><input type="number" min="0" inputmode="numeric" id="co" value="${o[c.opt.key] ?? c.opt.def}"></div>`) : ''}
    ${have && c.pv ? `<div class="field" style="margin:16px 0 0"><label for="cv">What one point is worth to you (₹)</label><input type="number" id="cv" min="0" step="0.05" inputmode="decimal" value="${o.pv ?? c.pv}">${c.pvNote ? `<span class="small mute">${esc(c.pvNote)}</span>` : ''}</div>` : ''}
    ${have && !active().includes(id) ? `<div class="note">Not compared on the free plan, which compares ${P.FREE} cards.<br><button class="btn alt" id="cuse" style="margin-top:10px">Compare this card instead</button></div>` : ''}
    <h3>What it gives back</h3>${rules(c)}
    ${c.own ? '' : `<p class="small mute">${c.seen === 'page' ? `Read on the bank’s page or terms, ${CHECKED}.` : `From search extracts of ${esc(c.bank)}’s own pages, ${CHECKED}. We couldn’t open the page itself.`} <a href="${c.url}" target="_blank" rel="noopener">Bank’s page</a></p>`}
    ${have ? `${c.own ? '<button class="btn alt full" id="ce" style="margin-bottom:6px">Change its rates</button>' : ''}<button class="link" id="cr">Remove this card</button>` : '<button class="btn full" id="ca">I have this card</button>'}`;
  const set = (k, v) => { S.opts[id] = { ...S.opts[id], [k]: v }; save(); drawBehind(); toast('Saved'); }, on = (q, ev, f) => { const e = $(q, d); if (e) e[ev] = () => f(e); };
  const drawBehind = () => { if (view !== 'own') draw(); };
  on('#co', 'onchange', (e) => set(c.opt.key, c.opt.type === 'bool' ? e.checked : Math.max(0, +e.value || 0)));
  on('#cv', 'onchange', (e) => { const n = +e.value; set('pv', n > 0 ? n : c.pv); if (!(n > 0)) e.value = c.pv; });
  on('#ce', 'onclick', () => { const x = S.own.find((v) => v.id === id); form = { ...x, cap: x.cap || '', extra: x.extra.map((v) => ({ ...v })) }; go('own'); });
  on('#cuse', 'onclick', () => { S.use = [id, ...active().slice(0, P.FREE - 1)]; front = id; save(); go('cards'); toast('This card is now compared'); });
  on('#cr', 'onclick', () => { S.mine = S.mine.filter((x) => x !== id); save(); draft = new Set(); go(S.mine.length ? 'cards' : 'start'); toast('Card removed. Its saved payments stay in Rewards.'); });
  on('#ca', 'onclick', () => { S.mine.push(id); front = id; fresh = true; save(); go('cards'); toast('Card added'); });
  sheet(d);
}
function rules(c) {
  const rate = (r) => (r.pct != null ? pct(r.pct) : `${r.pts} point${r.pts > 1 ? 's' : ''} per ₹${r.per}${r.slabs ? ', then more' : ''}`);
  const where = (r) => { const n = r.places || r.cats, t = n ? n.map((x) => (r.places ? place(x).name : CATS[x])).join(', ') + (r.online === true ? ', online only' : r.online === false ? ', in shops only' : '') : r.online === true ? 'Online' : r.online === false ? 'In shops' : 'Everything else'; return t + (r.when ? c.opt.say : ''); };
  const lim = (r) => [r.cap && `limit ${r.pct != null ? inr(r.cap) : r.cap.toLocaleString('en-IN') + ' points'} a ${r.capPer || 'month'}${r.each ? ' at each shop' : ''}`, r.capBase && `limit ${r.capBase}× your 1% cashback`, r.tx && `most ${r.pct != null ? inr(r.tx) : r.tx + ' points'} per payment`, r.min && `from ${inr(r.min)}`].filter(Boolean).join(', ');
  const catchAll = c.rules.some((r) => !r.places && !r.cats && r.online == null) || (c.rules.some((r) => r.online === true && !r.cats) && c.rules.some((r) => r.online === false && !r.cats));
  return `<ul class="rows">${[...c.rules, ...(catchAll ? [] : [c.base])].map((r) => `<li><div class="g"><b>${esc(where(r))}</b><span>${lim(r)}</span></div><div class="v">${rate(r)}</div></li>`).join('')}<li><div class="g"><b>Earns nothing</b><span>${c.none.map((x) => CATS[x]).join(', ')}${c.id === 'axis-ace' ? ' (bills and recharges do earn through Google Pay)' : c.id === 'axis-airtel' ? ' (bills and recharges do earn through Airtel Thanks)' : c.none.some((k) => c.rules.some((r) => r.places && r.places.some((x) => place(x).cat === k))) ? ' (except at the places listed above)' : ''}</span></div></li></ul>`;
}
function spend(id) { const f = new Date(); f.setFullYear(f.getFullYear() - 1); const d = f.toISOString().slice(0, 10); return S.log.reduce((s, e) => (e.card === id && e.date > d ? s + e.amount : s), 0); }

// ---- next card ----
const PLAN = [['amazon', 'Amazon', 'box', 3000], ['flipkart', 'Flipkart', 'bags', 2000], ['online', 'Other websites', 'web', 2000], ['blinkit', 'Grocery apps', 'milk', 4000], ['swiggy', 'Food delivery', 'noodles', 2000], ['restaurant', 'Restaurants', 'plate', 2000], ['supermarket', 'Supermarket', 'cart', 3000], ['shop', 'Other shops', 'store', 4000], ['makemytrip', 'Travel booking', 'suitcase', 0], ['pump', 'Petrol', 'pump', 2000], ['bill', 'Bills', 'bulb', 2000]];
function drawFind() {
  if (!plan.pro) { app.innerHTML = `<h2>Find your next card</h2>${stage('happy', 'I can find it with Pro!', null, 'wide', ['search', 'coin', 'trophy'])}<p class="lead" style="margin-top:16px">Pro checks every card in our list against your own spending, and shows which one would add the most after its fee.</p><button class="btn" data-plan>See Pro plans</button>`; return; }
  const v = S.plan || Object.fromEntries(PLAN.map((p) => [p[0], p[3]]));
  app.innerHTML = `<h2>Find your next card</h2>${stage('happy', 'Let’s find your next card!', null, 'wide', ['search', 'coin', 'trophy'])}<p class="mute" style="max-width:60ch;margin-top:14px">See which new card would add the most to the cards you already have, after its yearly fee.</p>
    <div class="plan"><div><h3 style="margin-top:8px">Your month</h3>${S.plan ? '' : '<p class="small mute" id="eg">These are example amounts. Change them to yours.</p>'}<div class="box">${PLAN.map(([id, n, i]) => `<div class="spend">${pic(i)}<label for="s-${id}">${n}</label><div><span>₹</span><input type="number" min="0" inputmode="numeric" id="s-${id}" data-w="${id}" value="${v[id] || 0}"></div></div>`).join('')}</div></div><div id="plan" aria-live="polite"></div></div>`;
  let t; $$('[data-w]').forEach((i) => i.oninput = () => { if ($('#eg')) $('#eg').remove(); S.plan = Object.fromEntries($$('[data-w]').map((x) => [x.dataset.w, Math.max(0, +x.value || 0)])); save(); clearTimeout(t); t = setTimeout(planned, 350); });
  planned(v);
}
function planned(v = S.plan) {
  const box = $('#plan'); if (!box) return;
  const sp = PLAN.map(([id]) => [at(id), v[id] || 0]), cs = S.mine.map(card), run = (l) => KC.year(l, sp, { opts: S.opts });
  if (!sp.some((x) => x[1])) { box.innerHTML = '<p class="lead" style="margin-top:20px">Type at least one amount.</p>'; return; }
  const now = run(cs), others = CARDS.filter((c) => !S.mine.includes(c.id)), sure = others.filter((c) => c.fee != null);
  const up = sure.map((c) => ({ c, d: run([...cs, c]).net - now.net })).filter((x) => x.d >= 100).sort((a, b) => b.d - a.d).slice(0, 5);
  const pay = cs.filter((c) => c.fee > 0).map((c) => ({ c, d: now.net - run(cs.filter((x) => x !== c)).net }));
  box.innerHTML = `<div class="sum"><b>${inr(now.rewards)}</b>a year from the cards you have${now.fees ? `, before ${inr(now.fees)} in fees` : ''}, if you always use the best one</div>
    <h3>Add one of these</h3>${up.length ? `<ul class="rows">${up.map(({ c, d }) => `<li><button class="tapme" data-c="${c.id}">${face(c, 1)}<div class="g"><b>${esc(full(c))}</b><span>${feeText(c)}${/guess/.test(c.pvNote || '') ? '. Point value is our guess' : c.seen === 'search' ? '. Check its rates on the bank’s site' : ''}</span></div><div class="v gain">+${inr(d)}<br><span class="small mute" style="font-weight:400">a year</span></div></button></li>`).join('')}</ul>` : '<p>No card in our list would add ₹100 or more a year. Your cards already cover this spending well.</p>'}
    ${pay.length ? `<h3>Is your yearly fee worth it?</h3><ul class="rows">${pay.map(({ c, d }) => `<li>${face(c, 1)}<div class="g"><b>${esc(full(c))}</b><span>${d >= 0 ? 'Earns more than its fee' : 'Costs more than it adds'}</span></div><div class="v ${d >= 0 ? 'gain' : 'loss'}">${d >= 0 ? '+' : '−'}${inr(Math.abs(d))}</div></li>`).join('')}</ul>` : ''}
    <p class="small mute" style="margin-top:14px">Counts rewards and yearly fees only, not joining gifts, lounge visits or spend bonuses. ${others.length - sure.length} cards are left out because we couldn’t confirm their fee. Banks decide who gets a card. No bank pays us to be on this list. This is not a recommendation to apply for or close a card. <a href="disclaimer.html">Disclaimer</a></p>`;
  $$('[data-c]', box).forEach((b) => b.onclick = () => cardSheet(b.dataset.c));
}

// ---- rewards ----
function drawSaved() {
  const m = today().slice(0, 7), mon = S.log.filter((e) => e.date.startsWith(m)), sum = (l, f) => l.reduce((s, e) => s + f(e), 0);
  const got = sum(mon, (e) => e.value), miss = sum(mon, (e) => Math.max(0, e.best - e.value)), sp = sum(mon, (e) => e.amount);
  const by = [...new Set(mon.map((e) => e.card))].map((id) => ({ c: card(id), v: sum(mon.filter((e) => e.card === id), (e) => e.value), a: sum(mon.filter((e) => e.card === id), (e) => e.amount) })).sort((a, b) => b.v - a.v);
  app.innerHTML = `<h2>Rewards this month</h2>${S.log.length ? `${plan.pro ? '' : '<p class="note">Your saved payments are safe. New ones need Pro. <button class="link" data-plan>See plans</button></p>'}${stage(miss >= 1 ? 'shock' : 'love', miss >= 1 ? `Oh no, ${inr(miss)} missed!` : mon.length ? 'Best card every time!' : 'A fresh month. Let’s save!', null, 'wide', ['trophy', 'coin', 'coin'])}<div class="earned">${inr(got)}</div><p class="lead" style="margin:4px 0 0">earned on ${inr(sp)} of spending</p>${got + miss > 0 ? `<div class="split" aria-hidden="true"><i style="flex:${got}"></i>${miss >= 1 ? `<i style="flex:${miss}"></i>` : ''}</div>` : ''}<p>${miss >= 1 ? `<b class="loss">${inr(miss)} missed</b> by using another card` : mon.length ? 'You used the best card every time.' : ''}</p>
    <div class="two"><div>${by.length ? `<h3>By card</h3><ul class="rows">${by.map((x) => `<li>${face(x.c, 1)}<div class="g"><b>${esc(full(x.c))}</b><span>${inr(x.a)} spent</span></div><div class="v">${inr(x.v)}</div></li>`).join('')}</ul>` : '<p class="mute">Nothing saved this month yet.</p>'}
      <p class="small mute">Estimates, not your bank’s figures. Limits here follow the calendar month. Some banks follow your statement date.</p></div>
    <div><h3>Payments</h3><ul class="rows">${[...S.log].reverse().slice(0, 100).map((e) => `<li><div class="g"><b>${esc(e.pn || (place(e.place) || {}).name || e.place)}, ${inr(e.amount)}</b><span>${new Date(e.date + 'T00:00').toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}, ${esc(full(card(e.card)))}${e.best - e.value >= 1 && card(e.bestCard) ? `. ${esc(card(e.bestCard).name)} would have given ${inr(e.best)}` : ''}</span></div><div class="v">${inr(e.value)}<br><button class="link small" style="padding:0" data-del="${e.id}" aria-label="Delete this payment">Delete</button></div></li>`).join('')}</ul></div></div>`
    : `${stage('hi', 'I’ll count your rewards here.', null, 'wide', ['trophy', 'coin', 'coin'])}<p class="lead" style="margin-top:16px">${plan.pro ? 'Nothing saved yet. After you pay, tap “I paid with this card” and your rewards add up here. It also keeps count of each card’s monthly limit.' : 'With Pro, you save each payment and your rewards add up here. It also keeps count of each card’s monthly limit.'}</p>${plan.pro ? '<button class="btn" id="topay">Find my best card</button>' : '<button class="btn" data-plan>See Pro plans</button>'}`}`;
  KC_MOVE.count($('.earned'), 0, got, inr, 900); KC_MOVE.count($('.loss'), 0, miss, (n) => `${inr(n)} missed`, 900);
  if ($('#topay')) $('#topay').onclick = () => go('pay');
  app.querySelectorAll('[data-del]').forEach((b) => b.onclick = () => { S.log = S.log.filter((e) => e.id !== b.dataset.del); save(); draw(); toast('Payment deleted'); });
}
// ---- plans ----
const some = () => plan.pro || S.mine.length <= P.FREE ? '' : `<p class="note">Comparing ${P.FREE} of your ${S.mine.length} cards. <button class="link" data-plan>Compare all with Pro</button></p>`;
// After the trial, or before it starts, the app shows only this
function drawLock() {
  const y = P.PLANS.find((p) => p.m === 12), n = S.mine.length, f = plan.fresh;
  app.innerHTML = `<div class="shut">${stage(f ? 'love' : 'sad', f ? 'Your cards are ready!' : 'I miss you!', card(S.mine[0]), 'tall')}
    <div><h2>${f ? `Start your ${P.TRIAL} free days` : 'Your Pro has ended'}</h2><p class="lead">${f ? `See the best of your ${n > 1 ? n + ' cards' : 'cards'} at every shop. No payment details needed.` : `Choose a plan to keep using the app. Yearly Pro is ₹${y.price}, about ₹${P.monthly(y)} a month.`}</p>
    <button class="btn full" data-plan>${f ? 'Start free trial' : 'See plans'}</button>
    ${f ? `<p class="small mute" style="margin-top:14px">After ${P.TRIAL} days, the app needs a plan, from ₹${P.PLANS[0].price} a month. Nothing is charged unless you choose one.</p>` : `<p class="small mute" style="margin-top:14px">Your cards${S.log.length ? ' and saved payments' : ''} are safe on this phone and come back with your plan.</p>`}</div></div>`;
}
// A reminder on the main screen: when Pro is about to end, and after it has. "Not now" hides it for a week, or for a day in the last days.
function remind() {
  if (!P.on || !S.mine.length || (mem.auto && mem.auto.on) || mem.hush > today()) return '';
  const y = P.PLANS.find((p) => p.m === 12), left = plan.kind === 'trial' ? plan.left : plan.kind === 'paid' ? Math.round((Date.parse(plan.end) - Date.parse(today())) / 864e5) + 1 : 0;
  const yearly = `${P.lock ? 'After that, the app needs a plan. ' : ''}Yearly Pro is ₹${y.price}, about ₹${P.monthly(y)} a month.`, when = left === 1 ? 'today' : left === 2 ? 'tomorrow' : `in ${left} days`;
  const t = plan.fresh ? [`Try Pro free for ${P.TRIAL} days`, 'Compare all your cards, track limits and find your next card.', 'Start free trial']
    : plan.kind === 'free' ? ['Your Pro has ended', `Your cards and saved payments are safe. ${yearly}`, 'See yearly Pro']
    : left <= (plan.kind === 'trial' ? 3 : 7) ? [`Your ${plan.kind === 'trial' ? 'free trial' : 'Pro'} ends ${when}`, yearly, 'Keep Pro'] : null;
  return t ? `<div class="note up4"><b>${t[0]}</b><p>${t[1]}</p><div><button class="btn" id="yes">${t[2]}</button><button class="link" id="later">Not now</button></div></div>` : '';
}
document.addEventListener('click', (e) => {
  if (e.target.id === 'yes') { pickM = 12; planSheet(); }
  if (e.target.id === 'later') { mem.hush = P.add(today(), plan.pro ? 1 : 7); keep(); draw(); }
});
function badge() {
  const b = $('.safe'); if (!P.on || !S.mine.length) { b.innerHTML = P.lock ? `No card numbers.<br>${P.TRIAL} days free.` : 'No card numbers.<br>No login.'; return; }
  b.innerHTML = `<button class="badge" data-plan>${plan.kind === 'paid' ? 'Pro' : plan.kind === 'trial' ? `Pro trial<br><b>${plan.left} day${plan.left > 1 ? 's' : ''} left</b>` : plan.fresh ? `${P.lock ? P.TRIAL + ' days free' : 'Free plan'}<br><b>${P.lock ? 'Start now' : 'Try Pro free'}</b>` : `${P.lock ? 'Pro ended' : 'Free plan'}<br><b>${P.lock ? 'See plans' : 'See Pro'}</b>`}</button>`;
}
document.addEventListener('click', (e) => { if (e.target.closest('[data-plan]')) planSheet(); });
let pickM = 12;
function planSheet(why) {
  const d = $('#plans'), t = plan;
  $$('dialog.pop[open]').forEach((x) => x !== d && x.close());
  d.innerHTML = `${top_('Plastic Money Edge Pro', 'plt')}
    ${why ? `<p class="note">${why}</p>` : ''}<p style="margin-top:0">${t.kind === 'paid' ? `<b>You have Pro until ${day(t.end)}.</b> ${mem.auto && mem.auto.on ? '' : `Buying again adds time after that date.`}` : t.kind === 'trial' ? `<b>Your free trial runs until ${day(t.end)}.</b> ${mem.auto && mem.auto.on ? 'After that, autopay takes the first payment.' : `Nothing is charged unless you choose a plan.${P.lock ? ' After the trial, the app needs one.' : ''} If you buy now, your plan starts after the trial.`}` : t.fresh ? `<b>Try Pro free for ${P.TRIAL} days.</b> Sign in to start. No payment details needed, and nothing is charged unless you choose a plan.` : '<b>Your Pro has ended.</b> Your cards and saved payments are all still here.'}</p>${P.login && !mem.user ? signBox() : ''}
    ${P.login && !mem.user ? '' : mem.auto && mem.auto.on ? autoBox() : `<div class="tiers" role="radiogroup" aria-label="Choose a plan">${P.PLANS.map((p) => `<button role="radio" data-m1="${p.m}" aria-checked="${p.m === pickM}"><span><b>${p.name}</b>${p.m > 1 ? `<small>₹${P.monthly(p)} a month, save ₹${P.saving(p)}</small>` : '<small>Try it for a month</small>'}</span><strong>₹${p.price}</strong></button>`).join('')}</div>
    <button class="btn full" id="buy"></button><p class="small mid" id="terms" style="padding:10px 0 0"></p>${P.login && P.once ? '<div class="mid" style="padding:0"><button class="link" id="once">Pay once instead, without autopay</button></div>' : ''}`}
    <ul class="why"><li>${icon('check')}${P.lock ? 'The best of all your cards at every shop' : `Compare all your cards, not only ${P.FREE}`}</li><li>${icon('check')}Save payments and see rewards earned and missed</li><li>${icon('check')}Track each card’s monthly limit</li><li>${icon('check')}Find the next card worth getting</li></ul>
    ${P.lock ? '' : `<p class="small mute">Free forever: your best card at every shop, comparing ${P.FREE} cards.</p>`}
    <div class="field" style="margin-top:18px"><label for="pk">Have a Pro key? Paste it here</label><input id="pk" type="text" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="PME-…"></div><p class="warn" id="pe" role="alert" hidden></p><button class="btn alt full" id="pu">Turn on Pro</button>${mem.user ? `<p class="small mute" style="margin:20px 0 0">Signed in as <b>${esc(mem.user.email)}</b></p><button class="link small" id="so">Sign out</button> <button class="link small" id="fg" style="margin-left:18px">Delete my account</button>` : ''}<p class="small mute"><a href="terms.html">Terms</a>, <a href="refund.html">refunds</a>, <a href="privacy.html">privacy</a></p>`;
  const show = () => { const p = P.PLANS.find((x) => x.m === pickM); $$('[data-m1]', d).forEach((b) => b.setAttribute('aria-checked', +b.dataset.m1 === pickM)); if (!$('#buy')) return; const a = P.login; $('#buy').textContent = a ? `Start autopay, ₹${p.price} ${p.every}` : `Get ${p.name} for ₹${p.price}`; $('#terms').textContent = a ? `₹${p.price} ${t.kind === 'free' ? 'today' : `on ${day(t.next)}`}, then ₹${p.price} ${p.every} until you cancel. Cancel here at any time.` : 'One payment. It does not renew by itself.'; };
  $$('[data-m1]', d).forEach((b) => b.onclick = () => { pickM = +b.dataset.m1; show(); });
  if ($('.tiers', d)) $('.tiers', d).onkeydown = (e) => { const s = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key]; if (!s) return; e.preventDefault(); const l = P.PLANS, i = (l.findIndex((x) => x.m === pickM) + s + l.length) % l.length; pickM = l[i].m; show(); $(`[data-m1="${pickM}"]`, d).focus(); };
  const chosen = () => P.PLANS.find((x) => x.m === pickM);
  if ($('#buy')) $('#buy').onclick = () => (P.login ? startAuto(chosen()) : paySheet(chosen()));
  if ($('#once')) $('#once').onclick = () => paySheet(chosen());
  if ($('#stop')) $('#stop').onclick = stopAuto;
  if ($('#gs')) signIn();
  if ($('#so')) $('#so').onclick = () => { signedOut(); planSheet('You’re signed out. Your cards are still on this phone.'); };
  if ($('#fg')) $('#fg').onclick = forget;
  $('#pu').onclick = () => useKey($('#pk').value);
  show(); if (d.open) d.scrollTop = 0; else sheet(d);
}
// ---- sign-in and autopay ----
const ask = async (what, body) => { const r = await fetch(P.SET.auto + what, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ pass: mem.user && mem.user.pass, ...body }) }); if (!r.ok) throw Object.assign(new Error(what), { status: r.status }); return r.json(); };
const loaded = {}, script = (u) => loaded[u] || (loaded[u] = new Promise((ok, no) => { const s = document.createElement('script'); s.src = u; s.onload = ok; s.onerror = () => { delete loaded[u]; s.remove(); no(); }; document.head.append(s); }));
// Google doesn't allow sign-in inside other apps' browsers, such as Instagram's
const inside = /Instagram|FBAN|FBAV|; wv\)/.test(navigator.userAgent);
const signBox = () => `<div class="note"><b>Sign in with your email</b><br>${inside ? 'Google sign-in doesn’t work inside this app. Open the menu at the top, choose “Open in Chrome” or “Open in browser”, and sign in there.' : '<div id="gs" style="min-height:44px;margin:12px 0 8px"></div><span class="small">We save only your email and plan. Your cards and payments stay on this phone.</span>'}</div>`;
async function signIn() {
  try {
    await script('https://accounts.google.com/gsi/client'); const box = $('#gs'); if (!box) return; const G = window.google.accounts.id;
    if (!signIn.ready) { G.initialize({ client_id: P.SET.google, callback: signedIn }); signIn.ready = true; }
    G.renderButton(box, { theme: 'filled_blue', size: 'large', text: 'continue_with', shape: 'pill', width: Math.min(300, box.clientWidth) });
  } catch (e) { if ($('#gs')) $('#gs').textContent = 'Couldn’t load the sign-in button. Check your internet and open this again.'; }
}
// A random code, made at the first sign-in, so one phone gets one free trial. It says nothing about the person or the phone.
function phone() {
  let c; try { c = localStorage.getItem('kc.phone'); if (!/^[a-f0-9]{32}$/.test(c)) localStorage.setItem('kc.phone', c = [...crypto.getRandomValues(new Uint8Array(16))].map((n) => n.toString(16).padStart(2, '0')).join('')); } catch (e) { c = ''; }
  return c;
}
async function signedIn(g) {
  toast('Signing you in…');
  try {
    const r = await ask('/login', { token: g.credential, phone: phone() }); mem.user = { email: r.email, pass: r.pass }; mem.trial = r.trial; await took(r.auto);
    draw(); const gone = r.used && plan.kind === 'free'; planSheet(gone ? 'This phone has already used its free trial. Choose a plan to go on, or sign in with the email you used before.' : ''); if (!gone) toast(plan.kind === 'paid' ? 'Welcome back. Pro is on.' : plan.kind === 'trial' ? `Pro is on. ${plan.left} day${plan.left > 1 ? 's' : ''} left in your trial.` : 'You’re signed in.');
  } catch (e) { toast('Couldn’t sign you in. Please try again.'); }
}
function signedOut() { if (mem.auto && mem.auto.kid) mem.keys = mem.keys.filter((k) => k.id !== mem.auto.kid); mem.user = mem.auto = mem.trial = null; try { window.google.accounts.id.disableAutoSelect(); } catch (e) {} keep(); draw(); }
async function forget() {
  const b = $('#fg'); if (b.dataset.sure !== '1') { b.dataset.sure = '1'; b.textContent = 'Tap again to delete'; return; }
  try { await ask('/forget'); signedOut(); planSheet('Your account is deleted. Your cards are still on this phone.'); }
  catch (e) { toast(e.status === 409 ? 'Cancel autopay first, then delete your account.' : 'Couldn’t delete it. Try again later.'); }
}
const autoBox = () => { const a = mem.auto, p = P.PLANS.find((x) => x.m === a.m); return `<div class="note"><b>Autopay is on</b><br>₹${p.price} ${p.every}.${a.next ? ` Next payment: ${day(a.next)}.` : ''}<br><button class="btn alt" id="stop" style="margin-top:12px;background:var(--card)">Cancel autopay</button></div>`; };
// What the helper says replaces what we had, so a renewal, refund or block shows here too
async function took(r) {
  const old = mem.auto && mem.auto.kid, k = r && r.key && await P.check(r.key);
  mem.keys = mem.keys.filter((x) => x.id !== old && (!k || x.id !== k.id)); if (k) mem.keys.push(k);
  mem.auto = r && (r.on || k) ? { id: r.id, m: r.m, on: r.on, next: r.next ? new Date(r.next * 1000 + 198e5).toISOString().slice(0, 10) : null, kid: k ? k.id : null } : null;
  mem.asked = today(); keep();
}
async function startAuto(p) {
  const b = $('#buy'), was = b.textContent; b.disabled = true; b.textContent = 'Opening payment…';
  try {
    const [r] = await Promise.all([ask('/start', { m: p.m, from: plan.next }), script('https://checkout.razorpay.com/v1/checkout.js')]);
    mem.asked = ''; keep(); // ask again next time, in case this page closes before the answer
    closeAll(); // Razorpay's window can't sit above a sheet
    new window.Razorpay({ key: r.key_id, subscription_id: r.id, name: 'Plastic Money Edge', description: `Pro, ₹${p.price} ${p.every}`, prefill: { email: mem.user.email }, theme: { color: '#6a35e8' }, handler: () => finish(r.id), modal: { ondismiss: () => { planSheet('Autopay wasn’t started. If your UPI app shows it as approved, wait a minute and open the app again.'); } } }).open();
  } catch (e) {
    b.disabled = false; b.textContent = was;
    if (e && e.status === 401) { signedOut(); return planSheet('Please sign in again.'); }
    if (e && e.status === 409) { mem.asked = ''; await renew(); return planSheet('Autopay is already on for this email.'); }
    toast('Couldn’t open the payment. Check your internet and try again.');
  }
}
async function finish(id) {
  toast('Checking your payment…');
  for (const wait of [0, 2000, 4000, 8000]) {
    await new Promise((ok) => setTimeout(ok, wait));
    try { const r = (await ask('/check', { id })).auto; if (r.on) { await took(r); draw(); toast(r.key ? 'Pro is on. Autopay is set.' : `Autopay is set. First payment: ${day(mem.auto.next)}.`); return; } } catch (e) {}
  }
  planSheet('Your payment is taking longer than usual. Open the app again in a few minutes and Pro will turn on by itself.');
}
async function stopAuto() {
  const b = $('#stop'); if (b.dataset.sure !== '1') { b.dataset.sure = '1'; b.textContent = 'Tap again to cancel autopay'; return; }
  b.disabled = true; b.textContent = 'Cancelling…';
  try { await took((await ask('/cancel', { id: mem.auto.id })).auto); draw(); planSheet(`Autopay is cancelled. No more payments will be taken.${plan.kind === 'paid' ? ' You keep Pro for the days you paid for.' : ''}`); }
  catch (e) { b.disabled = false; b.dataset.sure = ''; b.textContent = 'Cancel autopay'; toast('Couldn’t cancel. Try again, or cancel it in your UPI app.'); }
}
// Once a day, ask what this person has. Without internet, the last answer keeps working until its end date.
async function renew() {
  if (!P.login || !mem.user || mem.asked === today()) return;
  const had = plan.kind;
  try { const r = await ask('/me'); mem.trial = r.trial; await took(r.auto); } catch (e) { if (e.status !== 401) return; signedOut(); }
  if (!$('dialog.pop[open]')) { if (plan.kind !== had) draw(); else badge(); }
}
function paySheet(p) {
  const d = $('#plans'), G = P.SET, link = G.links[p.m];
  const msg = `Hi! I paid ₹${p.price} for Plastic Money Edge Pro, ${p.name}.\nStart date: ${plan.next}\nPayment reference (UTR): `;
  const pay = link || `upi://pay?pa=${encodeURIComponent(G.upi).replace('%40', '@')}&pn=${encodeURIComponent(G.payee)}&am=${p.price}&cu=INR&tn=${encodeURIComponent('Plastic Money Edge Pro ' + p.name)}`;
  const ask = /^mailto:/.test(G.contact) ? `${G.contact}?subject=${encodeURIComponent('Pro key, ' + p.name)}&body=${encodeURIComponent(msg)}` : /wa\.me/.test(G.contact) ? `${G.contact}?text=${encodeURIComponent(msg)}` : G.contact;
  d.innerHTML = `${top_(`${p.name}, ₹${p.price}`, 'plt')}<ol class="how3">
    <li><b>Pay ₹${p.price}</b>${link ? `<a class="btn full" href="${esc(link)}" target="_blank" rel="noopener">Open the payment page</a>` : `<a class="btn full" href="${esc(pay)}">Pay with a UPI app</a><p class="small">Or pay to this UPI ID: <b class="sel">${esc(G.upi)}</b> <button class="link small" id="cu">Copy</button></p>`}</li>
    <li><b>Ask for your key</b><p>Copy this message, add your payment reference, and send it to us.</p><pre class="msg">${esc(msg)}</pre><div class="pair"><button class="btn alt" id="cm">Copy message</button><a class="btn alt" href="${esc(ask)}" target="_blank" rel="noopener">Send it to us</a></div></li>
    <li><b>Paste the key</b><p>We check the payment and reply with your Pro key. Paste it on the Pro screen.</p></li></ol><button class="link" id="bk">Back to plans</button>`;
  const copy = (t, s) => { const no = () => toast('Couldn’t copy. Press and hold the text instead.'); try { navigator.clipboard.writeText(t).then(() => toast(s), no); } catch (e) { no(); } };
  if ($('#cu')) $('#cu').onclick = () => copy(G.upi, 'UPI ID copied');
  $('#cm').onclick = () => copy(msg, 'Message copied'); $('#bk').onclick = () => planSheet(); d.scrollTop = 0;
}
async function useKey(t) {
  const no = (x) => { $('#pe').textContent = x; $('#pe').hidden = false; };
  let k; try { k = await P.check(t); } catch (e) { return no('This browser can’t check the key. Open the website in Chrome or Safari and try again.'); }
  if (!k) return no('That key isn’t right. Copy the whole key, from PME to the end.');
  if (P.SET.blocked.includes(k.id)) return no('This key has been switched off. Message us if you think that’s a mistake.');
  if (k.end < today()) return no(`This key ended on ${day(k.end)}.`);
  if (!mem.keys.some((x) => x.id === k.id)) mem.keys.push(k);
  keep(); history.back(); setTimeout(() => { draw(); toast(`Pro is on until ${day(k.end)}. Keep your key safe.`); }, 60);
}
// Saved keys are checked again each time the app opens
if (P.on && mem.keys.length) Promise.all(mem.keys.map((k) => P.check(k.key))).then((l) => { if (l.every(Boolean)) return; mem.keys = l.filter(Boolean); if (!$('dialog.pop[open]')) draw(); else keep(); }).catch(() => {});

$$('nav [data-go]').forEach((b) => b.onclick = () => { sec = ''; go(b.dataset.go); });
$('#plus').onclick = () => { if (view === 'add') return; query = bank = ''; sound('cards'); openAdd(); };
$('#home').onclick = () => go(S.mine.length ? 'pay' : 'start');
// The website's search opens the app with ?q=words or ?add=card
const from = new URLSearchParams(location.search), want = card(from.get('add')), words = (from.get('q') || '').slice(0, 60);
if (want || words || from.get('own')) {
  draft = new Set(want ? [...S.mine, want.id] : S.mine); query = want ? full(want) : words; if (S.mine.length) view = 'add';
  try { history.replaceState('', '', location.pathname); } catch (e) {}
  if (from.get('own')) { form = { name: '', bank: '', online: '', shop: '', cap: '', bills: false, extra: [], from: view }; view = 'own'; }
}
push({ v: view }, true); draw(); renew();
if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {});
