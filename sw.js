// Opens without a connection. Files load fresh when online so rate changes arrive at once.
importScripts('art.js'); // for the list of pictures
const CACHE = 'kc-v35', SHELL = ['./', 'index.html', 'home.css', 'home.js', 'story.js', 'tools.js', 'app.html', 'style.css', 'rates.js', 'engine.js', 'art.js', 'app.js', 'fonts/anek.woff2', 'fonts/anek-rupee.woff2', 'manifest.webmanifest', 'deck.js', 'move.js', 'theme.js', 'till.js', 'media/till.webp', 'media/tap-p.webp', 'media/tap-l.webp', 'media/coin.mp3', 'pro.js', 'legal.js', 'terms.html', 'disclaimer.html', 'refund.html', 'privacy.html', 'contact.html', 'icons/logo.svg', 'icons/icon-192.png', 'icons/icon-512.png', ...KC_ART.FILES.map((n) => `pics/${n}.webp`)];
self.addEventListener('install', (e) => e.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL.map((u) => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting())));
// Only our own old caches: other apps can share this address
self.addEventListener('activate', (e) => e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k.startsWith('kc-') && k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  if (/\.mp4$/.test(new URL(e.request.url).pathname)) return; // films come in pieces, which can't be saved here. Offline shows the still picture
  e.respondWith(caches.open(CACHE).then(async (c) => {
    try { const r = await fetch(e.request, e.request.mode === 'navigate' ? undefined : { cache: 'no-cache' }); if (r.ok) c.put(e.request, r.clone()); return r; }
    catch (err) { const hit = await c.match(e.request, { ignoreSearch: true }); if (hit) return hit; throw err; }
  }));
});
