// Retire the previous portfolio's service worker and its versioned cache.
// The new site serves assets directly and does not register an offline worker.
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    await caches.delete('realm-v2');
    await self.registration.unregister();
    await self.clients.claim();
  })());
});
