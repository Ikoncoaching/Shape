// sw.js — makes Shape work offline once it has been opened.
// Files are served from the cache straight away and refreshed in the
// background, so an update shows up the second time the app is opened.
// Bump VERSION when files are added or removed.
const VERSION = 'shape-v7';
const FILES = [
  './', 'index.html', 'manifest.webmanifest',
  'css/app.css', 'css/figure.css',
  'icons/icon-192.png', 'icons/icon-512.png', 'icons/apple-touch-icon.png',
  'js/app.js', 'js/coach.js', 'js/device.js', 'js/figure.js', 'js/icons.js', 'js/session.js', 'js/store.js', 'js/ui.js',
  'js/data/back.js', 'js/data/cardio.js', 'js/data/core.js', 'js/data/exercises.js', 'js/data/kit.js', 'js/data/legs.js', 'js/data/programs.js', 'js/data/push.js',
  'js/views/common.js', 'js/views/done.js', 'js/views/home.js', 'js/views/library.js', 'js/views/player.js', 'js/views/progress.js', 'js/views/report.js', 'js/views/settings.js', 'js/views/workout.js',
];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(VERSION).then((c) => c.addAll(FILES)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== VERSION).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return;
  e.respondWith(
    caches.open(VERSION).then(async (cache) => {
      const hit = await cache.match(req, { ignoreSearch: true });
      const fresh = fetch(req).then((res) => {
        if (res.ok) cache.put(req, res.clone());
        return res;
      }).catch(() => hit);
      return hit || fresh;
    }),
  );
});
