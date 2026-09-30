/* Offline cache for aathieshwar.netlify.app
   - Pages (index.html) are NETWORK-FIRST: a fresh deploy shows up on the next load,
     and the cached copy is only used when the visitor is offline.
   - Images in /assets are CACHE-FIRST: they never change under the same filename.
   Bump CACHE whenever you replace an image, so old copies are dropped. */
const CACHE = 'realm-v2';
const CORE = [
  './',
  './index.html',
  './assets/gate-scene-470.webp',
  './assets/gate-scene-940.webp'
];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(CORE)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== location.origin) return;            // fonts go straight to the network

  const isPage = req.mode === 'navigate' || url.pathname === '/' || url.pathname.endsWith('.html');

  if (isPage) {
    e.respondWith(
      fetch(req)
        .then(res => {
          if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)); }
          return res;
        })
        .catch(() => caches.match(req).then(hit => hit || caches.match('./index.html')))
    );
    return;
  }

  e.respondWith(
    caches.match(req).then(hit => hit || fetch(req).then(res => {
      if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)); }
      return res;
    }))
  );
});
