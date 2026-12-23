// Dark Lord offline worker.
// Keeps a copy of the game on the device so the installed app opens with no internet.
// It always serves the stored copy first (instant, works offline). New versions are fetched
// by the game itself (see the update check in index.html), which replaces the stored copy
// only after the download is complete and carries the version number it claims.
const CACHE = 'dark-lord';
const FILES = ['./', './index.html', './manifest.json', './icons/dark-lord-192.png', './icons/dark-lord-512.png', './icons/dark-lord-maskable-512.png', './icons/dark-lord-apple-180.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  // the update check (version.json, and the new index.html it downloads with cache:'reload') always goes to the network
  if (req.url.includes('version.json') || req.cache === 'reload' || req.cache === 'no-store') return;
  // opening the app (any address inside it) gets the stored game
  if (req.mode === 'navigate') {
    e.respondWith(caches.match('./index.html').then(r => r || fetch(req)));
    return;
  }
  e.respondWith(caches.match(req, { ignoreSearch: true }).then(r => r || fetch(req)));
});
