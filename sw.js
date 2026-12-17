const cacheName = 'salon-1.4.0-1';
const shell = [
  './',
  './app.js',
  './ui.css',
  './logo.svg',
  './gece.jpg',
  './manifest.webmanifest',
  './icon-192.png',
  './icon-512.png'
];
const allowed = new Set(shell.map((p) => new URL(p, self.registration.scope).href));
self.addEventListener('install', (e) =>
  e.waitUntil(
    (async () => {
      const cache = await caches.open(cacheName);
      await cache.addAll(shell.map((p) => new Request(p, { cache: 'reload' })));
    })()
  )
);
self.addEventListener('activate', (e) =>
  e.waitUntil(
    (async () => {
      for (const name of await caches.keys())
        if (name.startsWith('salon-') && name !== cacheName) await caches.delete(name);
      await self.clients.claim();
    })()
  )
);
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET' || !allowed.has(e.request.url)) return;
  e.respondWith(
    caches
      .open(cacheName)
      .then((cache) => cache.match(e.request))
      .then((hit) => hit || fetch(e.request))
  );
});
