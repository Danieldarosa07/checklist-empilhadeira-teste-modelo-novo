/* =========================================
   CHECKLIST DE EMPILHADEIRAS
   SERVICE WORKER - CORREÇÃO DE CACHE
   VERSÃO: 29/11/2026
   ========================================= */

const CACHE_PREFIX = 'checklist-empilhadeira-';
const CACHE_NAME = 'checklist-empilhadeira-teste-modelo-novo-v1';

self.addEventListener('install', event => {
  event.waitUntil(self.skipWaiting());
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(
        keys
          .filter(key => key.startsWith(CACHE_PREFIX) && key !== CACHE_NAME)
          .map(key => caches.delete(key))
      ))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', event => {
  const request = event.request;

  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  const isNavigation = request.mode === 'navigate';
  const isStaticFile = [
    'style',
    'script',
    'image',
    'font'
  ].includes(request.destination);

  if (!isNavigation && !isStaticFile) return;

  event.respondWith((async () => {
    try {
      const response = await fetch(request, { cache: 'no-cache' });

      if (response && response.ok && response.type === 'basic') {
        const cache = await caches.open(CACHE_NAME);
        await cache.put(request, response.clone());
      }

      return response;
    } catch (error) {
      const cached = await caches.match(request);
      if (cached) return cached;

      if (isNavigation) {
        const fallback = await caches.match('./index.html');
        if (fallback) return fallback;
      }

      return new Response('Arquivo indisponível offline.', {
        status: 503,
        headers: { 'Content-Type': 'text/plain; charset=utf-8' }
      });
    }
  })());
});
