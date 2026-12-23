// Offline helper for the Fam Time app. It only keeps a copy of the page itself so the
// app opens without a connection; votes always come live from the Google Sheet.
const CACHE = 'fam-time-v15';
const SHELL = ['./', './index.html', './manifest.webmanifest', './manifest-ios.webmanifest', './icon-192.png', './icon-512.png'];

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL.map((u) => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting()));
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
  // On a slow connection, open the saved copy after 3 seconds instead of a blank screen.
  const saved = () => caches.match(event.request, { ignoreSearch: true }).then((hit) => hit || (event.request.mode === 'navigate' ? caches.match('./') : undefined));
  const live = fetch(event.request.mode === 'navigate' ? new Request(event.request.url, { cache: 'no-cache' }) : event.request).then((res) => {
    if (res.ok) { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(url.origin + url.pathname, copy)); }
    return res;
  });
  const slow = new Promise((done) => setTimeout(done, 3000)).then(saved).then((hit) => hit || live);
  event.respondWith(Promise.race([live, slow]).catch(() => saved().then((hit) => hit || Response.error())));
  event.waitUntil(live.catch(() => {}));
});
