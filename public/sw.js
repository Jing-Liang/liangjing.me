const CACHE_STATIC = 'lj-static-20261229g1';
const CACHE_MEDIA = 'lj-media-20261229g1';
const KEEP_CACHES = new Set([CACHE_STATIC, CACHE_MEDIA]);

self.addEventListener('install', event => {
  self.skipWaiting();
  event.waitUntil(
    caches.open(CACHE_STATIC).then(cache =>
      cache.addAll(['/assets/site.css?v=20261229g1']).catch(() => {})
    )
  );
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => !KEEP_CACHES.has(k)).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  // Never intercept range requests (Safari video streaming uses Range headers!)
  if (req.headers.has('range')) return;

  // 1. Travel images, static assets, fonts, JSON data -> Cache-First (0ms on repeat!)
  if (
    url.pathname.startsWith('/assets/travel/') ||
    url.pathname.startsWith('/assets/travel-clips/') ||
    url.pathname.startsWith('/data/') ||
    /\.(webp|jpg|jpeg|png|woff2|css)$/i.test(url.pathname)
  ) {
    const cacheName = url.pathname.startsWith('/assets/travel') ? CACHE_MEDIA : CACHE_STATIC;
    event.respondWith(
      caches.open(cacheName).then(cache =>
        cache.match(req).then(cached => {
          if (cached) return cached;
          return fetch(req).then(res => {
            if (res && res.status === 200 && res.type === 'basic') {
              cache.put(req, res.clone()).catch(() => {});
            }
            return res;
          });
        })
      )
    );
    return;
  }

  // 2. HTML navigation -> Network-First with cache fallback (always fresh, works offline)
  if (req.mode === 'navigate' || (req.headers.get('accept') || '').includes('text/html')) {
    event.respondWith(
      fetch(req)
        .then(res => {
          if (res && res.status === 200) {
            const copy = res.clone();
            caches.open(CACHE_STATIC).then(c => c.put(req, copy)).catch(() => {});
          }
          return res;
        })
        .catch(() => caches.match(req))
    );
  }
});
