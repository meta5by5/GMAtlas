// sw.js — minimal offline shell cache for the installable PWA.
//
// Network-first for the app shell (index.html, the bundle, styles): a GM who
// is online should always get the build that's actually on disk/deployed —
// never a stale cache from a previous visit. The cache is only a fallback
// for when the network is unavailable (true offline play). This was changed
// from cache-first because cache-first + a never-bumped cache name meant a
// rebuilt bundle could silently keep serving the old one indefinitely (see
// PROGRESS.md "Bug B" — reported as "content doesn't persist" under a local
// dev server, actually stale-SW-cache masking real changes).
const CACHE = 'gmatlas-shell-v1';
const SHELL = [
  './',
  './index.html',
  './manifest.webmanifest',
  './styles/tokens.css',
  './styles/components.css',
  './styles/cockpit.css',
  './styles/genre-scifi.css',
  './styles/genre-fantasy.css',
  './styles/portal.css',
  './styles/site.css',
  './assets/fonts/inter-latin.woff2',
  './assets/fonts/inter-latin-ext.woff2',
  './assets/fonts/jetbrains-mono-latin.woff2',
  './assets/fonts/cinzel-latin.woff2',
  './assets/fonts/cinzel-latin-ext.woff2',
  './assets/fonts/alegreya-latin.woff2',
  './assets/fonts/alegreya-latin-ext.woff2',
  './assets/fonts/alegreya-italic-latin.woff2',
  './assets/fonts/alegreya-sans-latin.woff2',
  './assets/fonts/alegreya-sans-latin-ext.woff2',
  './assets/fonts/alegreya-sans-italic-latin.woff2',
  './assets/fonts/alegreya-sans-700-latin.woff2',
  './assets/fonts/alegreya-sans-700-latin-ext.woff2',
  './dist/app.bundle.js',
  './assets/icon-192.png',
  './assets/icon-512.png',
];
// A prior GitHub-Release-hosting design (since reversed — Reference
// Library docs map to assets/docs/ again, or the app's own IndexedDB doc
// blob store, never a remote URL) fetched-and-cached PDFs into a second
// cache here, 'gmatlas-refdocs-v1'. That mechanism is gone; activate's
// cleanup below now correctly sweeps any leftover copy of that cache from
// an older install instead of preserving it forever.
const KEEP_CACHES = [CACHE];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys().then((keys) => Promise.all(keys.filter((k) => !KEEP_CACHES.includes(k)).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;
  // Account API responses (when served beside the GMAtlas service) are
  // per-user and must never be cached or served offline from a cache.
  const url = new URL(e.request.url);
  if (url.origin === self.location.origin && url.pathname.startsWith('/api/')) return;
  // The admin page (admin.html + its own bundle) is never cached or offline.
  if (url.origin === self.location.origin && /\/admin(\.html|\.bundle\.js)?$/.test(url.pathname)) return;
  // Google (sign-in, the Drive picker, Drive API files fetched with this
  // user's token) is never cached: per-user, and Google's scripts must stay
  // current (design/adr/google-drive.md).
  if (/(^|\.)(google|googleapis|gstatic|googleusercontent)\.com$/.test(url.hostname)) return;
  e.respondWith(
    fetch(e.request).then((res) => {
      const copy = res.clone();
      caches.open(CACHE).then((c) => c.put(e.request, copy)).catch(() => {});
      return res;
    }).catch(() => caches.match(e.request).then((hit) => hit || caches.match('./index.html')))
  );
});
