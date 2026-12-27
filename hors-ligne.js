// Garde l'interface sur le téléphone, pour qu'elle s'ouvre même sans réseau. Le réseau passe en premier : une nouvelle version arrive toute seule.
const CACHE = 'niohi', PAGES = ['./', 'style.css', 'theme.js', 'app.js', 'api.js', 'direct.js', 'icone.svg', 'polices/geist.woff2', 'polices/geist-ext.woff2'];
self.addEventListener('install', (e) => { self.skipWaiting(); e.waitUntil(caches.open(CACHE).then((c) => c.addAll(PAGES))); });
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(fetch(e.request, { cache: 'no-cache' }).then((r) => { if (r.ok) { const copie = r.clone(); e.waitUntil(caches.open(CACHE).then((c) => c.put(e.request, copie))); } return r; }).catch(async () => (await caches.match(e.request, { ignoreSearch: true })) ?? Response.error()));
});
