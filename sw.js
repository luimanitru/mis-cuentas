// CuentaHogar: permite abrir la app sin internet.
// Al cambiar cualquier archivo de la app, suba este número para que el celular tome la versión nueva.
const VERSION = 'cuentahogar-v12';
const SHELL = ['./', 'index.html', 'calc.js', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png', 'icon-maskable-512.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(SHELL.map(u => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
// Espera la red hasta unos segundos; si no hay, usa lo guardado.
function fromNetwork(req, ms) {
  return new Promise(resolve => {
    const t = setTimeout(() => resolve(null), ms);
    fetch(req, { cache: 'no-cache' }).then(res => { clearTimeout(t); resolve(res && res.ok ? res : null); }).catch(() => { clearTimeout(t); resolve(null); });
  });
}
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  const font = url.hostname === 'fonts.googleapis.com' || url.hostname === 'fonts.gstatic.com';
  if (url.origin !== location.origin && !font) return;
  if (font) { // las letras casi nunca cambian: primero lo guardado
    e.respondWith(caches.open(VERSION).then(async cache => {
      const hit = await cache.match(req);
      if (hit) return hit;
      const res = await fetch(req).catch(() => null);
      if (res && (res.ok || res.type === 'opaque')) cache.put(req, res.clone());
      return res || Response.error();
    }));
    return;
  }
  // La app: primero la versión nueva de internet (así cada cambio llega al abrirla); sin internet, lo guardado.
  e.respondWith(caches.open(VERSION).then(async cache => {
    const res = await fromNetwork(req, 4000);
    if (res) { cache.put(req.mode === 'navigate' ? 'index.html' : req, res.clone()); return res; }
    const hit = await cache.match(req.mode === 'navigate' ? 'index.html' : req, { ignoreSearch: true });
    return hit || (req.mode === 'navigate' && (await cache.match('index.html'))) || Response.error();
  }));
});
