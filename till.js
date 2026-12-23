// The tap and pay film in the answer sheet: the user's own card taps, the bill comes out with the reward, coins jump.
// KC_TILL.html(card, amount, value, diff, others) draws the finished picture. KC_TILL.play(box, again) runs the film.
(function (root) {
  const { esc, inr, face, pic } = root.KC_ART, fit = (t, w, top) => Math.min(top, w / (t.length * .5)).toFixed(1) + 'px';
  const WAVE = '<svg viewBox="0 0 24 24"><use href="#tap"/><path d="M5 8.500a7 7 0 0 1 0 7M9 6a11 11 0 0 1 0 12M13 3.500a15 15 0 0 1 0 17" fill="none" stroke-width="2.600" stroke-linecap="round"/></svg>'.replace('<use href="#tap"/>', '');
  const FAN = [[-6, 2, -9], [62, -8, -3], [130, -4, 5], [226, 8, 13]];
  const html = (c, amt, val, diff, others) => `<div class="till" aria-hidden="true"><div class="scn">
    <img class="mach" src="media/till.webp" alt="" width="330" height="460"><div class="ttl kk">Konsa card to tap?</div><div class="ttl nm">${esc(c.bank)} ${esc(c.name)}</div>
    <div class="slot"><div class="rec"><small>${esc(c.bank)}</small><b>${esc(c.name)}</b><hr><strong style="--z:${fit(inr(val), 176, 66)}">${inr(val)}</strong>back on ${inr(amt)}${diff >= 1 ? `<em>${inr(diff)} more than next</em>` : ''}</div></div>
    <div class="scr"><div class="due">Amount to pay<b style="--z:${fit(inr(amt), 186, 58)}">${inr(amt)}</b></div><div class="pad"><i>${WAVE}</i>Tap your card</div><div class="ok"><svg viewBox="0 0 100 100"><path d="M30 52l14 14 27-31"/></svg><b>Paid</b><span>${inr(amt)}</span></div><div class="gl"></div></div>
    <i class="rip"></i><i class="rip"></i>${'<span class="cn">x</span>'.repeat(9).replace(/x/g, pic('coin'))}
    ${others.slice(0, 4).map((o, i) => `<div class="oth stand" style="left:${FAN[i][0]}px;translate:0 ${FAN[i][1]}px;rotate:${FAN[i][2]}deg">${face(o)}</div>`).join('')}
    <div class="win stand">${face(c).replace('</div>', '<svg class="chip" viewBox="0 0 44 34"><use href="#chip"/></svg></div>')}</div></div></div>`;
  const OUT = 'cubic-bezier(.2,.9,.3,1)', IO = 'cubic-bezier(.6,0,.3,1)';
  // Times are in milliseconds from the start. A new amount for the same card skips the walk-in and taps again
  function play(box, again) {
    if (!box || !KC_MOVE.on()) return 0;
    const $ = (s) => box.querySelector(s), $$ = (s) => [...box.querySelectorAll(s)], t = again ? 60 : 620, go = (e, k, at, ms, easing = OUT, fill = 'backwards') => e && e.animate(k, { duration: ms, delay: at, easing, fill });
    if (!again) {
      go($('.kk'), [{ opacity: 1 }, { opacity: 1, offset: .8 }, { opacity: 0 }], 0, t - 120, 'linear'); go($('.nm'), [{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }], t - 130, 260);
      $$('.oth').forEach((e, i) => go(e, [{ transform: 'translateY(80px)' }, { transform: 'none' }], i * 45, 380));
      go($('.win'), [{ transform: 'translate(-70px,150px) rotate(-22deg)' }, { transform: 'translate(-46px,-34px) rotate(-10deg)', offset: .6, easing: IO }, { transform: 'none' }], 80, t - 40);
    } else go($('.win'), [{ transform: 'translate(8px,-12px) rotate(3deg)' }, { transform: 'none' }], 0, 180, IO);
    go($('.win'), [{ transform: 'none' }, { transform: 'scale(.955) translate(-3px,3px)' }, { transform: 'none' }], t + 90, 260, 'ease-in-out', 'none');
    $$('.rip').forEach((e, i) => go(e, [{ opacity: .85, transform: 'scale(.35)' }, { opacity: 0, transform: 'scale(1.7)' }], t + 130 + i * 130, 720, OUT, 'none'));
    go($('.ok'), [{ clipPath: 'circle(0% at 60% 55%)' }, { clipPath: 'circle(150% at 60% 55%)' }], t + 170, 520, IO);
    go($('.ok svg'), [{ transform: 'scale(.4)', opacity: 0 }, { transform: 'scale(1.12)', opacity: 1, offset: .7 }, { transform: 'none', opacity: 1 }], t + 360, 340); go($('.ok path'), [{ strokeDashoffset: 80 }, { strokeDashoffset: 0 }], t + 520, 260);
    go($('.rec'), [{ transform: 'translateY(100%)' }, { transform: 'translateY(46%)', offset: .45 }, { transform: 'none' }], t + 560, 780, 'cubic-bezier(.3,.3,.4,1)');
    $$('.cn').forEach((e, i) => { const s = i % 2 ? 1 : -1, x = 165 + s * 34 - 13, dx = s * (34 + (i * 23) % 62), up = -26 - (i * 37) % 60; e.style.left = x + 'px'; e.style.top = '128px';
      go(e, [{ transform: 'scale(.4)', opacity: 0, easing: 'ease-out' }, { transform: `translate(${dx * .6}px,${up}px) rotate(${s * 90}deg)`, opacity: 1, offset: .38, easing: 'ease-in' }, { transform: `translate(${dx * 1.15}px,120px) scale(.8) rotate(${s * 260}deg)`, opacity: 0 }], t + 1120 + i * 34, 900, 'linear'); });
    return t + 1120;
  }
  root.KC_TILL = { html, play };
})(window);
