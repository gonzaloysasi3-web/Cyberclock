// Offline cache. The version changes on every build so players get the newest game.
const V = 'overclock-17967324159209058';
const FILES = ['./', 'index.html', 'art.js', 'art_ui.js', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(V).then(c => c.addAll(FILES.map(f => new Request(f, {cache: 'reload'}))))); self.skipWaiting(); });
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== V).map(k => caches.delete(k)))));
  self.clients.claim();
});
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  // network first (skip the browser HTTP cache), so a new version shows up right away; the cache is only the offline fallback
  e.respondWith(fetch(e.request, {cache: 'no-cache'}).then(r => {
    if (r.ok && (r.type === 'basic' || /fonts[.](googleapis|gstatic)[.]com/.test(e.request.url))) {
      const copy = r.clone(); caches.open(V).then(c => c.put(e.request, copy));
    }
    return r;
  }).catch(() => caches.match(e.request)));
});
