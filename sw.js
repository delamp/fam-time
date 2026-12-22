// Offline helper for the Fam Time app. It only keeps a copy of the page itself so the
// app opens without a connection; votes always come live from the Google Sheet.
const CACHE = 'fam-time-v3';
const SHELL = ['./', './index.html', './manifest.webmanifest', './manifest-ios.webmanifest', './icon-192.png', './icon-512.png'];

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith('fam-time-') && k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const url = new URL(event.request.url);
  // Never touch the votes or anything else off this site.
  if (event.request.method !== 'GET' || url.origin !== self.location.origin) return;
  // Network first so updates show up right away; fall back to the saved copy offline.
  event.respondWith(
    fetch(event.request)
      .then((res) => {
        const copy = res.clone();
        caches.open(CACHE).then((c) => c.put(event.request, copy));
        return res;
      })
      .catch(() => caches.match(event.request).then((hit) => hit || caches.match('./')))
  );
});
