// The offline shell worker, written as a template: scripts/fingerprint.mjs
// fills in __VERSION__ and __SHELL__ after the assets are hashed.
import { COMPONENTS_FILE, COMPONENTS_ROUTE, EVIDENCE_ROUTE, GREEN_WEB_ROUTE, TOKENS_ROUTE } from '../config.mjs'

const VISITED_ROUTES = [TOKENS_ROUTE, EVIDENCE_ROUTE, GREEN_WEB_ROUTE]

// The service worker is written as a template: scripts/fingerprint.mjs fills
// in __VERSION__ (a hash of every shipped file, so each deploy changes sw.js
// and the browser installs the new worker) and __SHELL__ (the hashed URLs).
export const swJs = `// Verdant — offline shell.
// Pages: network first, so HTML is always the deployed version when online;
// the cached copy is only a fallback. Assets: hashed filenames, so a cached
// copy can never be stale — cache first is safe.
var CACHE_PREFIX = 'verdant-';
var CACHE = CACHE_PREFIX + '__VERSION__';
var LEGACY_CACHE = /^verdant-v\\d+$/;
var SHELL = __SHELL__;
self.addEventListener('message', function (event) {
  if (event.data && event.data.type === 'SKIP_WAITING') self.skipWaiting();
});
function normalizePage(pathname) {
  if (pathname === '/' || pathname === '/index.html') return '/';
  pathname = pathname.replace(/\\/+$/, '');
  if (pathname === '${COMPONENTS_ROUTE}' || pathname === '${COMPONENTS_FILE}') return '${COMPONENTS_ROUTE}';
  // Kept once visited, but not precached, so installing stays small.
  var visited = pathname.replace(/\\.html$/, '');
  if (${JSON.stringify(VISITED_ROUTES)}.indexOf(visited) !== -1) return visited;
  if (pathname === '/404' || pathname === '/404.html') return '/404.html';
  if (pathname === '/offline' || pathname === '/offline.html') return '/offline.html';
  return null;
}
// A page opened before this worker took over never passed through the fetch
// handler below, so keep a copy now. Pages in the shell are already cached.
function cacheOpenPages() {
  return Promise.all([caches.open(CACHE), self.clients.matchAll({ type: 'window' })]).then(function (found) {
    return Promise.all(found[1].map(function (tab) {
      var page = normalizePage(new URL(tab.url).pathname);
      return page && found[0].match(page).then(function (hit) { return hit || found[0].add(page); });
    }));
  }).catch(function () { /* offline or unavailable: the next visit caches it */ });
}
self.addEventListener('install', function (event) {
  // cache: 'reload' skips the HTTP cache, so the new shell is never
  // assembled from an older deploy's files.
  event.waitUntil(caches.open(CACHE).then(function (cache) {
    return cache.addAll(SHELL.map(function (u) { return new Request(u, { cache: 'reload' }); }));
  }).then(function () { return caches.keys(); }).then(function (keys) {
    // The first cache-first worker (caches verdant-v1/v2) serves stale pages
    // that have no update prompt, so nothing would ever send SKIP_WAITING.
    // Replace it straight away; every newer worker waits for the prompt.
    if (keys.some(function (k) { return LEGACY_CACHE.test(k); })) return self.skipWaiting();
  }));
});
self.addEventListener('activate', function (event) {
  event.waitUntil(caches.keys().then(function (keys) {
    var old = keys.filter(function (k) { return k.indexOf(CACHE_PREFIX) === 0 && k !== CACHE; });
    return Promise.all(old.map(function (k) { return caches.delete(k); }))
      .then(function () { return self.clients.claim(); })
      .then(cacheOpenPages);
  }));
});
self.addEventListener('fetch', function (event) {
  var req = event.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return;
  if (req.mode === 'navigate') {
    var page = normalizePage(new URL(req.url).pathname);
    event.respondWith(fetch(req).then(function (res) {
      if (res.ok && page) { var copy = res.clone(); caches.open(CACHE).then(function (c) { c.put(page, copy); }); }
      return res;
    }).catch(function () {
      return caches.open(CACHE).then(function (cache) {
        if (page) {
          return cache.match(page).then(function (hit) {
            return hit || cache.match('/offline.html');
          });
        }
        return cache.match('/offline.html');
      });
    }));
    return;
  }
  event.respondWith(caches.match(req).then(function (hit) { return hit || fetch(req); }));
});
`

