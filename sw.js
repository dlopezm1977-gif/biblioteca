const CACHE = 'bib-v30';
const IMG_CACHE = 'bib-img'; // pósters de TMDB (se conserva entre versiones)
const ASSETS = [
  './',
  './index.html',
  './manifest.json',
  './logo.png',
  'https://fonts.googleapis.com/css2?family=Bebas+Neue&family=DM+Sans:wght@400;500;600&family=DM+Mono:wght@400;500&display=swap',
  'https://cdn.jsdelivr.net/npm/chart.js@4.4.0/dist/chart.umd.min.js',
  'https://www.gstatic.com/firebasejs/10.12.0/firebase-app-compat.js',
  'https://www.gstatic.com/firebasejs/10.12.0/firebase-auth-compat.js',
];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ASSETS)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== CACHE && k !== IMG_CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

// Pósters: primero caché; si no está, se descarga y se guarda para verlo también sin conexión
async function posterFromCache(req) {
  const c = await caches.open(IMG_CACHE);
  const hit = await c.match(req.url);
  if (hit) return hit;
  try {
    const r = await fetch(req.url, { mode: 'cors' });
    if (r.ok) c.put(req.url, r.clone());
    return r;
  } catch { return fetch(req); }
}

self.addEventListener('fetch', e => {
  if (e.request.url.startsWith('https://image.tmdb.org/')) { e.respondWith(posterFromCache(e.request)); return; }
  if (e.request.url.includes('firebasedatabase.app') || e.request.url.includes('api.themoviedb.org')) return;
  e.respondWith(
    caches.match(e.request).then(cached => cached || fetch(e.request).catch(() => caches.match('./index.html')))
  );
});
