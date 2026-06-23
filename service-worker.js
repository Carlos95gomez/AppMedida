// service-worker.js – Medida PWA · BoyCode
const CACHE_NOMBRE = 'medida-v2';

const ARCHIVOS_A_CACHEAR = [
  './index.html',
  './manifest.json',
  './favicon.ico',
  './apple-touch-icon.png',
  './boycode-logo.png',
  './icon-72.png',
  './icon-96.png',
  './icon-128.png',
  './icon-144.png',
  './icon-152.png',
  './icon-192.png',
  './icon-256.png',
  './icon-384.png',
  './icon-512.png',
  'https://cdn.tailwindcss.com',
  'https://fonts.googleapis.com/css2?family=Bebas+Neue&family=Barlow:wght@400;500;600;700&family=Barlow+Condensed:wght@500;700&display=swap'
];

self.addEventListener('install', (evento) => {
  evento.waitUntil(
    caches.open(CACHE_NOMBRE).then((cache) => {
      return Promise.allSettled(
        ARCHIVOS_A_CACHEAR.map(url => cache.add(url).catch(err => {
          console.warn('[SW] No se pudo cachear:', url, err);
        }))
      );
    }).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (evento) => {
  evento.waitUntil(
    caches.keys().then((cacheNombres) => {
      return Promise.all(
        cacheNombres
          .filter(nombre => nombre !== CACHE_NOMBRE)
          .map(nombre => caches.delete(nombre))
      );
    }).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (evento) => {
  const url = new URL(evento.request.url);
  const esExterno = !url.hostname.includes('127.0.0.1') 
                 && !url.hostname.includes('localhost') 
                 && url.protocol !== 'chrome-extension:';

  if (esExterno) {
    evento.respondWith(
      fetch(evento.request)
        .then(respuesta => {
          const copia = respuesta.clone();
          caches.open(CACHE_NOMBRE).then(cache => cache.put(evento.request, copia));
          return respuesta;
        })
        .catch(() => caches.match(evento.request))
    );
  } else {
    evento.respondWith(
      caches.match(evento.request).then(respuestaCache => {
        if (respuestaCache) return respuestaCache;
        return fetch(evento.request).then(respuesta => {
          const copia = respuesta.clone();
          caches.open(CACHE_NOMBRE).then(cache => cache.put(evento.request, copia));
          return respuesta;
        });
      })
    );
  }
});