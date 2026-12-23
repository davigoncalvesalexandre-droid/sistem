const CACHE = 'sistema-v1';
const LOCAIS = ['./', 'index.html', 'manifest.webmanifest', 'icon.png'];
const EXTERNOS = ['https://cdn.tailwindcss.com', 'https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&family=Rajdhani:wght@500;600;700&display=swap'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(async c => {
    await c.addAll(LOCAIS);
    await Promise.all(EXTERNOS.map(async u => c.put(u, await fetch(u, { mode: 'no-cors' }))));
  }).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const url = new URL(e.request.url);
  const local = url.origin === location.origin;
  if (!local && !/tailwindcss\.com|fonts\.(googleapis|gstatic)\.com/.test(url.hostname)) return;
  const rede = () => fetch(e.request).then(r => {
    if (r.ok || r.type === 'opaque') { const copia = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copia)); }
    return r;
  });
  // arquivos do app: rede primeiro (recebe atualizações); externos: cache primeiro
  e.respondWith(local
    ? rede().catch(() => caches.match(e.request, { ignoreSearch: true }))
    : caches.match(e.request).then(r => r || rede()));
});
