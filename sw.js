/* Kota Cikgu service worker: works offline once opened.
   App shell: cache first, refreshed in the background. Market data: network first, cached copy offline. */
const V = 'kc-202701021616';
const SHELL = ['./', 'index.html', 'manifest.json',
  'js/core.js', 'js/orb.js', 'js/bandar.js', 'js/bbm.js', 'js/dskp.js', 'js/buku.js', 'js/bm.js', 'js/pk.js', 'js/pdpc.js', 'js/rph.js', 'js/lib/qrcode.js', 'js/praktikum-data.js', 'js/praktikum-pdf.js', 'js/praktikum-buku.js', 'js/praktikum.js', 'js/pbd-baca.js', 'js/pbd.js', 'js/plan.js', 'js/saham.js', 'js/fcpo.js', 'js/kew.js', 'js/kahwin.js', 'js/main.js', 'js/sandaran.js', 'js/pwa.js',
  'img/bbm/index.json', 'img/praktikum/kelas.jpg', 'data/saham.json', 'data/fcpo.json', 'data/fcpo_hist.json',
  ...['bm', 'bi', 'mt', 'sn', 'am', 'pi', 'pm', 'sj', 'rb', 'pj', 'sv', 'mz', 'ba', 'bc', 'bt'].map(k => `data/dskp/${k}.json`),
  'icons/icon-192.png', 'icons/icon-512.png', 'icons/apple-touch-icon.png', 'icons/favicon-32.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(V).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== V).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});

const fresh = async req => { // network first (market data)
  const c = await caches.open(V);
  try { const r = await fetch(req); if (r.ok) c.put(req, r.clone()); return r; }
  catch { return (await c.match(req, { ignoreSearch: true })) || Response.error(); }
};
const stale = async (req, e) => { // cache first, update behind
  const c = await caches.open(V), hit = await c.match(req, { ignoreSearch: true });
  if (hit && req.url.includes('/js/lib/')) return hit; // large libraries only change with a new version
  const net = fetch(req).then(r => { if (r.ok || r.type === 'opaque') c.put(req, r.clone()); return r; }).catch(() => null);
  if (hit) { e.waitUntil(net); return hit; }
  return (await net) || (req.mode === 'navigate' ? c.match('index.html') : Response.error());
};

self.addEventListener('fetch', e => {
  const req = e.request; if (req.method !== 'GET') return;
  const u = new URL(req.url);
  if (u.origin === location.origin) {
    if (u.pathname.includes('/data/') && !u.pathname.includes('/dskp/')) e.respondWith(fresh(req));
    else e.respondWith(stale(req, e));
  } else if (/fonts\.(googleapis|gstatic)\.com$/.test(u.hostname)) e.respondWith(stale(req, e));
});
