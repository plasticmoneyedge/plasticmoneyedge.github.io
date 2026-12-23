// "Three taps, then pay": a short film of a card being tapped. Upright on phones, sideways on wide screens.
// It starts silent and plays only while it is on screen
(() => {
  const box = document.querySelector('#story'); if (!box) return;
  const wide = matchMedia('(min-width:1000px)'), calm = matchMedia('(prefers-reduced-motion:reduce)');
  box.innerHTML = `<video muted loop playsinline preload="none" disablepictureinpicture disableremoteplayback controlslist="nodownload" aria-label="The best card is tapped on a payment machine. The screen says Paid and the bill shows ₹60 back on ₹1,200 at Zepto, then ₹150 back on ₹2,000 at Myntra."></video><div class="ctl"><button id="hold" type="button"></button><button id="loud" type="button"></button></div>`;
  const v = box.querySelector('video'), hold = box.querySelector('#hold'), loud = box.querySelector('#loud');
  let seen = false, on = !calm.matches;
  const svg = (d) => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`, SPEAKER = 'M5 9.5v5h3.500l4.500 4v-13l-4.500 4z';
  const label = () => {
    hold.setAttribute('aria-label', on ? 'Pause the video' : 'Play the video'); hold.innerHTML = svg(on ? 'M9 6v12M15 6v12' : 'M8 5.5v13l10.5-6.500z');
    loud.setAttribute('aria-pressed', !v.muted); loud.innerHTML = svg(SPEAKER + (v.muted ? 'M16.500 9.500l5 5M21.500 9.500l-5 5' : 'M16.500 9a4.500 4.500 0 0 1 0 6M19 6.500a8 8 0 0 1 0 11')) + (v.muted ? 'Sound' : 'Sound on');
  };
  const run = () => {
    if (on && seen && !document.hidden) { const p = v.play(); if (p) p.catch((e) => { if (e.name === 'NotAllowedError') { on = false; label(); } }); } else v.pause();
  };
  const pickFile = () => { const k = wide.matches ? 'l' : 'p'; v.poster = `media/tap-${k}.webp`; v.src = `media/tap-${k}.mp4`; run(); };
  hold.onclick = () => { on = !on; label(); run(); };
  // Turning the sound on starts from the top, so the tap and the bill are both heard
  loud.onclick = () => { v.muted = !v.muted; if (!v.muted) { on = true; v.currentTime = 0; } label(); run(); };
  v.oncontextmenu = (e) => e.preventDefault();
  wide.addEventListener('change', pickFile); document.addEventListener('visibilitychange', run);
  if ('IntersectionObserver' in window) new IntersectionObserver((l) => { seen = l[l.length - 1].isIntersecting; run(); }, { threshold: 0.35 }).observe(box); else seen = true;
  label(); pickFile();
})();
