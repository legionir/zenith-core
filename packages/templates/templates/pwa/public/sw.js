// Zenith Service Worker — PWA Support
// Production Readiness #32
/* global self, caches, fetch, URL, location */
//
// استراتژی‌های caching:
//   - App Shell (HTML/CSS/JS): stale-while-revalidate
//   - Images: cache-first با expiration
//   - API calls: network-first با offline fallback

const CACHE_VERSION = 'v1';
const STATIC_CACHE = 'zenith-static-' + CACHE_VERSION;
const IMAGE_CACHE = 'zenith-images-' + CACHE_VERSION;
const API_CACHE = 'zenith-api-' + CACHE_VERSION;

const APP_SHELL = ['/', '/index.html', '/manifest.json', '/icons/app.svg'];

// ── Precache manifest ──
// vite-plugin-pwa injects the built, content-hashed assets (JS/CSS) here at
// build time (`injectManifest.injectionPoint = 'self.__WB_MANIFEST'`).
// #33: the app shell HTML alone is not enough — the shell only boots when the
// hashed JS bundle is cached too, because the worker takes control of the
// first page AFTER its subresources were already fetched.
const PRECACHE_MANIFEST = self.__WB_MANIFEST || [];

/** Every URL the install step precaches: app shell + injected build assets.
 *  Entries are deduplicated by their resolved absolute URL, because the app
 *  shell lists `/index.html` while the injected manifest lists `index.html`;
 *  `Cache.addAll` rejects a list containing duplicate requests. */
function precacheUrls() {
  const resolved = new Map();
  for (const entry of [...APP_SHELL, ...PRECACHE_MANIFEST]) {
    const url = typeof entry === 'string' ? entry : entry && entry.url;
    if (typeof url !== 'string' || !url) continue;
    try {
      const absolute = new URL(url, self.location.href).href;
      if (!resolved.has(absolute)) resolved.set(absolute, url);
    } catch {
      // Ignore malformed manifest entries; a bad entry must not abort install.
    }
  }
  return Array.from(resolved.values());
}

// ── Install: پیش‌cache کردن App Shell ──
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(STATIC_CACHE)
      .then((cache) => cache.addAll(precacheUrls()))
      .then(() => self.skipWaiting()),
  );
});

// ── Activate: پاکسازی cacheهای قدیمی ──
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => {
        return Promise.all(
          keys
            .filter((key) => ![STATIC_CACHE, IMAGE_CACHE, API_CACHE].includes(key))
            .map((key) => caches.delete(key)),
        );
      })
      .then(() => self.clients.claim()),
  );
});

// ── Fetch: استراتژی‌های مختلف بر اساس نوع درخواست ──
self.addEventListener('fetch', (event) => {
  const { request } = event;
  const url = new URL(request.url);

  // فقط GET requests را cache کن
  if (request.method !== 'GET') return;

  // Same-origin فقط
  if (url.origin !== location.origin) return;

  // ── API calls: network-first ──
  if (url.pathname.startsWith('/api/')) {
    event.respondWith(networkFirst(request, API_CACHE));
    return;
  }

  // ── Images: cache-first ──
  if (request.destination === 'image' || /\.(png|jpg|jpeg|gif|svg|webp)$/i.test(url.pathname)) {
    event.respondWith(cacheFirst(request, IMAGE_CACHE, 50));
    return;
  }

  // ── App Shell (HTML, CSS, JS): stale-while-revalidate ──
  event.respondWith(staleWhileRevalidate(request, STATIC_CACHE));
});

// ── Helpers ──
// #33: every `cache.match` below passes `ignoreVary: true` on purpose. Hosts
// commonly answer with `Vary: Origin` (vite preview, most CDNs). The install
// step precaches with requests that carry no `Origin`, while CORS-mode
// subresources (`<script type="module" crossorigin>`, cross-origin images) do
// send `Origin`, so a Vary-aware match silently misses the cached entry — the
// shell renders but never hydrates offline.

async function cacheFirst(request, cacheName, maxEntries) {
  const cache = await caches.open(cacheName);
  const cached = await cache.match(request, { ignoreVary: true });
  if (cached) return cached;

  try {
    const response = await fetch(request);
    if (response.ok) {
      await cache.put(request, response.clone());
      await limitCacheSize(cacheName, maxEntries);
    }
    return response;
  } catch (e) {
    // offline fallback
    if (request.destination === 'document') {
      return cache.match('/index.html', { ignoreVary: true });
    }
    throw e;
  }
}

async function networkFirst(request, cacheName) {
  const cache = await caches.open(cacheName);
  try {
    const response = await fetch(request);
    if (response.ok) {
      cache.put(request, response.clone());
    }
    return response;
  } catch (e) {
    const cached = await cache.match(request, { ignoreVary: true });
    if (cached) return cached;
    throw e;
  }
}

async function staleWhileRevalidate(request, cacheName) {
  const cache = await caches.open(cacheName);
  const cached = await cache.match(request, { ignoreVary: true });

  const fetchPromise = fetch(request)
    .then((response) => {
      if (response.ok) {
        cache.put(request, response.clone());
      }
      return response;
    })
    .catch(() => cached);

  return cached || fetchPromise;
}

async function limitCacheSize(cacheName, maxEntries) {
  const cache = await caches.open(cacheName);
  const keys = await cache.keys();
  if (keys.length > maxEntries) {
    await cache.delete(keys[0]);
    await limitCacheSize(cacheName, maxEntries);
  }
}

// ── Background Sync (پشتیبانی از ارسال دیتا در زمان reconnect) ──
self.addEventListener('sync', (event) => {
  if (event.tag === 'zenith-sync') {
    event.waitUntil(
      // در اینجا می‌توانید درخواست‌های ذخیره‌شده در IndexedDB را
      // مجدداً ارسال کنید. برای مثال:
      self.clients.matchAll().then((clients) => {
        clients.forEach((client) => {
          client.postMessage({ type: 'zenith-sync' });
        });
      }),
    );
  }
});

// ── Push Notifications ──
self.addEventListener('push', (event) => {
  const data = event.data ? event.data.json() : {};
  const title = data.title || 'Zenith Notification';
  const options = {
    body: data.body || '',
    icon: '/icons/icon-192.png',
    badge: '/icons/badge-72.png',
    data: data.url || '/',
  };
  event.waitUntil(self.registration.showNotification(title, options));
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  event.waitUntil(
    self.clients.matchAll({ type: 'window' }).then((clients) => {
      // اگر tab باز است، focus کن؛ در غیر این صورت باز کن
      for (const client of clients) {
        if (client.url === event.notification.data && 'focus' in client) {
          return client.focus();
        }
      }
      if (self.clients.openWindow) {
        return self.clients.openWindow(event.notification.data);
      }
    }),
  );
});
