const CACHE_PREFIX = 'sudoku-test-1.1.0-cache-';
const CACHE_NAME = CACHE_PREFIX + '120-test25-2';
const FILES_TO_CACHE = [
  './', './index.html', './style-test25-2.css', './sudoku.js',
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
      if (name.startsWith(CACHE_PREFIX) && name !== CACHE_NAME) await caches.delete(name);
    }
    await self.clients.claim();
  })());
});
self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET' || !request.url.startsWith(self.registration.scope)) return;
  event.respondWith((async () => {
    const cache = await caches.open(CACHE_NAME);
    const cached = await cache.match(request, {ignoreSearch: true});
    if (cached) return cached;
    return fetch(request);
  })());
});
