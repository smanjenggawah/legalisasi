const CACHE_NAME = 'legalisasi-smanjah-v2';
const STATIC_ASSETS = [
  './icon.png',
  './app-icon.png',
  './manifest.json',
  './manifest-admin.json'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) =>
      Promise.allSettled(
        STATIC_ASSETS.map((url) =>
          cache.add(new Request(url, { cache: 'reload' })).catch(() => null)
        )
      )
    )
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) =>
        Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
      )
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  const url = new URL(event.request.url);
  // Abaikan semua request lintas domain (termasuk API Google Apps Script)
  if (url.origin !== self.location.origin) return;

  if (
    url.pathname.endsWith('/icon.png') ||
    url.pathname.endsWith('/app-icon.png') ||
    url.pathname.endsWith('/manifest.json') ||
    url.pathname.endsWith('/manifest-admin.json')
  ) {
    event.respondWith(
      caches.match(event.request).then((cached) => cached || fetch(event.request))
    );
  }
});
