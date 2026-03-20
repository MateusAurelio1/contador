/* ════════════════════════════════════════════════
   service-worker.js
   Faz o app funcionar OFFLINE após a 1ª abertura.
   Guarda todos os arquivos no cache do navegador.
   ════════════════════════════════════════════════ */

const CACHE = 'contador-v1';

// Arquivos que serão salvos no cache na instalação
const ARQUIVOS = [
  './index.html',
  './style.css',
  './app.js',
  './manifest.json',
  './icon-192.png',
  './icon-512.png',
];

// Instalação: salva todos os arquivos no cache
self.addEventListener('install', e => {
  e.waitUntil(
    caches.open(CACHE).then(cache => cache.addAll(ARQUIVOS))
  );
  self.skipWaiting();
});

// Ativação: remove caches antigos
self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys().then(keys =>
      Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))
    )
  );
  self.clients.claim();
});

// Intercepta requisições — responde do cache se disponível
self.addEventListener('fetch', e => {
  e.respondWith(
    caches.match(e.request).then(cached => cached || fetch(e.request))
  );
});
