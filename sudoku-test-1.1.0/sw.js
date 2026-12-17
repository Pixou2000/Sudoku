const CACHE_NAME = 'sudoku-test-cache-v1.3.0-test351';
const FILES_TO_CACHE = [
  './', './index.html', './style-v130-test21.css', './navigation130.js', './sudoku.js',
  './sudoku_generator.js', './sudoku_history.js',
  './sudoku_history_import.js', './sudoku_history_ui.js',
  './sudoku_solver.js', './manifest.json', './Icone_192.png',
  './Icone_512.png', './sudoku-ocr-test-1.6.html',
  './sudoku_ocr_integration.js', './sudoku-codec-v1.js',
  './Sudoku-facile.json', './Sudoku-moyen.json',
  './Sudoku-difficile.json', './Sudoku-expert.json'
];
self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE_NAME);
    await cache.addAll(FILES_TO_CACHE.map(url => new Request(new URL(url, self.registration.scope), {cache: 'reload'})));
    await self.skipWaiting();
  })());
});
self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    for (const name of await caches.keys()) {
      if (name.startsWith('sudoku-test-cache-') && name !== CACHE_NAME) await caches.delete(name);
    }
    await self.clients.claim();
  })());
});
self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET' || !request.url.startsWith(self.registration.scope)) return;
  if (new URL(request.url).pathname.startsWith(new URL('sudoku-test-1.1.0/', self.registration.scope).pathname)) return;
  event.respondWith((async () => {
    const cache = await caches.open(CACHE_NAME);
    const cached = await cache.match(request, {ignoreSearch: true});
    if (cached) return cached;
    if (request.mode === 'navigate' && new URL(request.url).pathname === new URL(self.registration.scope).pathname) {
      const home = await cache.match('./index.html');
      if (home) return home;
    }
    return fetch(request);
  })());
});
