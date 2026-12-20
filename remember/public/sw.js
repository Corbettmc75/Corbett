/* REMEMBER service worker — offline-first.
   Navigations: network first, fall back to the cached app shell.
   Same-origin assets: cache first, then cache new files as they are fetched. */
const VERSION = 'remember-v4';
const SHELL = ['./', './index.html', './manifest.webmanifest', './icon.svg', './icon-192.png', './icon-512.png', './apple-touch-icon.png',
  // painted artwork (about 1.4 MB) so every screen looks right offline from the first visit
  './art/bg/bg-01_celestial-base.webp',
  './art/bg/ld-04_remember-bg.webp',
  './art/sim/sim-03_thought-neutral.webp',
  './art/sim/sim-04_thought-attach.webp',
  './art/sim/sim-05_thought-resist.webp',
  './art/sim/sim-06_thought-observe.webp',
  './art/sim/sim-07_thought-love.webp',
  './art/sphere/sph-02_corona.webp',
  './art/fiveas/fa-01_thought-cloud.webp',
  './art/onboarding/ob-01_welcome.webp',
  './art/onboarding/ob-02_awareness.webp',
  './art/onboarding/ob-03_four-responses.webp',
  './art/onboarding/ob-04_sanctuary.webp',
  './art/meditation/med-01_remembering@cover.webp',
  './art/meditation/med-02_ocean@cover.webp',
  './art/meditation/med-03_loving-thought@cover.webp',
  './art/meditation/med-04_releasing-resistance@cover.webp',
  './art/meditation/med-05_surrendering-control@cover.webp',
  './art/meditation/med-06_forgiving-myself@cover.webp',
  './art/meditation/med-07_oneness@cover.webp',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(VERSION)
      .then((cache) => Promise.all(SHELL.map((u) => cache.add(new Request(u, { cache: 'reload' })).catch(() => {})))
        // Also precache the hashed JS/CSS bundles the shell references; the first page load
        // fetched them before this worker existed, so they would otherwise be missing offline.
        .then(() => fetch('./index.html', { cache: 'reload' }))
        .then((res) => res.text())
        .then((html) => {
          const urls = [...html.matchAll(/(?:src|href)="([^"]+\.(?:js|css|svg|png|webmanifest))"/g)].map((m) => new URL(m[1], self.registration.scope).href);
          return Promise.all([...new Set(urls)].map((u) => cache.add(u).catch(() => {})));
        })
        .catch(() => {}))
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== VERSION).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return; // never touch cross-origin (e.g. the optional AI endpoint)

  if (req.mode === 'navigate') {
    event.respondWith(
      fetch(req)
        .then((res) => {
          if (res && res.ok) { const copy = res.clone(); caches.open(VERSION).then((c) => c.put('./index.html', copy)); }
          return res;
        })
        .catch(async () => (await caches.match('./index.html', { ignoreVary: true })) || (await caches.match('./', { ignoreVary: true })) || Response.error()),
    );
    return;
  }

  event.respondWith(
    // ignoreVary: module scripts are CORS requests (Origin header) and servers often send Vary: Origin.
    caches.match(req, { ignoreVary: true }).then((hit) => {
      if (hit) return hit;
      return fetch(req).then((res) => {
        if (res && res.ok && res.type === 'basic') { const copy = res.clone(); caches.open(VERSION).then((c) => c.put(req, copy)); }
        return res;
      });
    }),
  );
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const target = (event.notification.data && event.notification.data.url) || './';
  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((list) => {
      for (const c of list) { if ('focus' in c) return c.focus(); }
      return self.clients.openWindow ? self.clients.openWindow(target) : undefined;
    }),
  );
});
