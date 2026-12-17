/* ==========================================================================
 * Satvik Service Worker (Path B — v1.0.0-beta.1)
 * - Pre-caches the core PWA app shell for instant standalone startup
 * - Uses Network-First for HTML & app scripts so deployments arrive cleanly
 * - Uses Stale-While-Revalidate for static CDN assets (Tailwind, Chart.js, Fonts)
 * - Explicitly bypasses Firebase Auth/Firestore & external nutrition APIs
 * ========================================================================== */

const CACHE_VERSION = 'satvik-v1.7.4-phase7a';
const SHELL_ASSETS = [
  '/',
  '/index.html',
  '/manifest.json',
  '/js/firebase-config.js',
  '/js/datastore-cloud.js',
  '/js/satvik-art.js',
  '/js/satvik-pdf.js',
  '/js/satvik-vision.js',
  '/icons/icon-192.png',
  '/icons/icon-512.png',
  '/icons/icon-maskable-512.png',
  '/icons/apple-touch-icon.png'
];

const BYPASS_HOSTS = [
  'firestore.googleapis.com',
  'identitytoolkit.googleapis.com',
  'securetoken.googleapis.com',
  'accounts.google.com',
  'apis.google.com',
  'world.openfoodfacts.org',
  'api.nal.usda.gov',
  'wger.de',
  'firebaseinstallations.googleapis.com',
  'firebaseappcheck.googleapis.com',
  'firebasevertexai.googleapis.com',
  'generativelanguage.googleapis.com',
  'www.google.com',
  'www.recaptcha.net'
];

const STATIC_CDN_HOSTS = [
  'cdn.tailwindcss.com',
  'cdn.jsdelivr.net',
  'fonts.googleapis.com',
  'fonts.gstatic.com',
  'www.gstatic.com'
];

self.addEventListener('install', (event) => {
  self.skipWaiting();
  event.waitUntil(
    caches.open(CACHE_VERSION)
      .then((cache) => cache.addAll(SHELL_ASSETS))
      .catch(() => { /* tolerate partial pre-cache offline */ })
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((key) => key.startsWith('satvik-') && key !== CACHE_VERSION)
          .map((key) => caches.delete(key))
      )
    ).then(() => self.clients.claim())
  );
});

self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const targetUrl = (event.notification && event.notification.data && event.notification.data.url) || '/';
  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((clientList) => {
      for (let i = 0; i < clientList.length; i += 1) {
        const client = clientList[i];
        if ('focus' in client) {
          return client.focus();
        }
      }
      if (self.clients.openWindow) {
        return self.clients.openWindow(targetUrl);
      }
      return undefined;
    })
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;

  let url;
  try {
    url = new URL(req.url);
  } catch (e) {
    return;
  }

  // Never intercept Firebase Auth handlers, Firestore streams, or nutrition APIs
  if (
    url.pathname.startsWith('/__/auth/') ||
    url.pathname.startsWith('/__/firebase/') ||
    BYPASS_HOSTS.some((h) => url.hostname === h || url.hostname.endsWith('.' + h))
  ) {
    return;
  }

  // Same-origin navigation & app shell: Network-First with cache fallback
  if (url.origin === self.location.origin) {
    event.respondWith(
      fetch(req)
        .then((res) => {
          if (res && res.status === 200 && res.type === 'basic') {
            const copy = res.clone();
            caches.open(CACHE_VERSION).then((cache) => cache.put(req, copy)).catch(() => {});
          }
          return res;
        })
        .catch(() =>
          caches.match(req).then((cached) => {
            if (cached) return cached;
            if (req.mode === 'navigate') return caches.match('/index.html');
            return undefined;
          })
        )
    );
    return;
  }

  // Static CDN assets (Tailwind, Chart.js, Fonts, Firebase SDK): Stale-While-Revalidate
  if (STATIC_CDN_HOSTS.some((h) => url.hostname === h || url.hostname.endsWith('.' + h))) {
    event.respondWith(
      caches.open(CACHE_VERSION).then((cache) =>
        cache.match(req).then((cached) => {
          const networkPromise = fetch(req)
            .then((res) => {
              if (res && (res.status === 200 || res.type === 'opaque')) {
                cache.put(req, res.clone()).catch(() => {});
              }
              return res;
            })
            .catch(() => cached);
          return cached || networkPromise;
        })
      )
    );
  }
});
