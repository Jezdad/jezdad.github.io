// Damit die App auch ohne Internet startet. Mit Netz wird immer die neueste Version geladen.
// VERSION und FILES traegt der Build ein (siehe vite.config.js).
const VERSION = '666eb86d38';
const FILES = ["./","manifest.webmanifest","icons/icon-192.png","assets/index-DqEmsfoM.js"];
const CACHE = `raumstudio-${VERSION}`;

self.addEventListener('install', (e) => {
  self.skipWaiting();
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES.map((f) => new Request(f, { cache: 'reload' })))));
});

self.addEventListener('activate', (e) => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (k.startsWith('raumstudio-') && k !== CACHE) await caches.delete(k);
  await self.clients.claim();
})()));

self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || !url.href.startsWith(self.registration.scope)) return;
  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const saved = await cache.match(e.request, { ignoreSearch: true });
    // Dateien in assets/ tragen einen Hash im Namen, aendern sich also nie
    if (saved && url.pathname.includes('/assets/')) return saved;
    try {
      const fresh = await fetch(e.request);
      if (fresh.ok) await cache.put(e.request, fresh.clone());
      return fresh;
    } catch (err) {
      if (saved) return saved;
      throw err;
    }
  })());
});
