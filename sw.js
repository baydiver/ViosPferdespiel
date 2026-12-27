/* Macht das Spiel als App ohne Internet spielbar: Mit Netz kommt immer die neueste Fassung, sonst die zuletzt geladene. */
const CACHE = 'pferde', FILES = ['./', 'css/style.css', 'manifest.webmanifest', 'img/icon-192.png', 'img/icon-512.png', ...['three.min', 'ink', 'horse3d', 'data', 'pets', 'genetics', 'koerperbau', 'gangwerk', 'game', 'ausruestung', 'wunsch', 'ausritt', 'erlebnis', 'liga', 'grossweiden', 'hallen', 'bauland', 'gasttrainer', 'dranbleiben', 'gnadenhof', 'uebung', 'programm', 'pflege', 'fohlenschule', 'besuch', 'ereignisse', 'aktiv', 'landpartie', 'weihnachten', 'avatar', 'feste', 'packen', 'plaetze', 'online', 'welt', 'wuensche', 'generationen', 'unterbringung', 'kauf', 'hofplan', 'deko', 'polster', 'sponsoren', 'kreuzungen', 'wissen', 'tipps', 'bilder', 'world', 'gelaende', 'orte', 'begegnung', 'putzplatz', 'stallgasse', 'gaeste', 'landstrasse', 'weihnacht3d', 'figur3d', 'feste3d', 'deko3d', 'halle3d', 'stallbau', 'platz', 'foto', 'toene', 'klang', 'schulspiele', 'ui'].map(n => `js/${n}.js`)];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(fetch(e.request, { cache: 'no-cache' }).then(r => { if (r.ok) { const k = r.clone(); caches.open(CACHE).then(c => c.put(e.request, k)); } return r; }).catch(() => caches.match(e.request, { ignoreSearch: true })));
});
