/* Atelion — service worker : rend l'application installable et utilisable hors ligne.
   Stratégie : réseau d'abord (pour toujours avoir la dernière version), cache en secours. */
const CACHE = 'atelion-v14';
const ASSETS = [
  './atelion.html',
  './index.html',
  './manifest.json',
  './icon-192.png',
  './icon-512.png',
  './icon-maskable-512.png',
  './vendor/firebase/11.0.2/firebase-app.js',
  './vendor/firebase/11.0.2/firebase-auth.js',
  './vendor/firebase/11.0.2/firebase-firestore.js'
];

self.addEventListener('install', e => {
  e.waitUntil(
    caches.open(CACHE)
      .then(c => c.addAll(ASSETS).catch(() => {}))
      .then(() => self.skipWaiting())
  );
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
  if (url.origin !== self.location.origin) return;   /* Firebase, CDN : on laisse passer */
  e.respondWith(
    fetch(req)
      .then(res => {
        if (res && res.ok) {
          const copy = res.clone();
          caches.open(CACHE).then(c => c.put(req, copy)).catch(() => {});
        }
        return res;
      })
      .catch(() => caches.match(req).then(hit => hit || caches.match('./atelion.html')))
  );
});
