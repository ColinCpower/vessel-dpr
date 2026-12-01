// Keeps the Vessel DPR tablet app working offline: the app's files are cached when it is first opened, and served from
// the cache when there is no signal. Online, a newer copy is fetched in the background for next time.
// Change VERSION when the app's files change, so tablets pick up the new ones.
const VERSION = 'vdpr-3';
const FILES = ['./', './index.html', './manifest.webmanifest', './icon-192.png', './icon-512.png'];

self.addEventListener('install', e => {
  // each file on its own, so one that can't be fetched (e.g. "./" on a host without folder pages) doesn't stop the rest
  e.waitUntil(caches.open(VERSION).then(c => Promise.all(FILES.map(f => c.add(f).catch(() => null)))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  e.respondWith(caches.open(VERSION).then(async c => {
    const hit = await c.match(req, { ignoreSearch: true });
    const fresh = fetch(req).then(r => { if (r && r.ok) c.put(req, r.clone()); return r; }).catch(() => null);
    return hit || (await fresh) || (req.mode === 'navigate' ? c.match('./index.html') : Response.error());
  }));
});
