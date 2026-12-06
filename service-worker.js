const APP_VERSION = 'v1.2.6';
const CACHE_VERSION = APP_VERSION;
const CACHE_NAME = `mazanoke-cache-${CACHE_VERSION}`;
const SHARED_ASSETS = ['/design-system.css', '/theme-init.js', '/shared-shell.js'];
const SHELL_URLS = [
  '/design-system.css?v=20261208',
  '/theme-init.js?v=20261204',
  '/shared-shell.js?v=20261217',
];
const CORE_URLS = [
  './',
  './index.html',
  './manifest.json',
  './assets/css/fonts.css',
  './assets/css/variables.css',
  './assets/css/style.css',
  './assets/vendor/browser-image-compression.js',
  './assets/vendor/ico.js',
  './assets/vendor/png2ico.js',
  './assets/vendor/utif.js',
  './assets/vendor/jszip.js',
  './assets/js/global.js?v=1.2.6',
  './assets/js/utilities.js?v=1.2.6',
  './assets/js/helpers.js?v=1.2.2',
  './assets/js/ui.js?v=1.2.6',
  './assets/js/compression.js?v=1.2.6',
  './assets/js/download.js?v=1.2.6',
  './assets/js/presets.js?v=1.2.2',
  './assets/js/compare.js?v=1.2.2',
  './assets/js/events.js?v=1.2.2',
  './assets/js/pwa.js?v=1.2.3',
  './assets/images/android-chrome-192x192.png',
  './assets/images/android-chrome-512x512.png',
  './assets/images/apple-touch-icon.png',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then(async (cache) => {
        await cache.addAll(CORE_URLS);
        await Promise.allSettled(SHELL_URLS.map((url) => cache.add(url)));
      })
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;

  const requestUrl = new URL(event.request.url);
  if (requestUrl.origin !== self.location.origin) return;

  const scopePath = new URL(self.registration.scope).pathname;
  const isSharedAsset = SHARED_ASSETS.includes(requestUrl.pathname);
  if (!requestUrl.pathname.startsWith(scopePath) && !isSharedAsset) return;

  const isHtmlOrAppScript =
    isSharedAsset ||
    requestUrl.pathname === scopePath ||
    requestUrl.pathname.endsWith('/index.html') ||
    requestUrl.pathname.includes('/assets/js/');

  if (isHtmlOrAppScript) {
    event.respondWith(
      fetch(event.request)
        .then((response) => {
          if (response && response.ok && response.status === 200) {
            const copy = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy));
          }
          return response;
        })
        .catch(async () => (await caches.match(event.request)) || new Response('', { status: 503 }))
    );
  } else {
    event.respondWith(
      caches.match(event.request).then((cachedResponse) => {
        const fetchPromise = fetch(event.request)
          .then((networkResponse) => {
            if (networkResponse && networkResponse.ok && networkResponse.status === 200) {
              const responseToCache = networkResponse.clone();
              caches.open(CACHE_NAME).then((cache) => cache.put(event.request, responseToCache));
            }
            return networkResponse;
          })
          .catch(() => cachedResponse || new Response('', { status: 503 }));
        return cachedResponse || fetchPromise;
      })
    );
  }
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((cacheNames) =>
        Promise.all(
          cacheNames.map((cacheName) => {
            if (cacheName.startsWith('mazanoke-cache-') && cacheName !== CACHE_NAME) {
              return caches.delete(cacheName);
            }
          })
        )
      )
      .then(() => self.clients.claim())
  );
});

self.addEventListener('message', (event) => {
  if (event.data === 'SKIP_WAITING') {
    self.skipWaiting();
  }
});
