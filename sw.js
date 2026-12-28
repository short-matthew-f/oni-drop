// build.mjs supplies RELEASE and FILES. Each game under github.io owns its cache.
const BASE = self.registration.scope;
const PREFIX = 'oni-drop:' + BASE + ':';
const CACHE = PREFIX + RELEASE;
const urls = new Map(Object.keys(FILES).map(file => [new URL(file, BASE).href, file]));
self.addEventListener('install', event => event.waitUntil((async () => {
  const cache = await caches.open(CACHE);
  // Keep the previous worker until every revision matches, even while the CDN
  // is rolling out a new set of assets. Never mix old code and new data.
  await Promise.all([...urls].map(async ([url, path]) => {
    const response = await fetch(url + '?release=' + RELEASE, { cache: 'no-store' });
    if (!response.ok) throw Error('Missing ' + path);
    const digest = await crypto.subtle.digest('SHA-256', await response.clone().arrayBuffer());
    const hex = [...new Uint8Array(digest)].map(n => n.toString(16).padStart(2, '0')).join('');
    if (hex !== FILES[path]) throw Error('Stale asset ' + path);
    await cache.put(url, response);
  }));
  await self.skipWaiting();
})()));
self.addEventListener('activate', event => event.waitUntil((async () => {
  await self.clients.claim();
  for (const key of await caches.keys()) if (key.startsWith(PREFIX) && key !== CACHE) await caches.delete(key);
})()));
self.addEventListener('message', event => {
  if (event.data === 'oni-version') event.source?.postMessage({oniRelease: RELEASE});
});
self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  url.search = url.hash = '';
  const key = url.href === BASE ? new URL('index.html', BASE).href : url.href;
  if (!urls.has(key)) return;
  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    return await cache.match(key) || fetch(req);
  })());
});
