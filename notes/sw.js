// Works without a connection. Change VERSION whenever any file here changes, or devices keep the old one.
const VERSION = '2', CACHE = 'likho-v' + VERSION;
const FILES = ['./', 'style.css', 'app.js', 'editor.js', 'ink.js', 'pdf.js', 'store.js', 'ui.js', 'manifest.webmanifest', 'icons/icon.svg', 'icons/icon-192.png', 'icons/icon-512.png', 'lib/pdf.min.mjs', 'lib/pdf.worker.min.mjs', 'lib/pdf-lib.mjs'];
self.addEventListener('install', (e) => e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES.map((u) => new Request(u, { cache: 'reload' }))))));
// Only our own old caches: other apps share this address
self.addEventListener('activate', (e) => e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k.startsWith('likho-v') && k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', (e) => {
  const u = new URL(e.request.url);
  if (u.origin !== location.origin) return;
  if (e.request.method === 'POST' && u.pathname.endsWith('/share')) { // the phone's Share menu
    e.respondWith((async () => {
      const f = (await e.request.formData()).get('pdf');
      if (f) await (await caches.open('likho-inbox')).put('file', new Response(f, { headers: { 'x-name': encodeURIComponent(f.name) } }));
      return Response.redirect('./?shared=1', 303);
    })());
    return;
  }
  if (e.request.method !== 'GET') return;
  e.respondWith(caches.open(CACHE).then(async (c) => {
    const hit = await c.match(e.request.mode === 'navigate' ? './' : e.request, { ignoreSearch: true }); if (hit) return hit;
    const r = await fetch(e.request); if (r.ok && r.status === 200) c.put(e.request, r.clone()); return r;
  }));
});
