/* SciCalc-Trainer (SC-X1) — Clean-Room Offline-First Service Worker (MIT)
 * Same-origin only: respects strict CSP (script-src 'self'; connect-src 'self').
 */
const CACHE_PREFIX = 'scicalc-x1-';
const FALLBACK_CACHE = `${CACHE_PREFIX}v1.1.0`;
const CORE_SHELL = [
  '/',
  '/index.html',
  '/manifest.webmanifest',
  '/favicon.svg',
  '/icon-192.png',
  '/icon-512.png',
];

let activeCacheName = FALLBACK_CACHE;

async function resolvePrecacheManifest() {
  try {
    const res = await fetch('/precache-manifest.json', { cache: 'no-store' });
    if (res.ok) {
      const data = await res.json();
      if (data && typeof data.version === 'string' && Array.isArray(data.assets)) {
        return {
          cacheName: `${CACHE_PREFIX}${data.version}`,
          urls: Array.from(new Set([...CORE_SHELL, ...data.assets])),
        };
      }
    }
  } catch {
    // Fallback to core shell if manifest is unavailable
  }
  return { cacheName: FALLBACK_CACHE, urls: CORE_SHELL };
}

self.addEventListener('install', (event) => {
  event.waitUntil(
    (async () => {
      const { cacheName, urls } = await resolvePrecacheManifest();
      activeCacheName = cacheName;
      const cache = await caches.open(cacheName);
      await Promise.allSettled(
        urls.map((url) => cache.add(new Request(url, { cache: 'reload' })))
      );
    })()
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      const keys = await caches.keys();
      // Keep the newest cache (activeCacheName or latest matching prefix)
      const keep = keys.includes(activeCacheName) ? activeCacheName : keys[keys.length - 1];
      await Promise.all(
        keys
          .filter((k) => k.startsWith(CACHE_PREFIX) && k !== keep)
          .map((k) => caches.delete(k))
      );
      await self.clients.claim();
    })()
  );
});

self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;

  const url = new URL(req.url);
  // Strict same-origin interception: never intercept external fonts/APIs under connect-src 'self'
  if (url.origin !== self.location.origin) return;
  if (url.pathname === '/sw.js' || url.pathname === '/precache-manifest.json') return;

  // 1. HTML Navigation: Network-First -> Cache Fallback (always serves latest asset hashes online)
  if (req.mode === 'navigate') {
    event.respondWith(
      (async () => {
        try {
          const networkRes = await fetch(req);
          if (networkRes.ok) {
            const cache = await caches.open(activeCacheName);
            cache.put('/index.html', networkRes.clone());
          }
          return networkRes;
        } catch {
          const cached = (await caches.match('/index.html')) || (await caches.match('/'));
          return cached || new Response('Offline', { status: 503, statusText: 'Offline' });
        }
      })()
    );
    return;
  }

  // 2. Hashed immutable Vite assets (/assets/* — JS, CSS, KaTeX .woff2): Cache-First
  if (url.pathname.startsWith('/assets/')) {
    event.respondWith(
      (async () => {
        const cached = await caches.match(req);
        if (cached) return cached;
        const networkRes = await fetch(req);
        if (networkRes.ok) {
          const cache = await caches.open(activeCacheName);
          cache.put(req, networkRes.clone());
        }
        return networkRes;
      })()
    );
    return;
  }

  // 3. Other same-origin static files (manifest, icons, svg): Stale-While-Revalidate
  event.respondWith(
    (async () => {
      const cached = await caches.match(req);
      const networkPromise = fetch(req)
        .then(async (res) => {
          if (res.ok) {
            const cache = await caches.open(activeCacheName);
            cache.put(req, res.clone());
          }
          return res;
        })
        .catch(() => cached);
      return cached || networkPromise;
    })()
  );
});
