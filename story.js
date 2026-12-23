// "Three taps, then pay": a phone that shows the real steps. One clock drives everything, so any moment can be drawn on its own
(() => {
  const { CARDS, PLACES } = KC_DATA, { pic, face, tile, shows, icon, inr, esc } = KC_ART, $ = (s) => document.querySelector(s), box = $('#story');
  if (!box) return;
  const card = (id) => CARDS.find((c) => c.id === id), TYPED = 'axis flipkart', AMT = 2000, SHOPS = ['amazon', 'swiggy', 'uber', 'zepto', 'myntra', 'iocl'], PICK = 4;
  const have = ['sbi-cashback', 'hdfc-swiggy', 'axis-flipkart'].map(card), shop = PLACES.find((p) => p.id === SHOPS[PICK]);
  const ranked = KC.rank(have, { ...shop, online: true }, AMT, {}), gets = have.map((c) => ranked.find((r) => r.card === c).value), win = have.indexOf(ranked[0].card);
  // When each step starts, and a moment in it that reads well as a still picture
  const START = [0, 3.7, 7.1], STILL = [2.35, 5, 10.4], END = 13;
  const tileOf = (p) => `<i style="--t:${tile(p)}">${pic(shows(p))}</i>`;
  box.innerHTML = `<div class="sc" aria-hidden="true">
    <div class="s1"><b class="st">Your cards</b><div class="sb">${icon('find')}<span></span><u></u></div></div>
    <div class="s2"><b class="st">Where are you paying?</b>${SHOPS.map((id) => { const p = PLACES.find((x) => x.id === id); return `<div class="tl">${tileOf(p)}<b>${esc(p.name)}</b></div>`; }).join('')}</div>
    <div class="fl" style="--t:${tile(shop)}"></div>
    <div class="s3"><b class="st">${esc(shop.name)}</b><span class="am">${inr(AMT)} kurta</span></div><div class="big">${pic(shows(shop))}</div>
    <div class="rs"><b></b><span>back with ${esc(have[win].bank)} ${esc(have[win].name)}</span></div>
    ${pic('coin', 'co')}${pic('coin', 'co')}${pic('sparkles', 'co')}
    ${have.map((c, i) => `<em>${i === win ? '' : inr(gets[i])}</em>`).join('')}${have.map((c) => face(c)).join('')}
    <div class="tap"></div></div><button id="hold" type="button"></button>`;
  const q = (s) => box.querySelector(s), all = (s) => [...box.querySelectorAll(s)], el = { s1: q('.s1'), s2: q('.s2'), s3: q('.s3'), fl: q('.fl'), big: q('.big'), rs: q('.rs'), typed: q('.sb span'), caret: q('.sb u'), tap: q('.tap'), sum: q('.rs b'), cards: all('.face'), tiles: all('.tl'), notes: all('em'), bits: all('.co') };
  const steps = [...document.querySelectorAll('#steps button')], bars = steps.map((b) => b.querySelector('i')), hold = $('#hold');
  const clamp = (v) => Math.min(1, Math.max(0, v)), part = (t, a, b) => clamp((t - a) / (b - a)), glide = (u) => u * u * u * (10 - 15 * u + 6 * u * u), land = (u) => 1 - (1 - u) ** 3, mix = (a, b, k) => a + (b - a) * k;
  const put = (e, x, y, s = 1, o = 1, r = 0) => { e.style.transform = `translate(${x.toFixed(2)}px,${y.toFixed(2)}px) rotate(${r.toFixed(2)}deg) scale(${s.toFixed(4)})`; e.style.opacity = o.toFixed(3); };
  // The screen is 270 by 480. Cards are 200 wide and rest in a row at the bottom, which stays through all three steps
  const ROW = (i) => ({ x: 16 + i * 83, y: 394, s: 0.36 }), TILE = (i) => ({ x: 20 + (i % 3) * 82, y: 74 + Math.floor(i / 3) * 112 }), HOT = { x: TILE(PICK).x + 33, y: TILE(PICK).y + 33 };
  let step = -1;
  function draw(t) {
    const away = part(t, 12.3, 12.95), out1 = glide(part(t, 3.3, 3.75)), grow = glide(part(t, 5.75, 6.5)), shrink = glide(away), open = grow * (1 - shrink), rise = land(part(t, 6.9, 7.55)) * (1 - shrink);
    // 1. type a name, tap the card, it joins the row
    put(el.s1, 0, t > 12.4 ? 10 * (1 - land(part(t, 12.55, 12.95))) : -14 * out1, 1, t > 12.4 ? part(t, 12.55, 12.95) : 1 - out1);
    const n = Math.round(TYPED.length * part(t, 0.5, 1.5)); el.typed.textContent = t < 3.75 ? TYPED.slice(0, n) : ''; el.caret.style.opacity = t < 1.7 && t % 0.7 < 0.45 ? 1 : 0;
    // 2. shops arrive one after another, then the tapped one fills the screen
    const out2 = part(t, 6.05, 6.4); el.s2.style.opacity = (t < START[1] ? 0 : 1 - out2).toFixed(3); put(q('.s2 .st'), 0, 10 * (1 - land(part(t, 3.7, 4.05))), 1, part(t, 3.7, 3.95));
    el.tiles.forEach((e, i) => { const k = land(part(t, 3.8 + i * 0.06, 4.2 + i * 0.06)), press = i === PICK ? Math.sin(Math.PI * part(t, 5.55, 5.8)) * 0.1 : 0, a = TILE(i); put(e, a.x, a.y + 26 * (1 - k), 1 - press, k); });
    el.fl.style.clipPath = `circle(${(open * 520).toFixed(1)}px at ${HOT.x}px ${HOT.y}px)`; el.fl.style.opacity = grow > 0 && away < 1 ? 1 : 0;
    // The shop's picture leaves its tile and becomes the head of the answer
    const m = glide(part(t, 5.8, 6.6)); put(el.big, mix(HOT.x - 24, 194, m), mix(HOT.y - 24, 16, m), mix(1, 1.12, m), t > 5.8 ? 1 - part(t, 12.3, 12.55) : 0);
    // 3. the best card comes out of the row, and the amount counts up
    put(el.s3, 0, 12 * (1 - land(part(t, 6.4, 6.8))), 1, part(t, 6.4, 6.7) * (1 - part(t, 12.3, 12.5)));
    have.forEach((c, i) => {
      const a = ROW(i), e = el.cards[i], lost = i === win ? 0 : part(t, 7, 7.4) * (1 - away);
      if (i === 2) { const k = land(part(t, 1.6, 2)), j = glide(part(t, 2.65, 3.25)), press = Math.sin(Math.PI * part(t, 2.45, 2.65)) * 0.05, gone = t > 12.7 ? 1 - part(t, 12.7, 12.95) : 1;
        put(e, mix(mix(35, a.x, j), 27, rise), mix(mix(150 + 30 * (1 - k), a.y, j), 122, rise), mix(mix(1, a.s, j) - press, 1.08, rise), Math.min(k, gone), -4 * rise);
      } else put(e, a.x, a.y, a.s, 1 - lost * 0.45);
      put(el.notes[i], a.x, 447, 1, i === win ? 0 : lost);
    });
    const show = part(t, 7.35, 7.65) * (1 - part(t, 12.2, 12.4)); put(el.rs, 0, 14 * (1 - land(part(t, 7.35, 7.75))), 1, show); el.sum.textContent = inr(Math.round(gets[win] * land(part(t, 7.4, 8.4))));
    el.bits.forEach((e, i) => { const k = land(part(t, 7.55 + i * 0.07, 8.15 + i * 0.07)); put(e, mix(118, [12, 222, 214][i], k), mix(200, [104, 262, 92][i], k), mix(0.4, 1, k), k * (1 - part(t, 12.2, 12.4)), [-14, 16, 8][i] * k); });
    // The finger: glides to a real target, then presses
    const g1 = glide(part(t, 2, 2.42)), g2 = glide(part(t, 4.75, 5.45)), second = t > 4, dn = second ? Math.sin(Math.PI * part(t, 5.5, 5.8)) : Math.sin(Math.PI * part(t, 2.42, 2.7));
    put(el.tap, second ? mix(230, HOT.x, g2) - 17 : mix(230, 150, g1) - 17, second ? mix(350, HOT.y, g2) - 17 : mix(330, 215, g1) - 17, 1 - dn * 0.25, second ? part(t, 4.75, 5) * (1 - part(t, 5.85, 6.05)) : part(t, 2, 2.2) * (1 - part(t, 2.75, 2.95)));
    const now = t >= START[2] ? 2 : t >= START[1] ? 1 : 0; bars.forEach((e, i) => { e.style.transform = `scaleX(${part(t, START[i], START[i + 1] || END).toFixed(3)})`; });
    if (now !== step) { step = now; steps.forEach((b, i) => (i === now ? b.setAttribute('aria-current', 'step') : b.removeAttribute('aria-current'))); }
  }
  const calm = matchMedia('(prefers-reduced-motion:reduce)'); let t = 0, last = 0, seen = false, on = !calm.matches, busy = false;
  const label = () => { hold.setAttribute('aria-label', on ? 'Pause the example' : 'Play the example'); hold.innerHTML = `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="${on ? 'M9 6v12M15 6v12' : 'M8 5.5v13l10.5-6.500z'}"/></svg>`; };
  function tick(n) { busy = on && seen && !document.hidden; if (!busy) return; t = (t + Math.min(0.1, (n - last) / 1000)) % END; last = n; draw(t); requestAnimationFrame(tick); }
  const play = () => { if (!busy && on && seen && !document.hidden) { busy = true; last = performance.now(); requestAnimationFrame(tick); } };
  hold.onclick = () => { on = !on; label(); play(); };
  // Tapping a step goes straight to it. If it is paused, or the phone asks for less motion, it shows a still picture
  steps.forEach((b, i) => { b.onclick = () => { t = on ? START[i] : STILL[i]; draw(t); play(); }; });
  if ('IntersectionObserver' in window) new IntersectionObserver((l) => { seen = l[0].isIntersecting; play(); }, { threshold: 0.35 }).observe(box); else seen = true;
  document.addEventListener('visibilitychange', play); label(); draw(on ? 0 : STILL[2]);
  box.at = (x) => { on = false; label(); t = x; draw(x); }; // stops at one moment, for checking
})();
