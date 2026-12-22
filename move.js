// Movement: numbers that count, bars that grow, coins that fly, and a shop that opens into its answer.
// Everything is off when the phone asks for less motion.
const KC_MOVE = (() => {
  const calm = matchMedia('(prefers-reduced-motion:reduce)'), on = () => !calm.matches && !!document.body.animate;
  const inView = (r) => r.width > 0 && r.bottom > 0 && r.top < innerHeight && r.right > 0 && r.left < innerWidth;
  // The final number is already in the page. This counts up to it, and screen readers hear only the end
  function count(el, from, to, show, ms = 650) {
    if (!el || !on() || Math.abs(to - from) < 1) return;
    const live = el.closest('[aria-live]'), end = el.textContent, t0 = performance.now(), me = {}; if (live) { live.setAttribute('aria-busy', 'true'); live.counting = me; }
    const step = (t) => {
      const k = Math.min(1, Math.max(0, (t - t0) / ms)), done = k === 1 || !el.isConnected;
      el.textContent = done ? end : show(Math.round(from + (to - from) * (1 - (1 - k) ** 3)));
      if (!done) requestAnimationFrame(step); else if (live && live.counting === me) live.removeAttribute('aria-busy');
    };
    step(t0);
  }
  // Bars start from the width they had before, or from nothing
  function bars(els, old = []) {
    if (on()) els.forEach((e, i) => e.animate([{ width: old[i] || '0%' }, { width: e.style.width }], { duration: 600, delay: old[i] ? 0 : 120 + i * 60, fill: 'backwards', easing: 'cubic-bezier(.2,.9,.3,1)' }));
  }
  const hop = (el) => { if (el && on()) el.animate([{ transform: 'none' }, { transform: 'scale(1.28,.8)' }, { transform: 'translateY(-9px) scale(.92,1.12)' }, { transform: 'none' }], { duration: 420, easing: 'ease-out' }); };
  // Coins jump from one place and land in another
  function coins(a, target, pic, home = document.body, n = 7) {
    if (!on() || !target) return;
    const b = target.getBoundingClientRect(); if (!inView(a) || !inView(b)) return hop(target);
    const x = a.left + a.width / 2, y = a.top + a.height / 2, X = b.left + b.width / 2 - x, Y = b.top + b.height / 2 - y;
    for (let i = 0; i < n; i++) {
      const box = document.createElement('span'); box.className = 'fly'; box.setAttribute('aria-hidden', 'true'); box.innerHTML = pic; box.style.left = x - 17 + 'px'; box.style.top = y - 17 + 'px'; home.append(box);
      const side = (i - (n - 1) / 2) * 34, up = -60 - (i % 3) * 26;
      box.animate([{ transform: 'scale(.3)', opacity: 0 }, { transform: `translate(${side}px,${up}px) scale(1.1) rotate(${side * 3}deg)`, opacity: 1, offset: .42, easing: 'cubic-bezier(.6,0,.9,.6)' }, { transform: `translate(${X}px,${Y}px) scale(.55)`, opacity: 1 }], { duration: 620 + i * 55, easing: 'cubic-bezier(.2,.8,.4,1)', fill: 'both' })
        .finished.catch(() => {}).then(() => { box.remove(); if (i === 0 || i === n - 1) hop(target); });
    }
  }
  // One picture travels from where it was to where it is now
  function travel(el, a, ms = 420) {
    if (!el || !on() || !a) return;
    const b = el.getBoundingClientRect(); if (!inView(a) || !inView(b)) return;
    el.animate([{ transform: `translate(${a.left - b.left}px,${a.top - b.top}px) scale(${a.width / b.width})`, transformOrigin: '0 0' }, { transform: 'none', transformOrigin: '0 0' }], { duration: ms, easing: 'cubic-bezier(.2,1.1,.35,1)' });
  }
  const hole = (d, a) => { const b = d.getBoundingClientRect(), c = (v, m) => Math.max(0, Math.min(m, v)); return `inset(${c(a.top - b.top, b.height)}px ${c(b.right - a.right, b.width)}px ${c(b.bottom - a.bottom, b.height)}px ${c(a.left - b.left, b.width)}px round 23px)`; };
  const all = 'inset(0px 0px 0px 0px round 26px)';
  // The sheet opens out of the shop that was tapped, and folds back into it
  function open(d, a) {
    if (!on() || !a) return;
    d.style.animation = 'none'; d.animate([{ clipPath: hole(d, a) }, { clipPath: all }], { duration: 380, easing: 'cubic-bezier(.25,.9,.3,1)' });
  }
  function close(d, a, end) {
    if (!on() || !a || !inView(a)) return end();
    d.animate([{ clipPath: all, opacity: 1 }, { clipPath: hole(d, a), opacity: 1, offset: .85 }, { clipPath: hole(d, a), opacity: 0 }], { duration: 260, easing: 'cubic-bezier(.5,0,.6,1)', fill: 'forwards' }).finished.catch(() => {}).then(end);
  }
  const enter = (el) => { if (on()) el.animate([{ opacity: 0, transform: 'translateY(14px)' }, { opacity: 1, transform: 'none' }], { duration: 240, easing: 'ease-out' }); };
  return { on, count, bars, hop, coins, travel, open, close, enter };
})();
