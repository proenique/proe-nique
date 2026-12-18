const CACHE_NAME = 'proe-nique-offline-v1';
const CORE_ASSETS = [
  '/',
  '/services',
  '/quote',
  '/seo',
  '/plugins',
  '/forge',
  '/static/js/views/forge.js',
  '/static/main.css',
  '/static/js/main.js',
  '/static/js/api.js',
  '/static/js/views/home.js',
  '/static/js/views/services.js',
  '/static/js/views/quote.js',
  '/static/js/views/seo.js',
  '/static/js/plugins/proe-calc.js',
  '/static/js/plugins/proe-pay.js',
  '/static/js/plugins/proe-fiscal.js',
  '/static/js/plugins/proe-chronos.js',
  '/static/js/plugins/proe-pulse.js',
  '/static/js/plugins/proe-core.js',
  '/static/pwa/manifest.json',
  '/static/pwa/icon.svg'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(CORE_ASSETS)).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  const url = new URL(event.request.url);

  // Network-first for API JSON (with cache fallback when 3G/4G drops)
  if (url.pathname.startsWith('/api/')) {
    event.respondWith(
      fetch(event.request)
        .then((res) => {
          const clone = res.clone();
          caches.open(CACHE_NAME).then((c) => c.put(event.request, clone));
          return res;
        })
        .catch(() => caches.match(event.request))
    );
    return;
  }

  // Cache-first for app shell, CSS, and compiled TypeScript modules
  event.respondWith(
    caches.match(event.request).then((cached) => cached || fetch(event.request))
  );
});
