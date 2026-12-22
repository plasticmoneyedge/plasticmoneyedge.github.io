// A stack of cards you can swipe. The front card swings out and rolls to the back.
// KC_DECK(box, cards, { front, onFront(card), onTap(card), onStep(n) }) returns { roll(steps), to(id) }
(function (root) {
  const calm = () => matchMedia('(prefers-reduced-motion:reduce)').matches;
  root.KC_DECK = function (box, cards, { front = 0, onFront = () => {}, onTap = () => {}, onStep = () => {} } = {}) {
    const n = cards.length; let at = Math.max(0, front) % n, busy = false;
    box.classList.add('deck', 'stand');
    box.innerHTML = cards.map((c, i) => root.KC_ART.face(c, 0, '').replace('<div class="face', `<div data-i="${i}" class="face`)).join('');
    const els = [...box.children];
    // How far a card is from the front: 0 front, 1 and 2 to the right, -1 and -2 to the left
    const off = (i) => { const d = ((i - at) % n + n) % n; return d > n / 2 ? d - n : d; };
    const pose = (d) => { const a = Math.min(3, Math.abs(d)), s = Math.sign(d); return { transform: `translate(${s * [0, 24, 42, 30][a]}%,${[0, 2, 7, 7][a]}%) rotate(${s * [0, 11, 21, 14][a]}deg) scale(${[1, .94, .87, .8][a]})`, opacity: a > 2 ? 0 : 1, zIndex: 10 - a }; };
    const place = () => els.forEach((e, i) => { Object.assign(e.style, pose(off(i))); e.setAttribute('aria-hidden', off(i) !== 0); });
    function step(dir, ms, from) {
      const old = els[at]; at = (at + dir + n) % n; place();
      if (calm() || !old.animate) return Promise.resolve();
      const end = pose(off(els.indexOf(old)));
      // Swings out to the side in front of the others, then tucks in behind them
      return old.animate([{ transform: from || pose(0).transform, zIndex: 20 }, { transform: `translate(${-dir * 104}%,-7%) rotate(${-dir * 17}deg) scale(.97)`, zIndex: 20, offset: .45 }, { transform: `translate(${-dir * 78}%,1%) rotate(${-dir * 13}deg) scale(.93)`, zIndex: 5, offset: .55 }, { transform: end.transform, zIndex: end.zIndex }], { duration: ms, easing: 'ease-in-out' }).finished.catch(() => {});
    }
    async function roll(k, from) {
      if (busy || n < 2 || !k) return; busy = true;
      const dir = Math.sign(k), ms = Math.abs(k) > 1 ? 260 : 440; box.style.setProperty('--ms', ms + 'ms');
      for (let i = 0; i < Math.abs(k); i++) { onStep(i); const p = step(dir, ms, from); from = null; if (i === Math.abs(k) - 1) onFront(cards[at]); await p; if (!box.isConnected) return; }
      busy = false;
    }
    let x0 = null, dx = 0, t0 = 0;
    box.onpointerdown = (e) => { if (busy || e.button) return; x0 = e.clientX; dx = 0; t0 = e.timeStamp; };
    box.onpointermove = (e) => {
      if (x0 == null) return; dx = e.clientX - x0;
      if (Math.abs(dx) > 6 && n > 1) { if (!box.hasPointerCapture(e.pointerId)) box.setPointerCapture(e.pointerId); els[at].style.transition = 'none'; els[at].style.transform = `translate(${dx}px,0) rotate(${dx / 18}deg)`; }
    };
    const end = (e) => {
      if (x0 == null) return; const el = els[at], from = el.style.transform, fast = Math.abs(dx) / Math.max(1, e.timeStamp - t0) > .4; x0 = null; el.style.transition = '';
      if (e.type === 'pointerup' && Math.abs(dx) <= 6) { const h = e.target.closest('[data-i]'), d = h ? off(+h.dataset.i) : 0; return d ? roll(d) : onTap(cards[at]); }
      if (e.type === 'pointerup' && n > 1 && (Math.abs(dx) > 70 || (fast && Math.abs(dx) > 20))) roll(dx < 0 ? 1 : -1, from); else place();
    };
    box.onpointerup = end; box.onpointercancel = end;
    box.onkeydown = (e) => { if (e.key === 'ArrowRight') roll(1); else if (e.key === 'ArrowLeft') roll(-1); else if (e.key === 'Enter' && e.target === box) onTap(cards[at]); };
    place(); onFront(cards[at]);
    return { roll, to: (id) => { const i = cards.findIndex((c) => c.id === id); if (i >= 0) return roll(off(i)); } };
  };
})(this);
