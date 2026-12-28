// Works offline once opened. Raise V with every release so installed copies update.
const V = 'btz-1', FILES = ['./', 'style.css', 'astronomy.js', 'teachings.js', 'sky.js', 'lab/content.js', 'lab/stats.js', 'lab/insight.js', 'lab/lab.js', 'headset.js', 'app.js', 'zero.js', 'geometry.js', 'cities.json', 'manifest.webmanifest', 'icons/icon-180.png', 'icons/icon-192.png', 'icons/icon-512.png'];
addEventListener('install', e => e.waitUntil(caches.open(V).then(c => c.addAll(FILES)).then(() => skipWaiting())));
addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('btz-') && x !== V).map(x => caches.delete(x)))).then(() => clients.claim())));
addEventListener('fetch', e => {
  const u = new URL(e.request.url), font = /^fonts\.(googleapis|gstatic)\.com$/.test(u.host); if (e.request.method !== 'GET' || u.origin !== location.origin && !font) return;
  // Newest first when online, the saved copy when not.
  e.respondWith(caches.open(V).then(async c => { if (font) { const hit = await c.match(e.request); if (hit) return hit; } try { const r = await fetch(e.request); if (r.ok || r.type === 'opaque') c.put(e.request, r.clone()); return r; } catch (x) { return await c.match(e.request, { ignoreSearch: true }) || (e.request.mode === 'navigate' && await c.match('./')) || Promise.reject(x); } }));
});
