
const CACHE_NAME = 'atom-shell-v1';
const ASSETS_TO_CACHE = [
  '/',
  '/index.html',
  '/manifest.json'
];

self.addEventListener('install', (event) => {
  // Skip waiting to ensure the new service worker takes over immediately
  self.skipWaiting();
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS_TO_CACHE))
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((cacheNames) => Promise.all(
      cacheNames.map((key) => {
        if (key !== CACHE_NAME) return caches.delete(key);
      })
    )).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  // Only handle GET requests
  if (event.request.method !== 'GET') return;
  
  const url = new URL(event.request.url);

  // Strategy: Stale-While-Revalidate for most resources
  event.respondWith(
    caches.open(CACHE_NAME).then(async (cache) => {
      const cachedResponse = await cache.match(event.request);
      
      const fetchPromise = fetch(event.request).then((networkResponse) => {
        // Cache valid responses for JS, CSS, Images, and CDN assets
        if (networkResponse && networkResponse.status === 200) {
            const isStatic = /\.(js|css|png|jpg|jpeg|svg|woff2|json)$/.test(url.pathname);
            const isCDN = url.hostname.includes('cdn') || url.hostname.includes('esm.sh');
            
            if (isStatic || isCDN || url.pathname === '/') {
                cache.put(event.request, networkResponse.clone());
            }
        }
        return networkResponse;
      }).catch(() => {
          // If offline and no cache, we might want a fallback, but for now just return what we have
      });

      return cachedResponse || fetchPromise;
    })
  );
});
