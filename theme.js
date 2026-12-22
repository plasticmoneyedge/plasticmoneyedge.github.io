// Light or dark. Runs before the page is drawn, so the wrong colours never flash. Until someone taps the button, it follows the phone
(() => {
  const root = document.documentElement, sys = matchMedia('(prefers-color-scheme:dark)'), KEY = 'kc.theme';
  const saved = () => { try { const t = localStorage.getItem(KEY); return t === 'dark' || t === 'light' ? t : ''; } catch (e) { return ''; } };
  const SUN = '<circle cx="12" cy="12" r="4.3"/><path d="M12 2.5v2.2M12 19.3v2.2M2.5 12h2.2M19.3 12h2.2M5.3 5.3l1.5 1.5M17.2 17.2l1.5 1.5M18.7 5.3l-1.5 1.5M6.8 17.2l-1.5 1.5"/>', MOON = '<path d="M20 14.2A8.3 8.3 0 0 1 9.8 4a8.3 8.3 0 1 0 10.2 10.2z"/>';
  let now = '', btn;
  const set = (t) => {
    now = t; root.dataset.theme = t;
    document.querySelectorAll('meta[name=theme-color]').forEach((m) => { m.content = t === 'dark' ? '#171026' : '#fff8ec'; });
    if (btn) { btn.setAttribute('aria-label', t === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'); btn.innerHTML = `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">${t === 'dark' ? SUN : MOON}</svg>`; }
  };
  const auto = () => set(saved() || (sys.matches ? 'dark' : 'light'));
  auto(); sys.addEventListener('change', auto); addEventListener('storage', (e) => { if (e.key === KEY || e.key === null) auto(); }); addEventListener('pageshow', auto);
  document.addEventListener('DOMContentLoaded', () => {
    const bar = document.querySelector('header .wrap'); if (!bar) return;
    btn = document.createElement('button'); btn.id = 'theme'; btn.type = 'button'; bar.append(btn); set(now);
    btn.onclick = () => {
      const t = now === 'dark' ? 'light' : 'dark'; try { localStorage.setItem(KEY, t); } catch (e) {}
      if (!document.startViewTransition || matchMedia('(prefers-reduced-motion:reduce)').matches) return set(t);
      // The new colours open as a circle from the button
      const b = btn.getBoundingClientRect(), x = b.left + b.width / 2, y = b.top + b.height / 2, r = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
      root.classList.add('turning'); const v = document.startViewTransition(() => set(t)), done = () => root.classList.remove('turning');
      v.ready.then(() => root.animate({ clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${r}px at ${x}px ${y}px)`] }, { duration: 480, easing: 'cubic-bezier(.4,0,.2,1)', pseudoElement: '::view-transition-new(root)' })).catch(() => {});
      v.finished.then(done, done);
    };
  });
})();
