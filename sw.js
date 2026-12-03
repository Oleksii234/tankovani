// Service worker: aplikace funguje i bez internetu.
// Po každé změně souborů zvyš verzi, aby si telefon stáhl novou verzi.
const CACHE = 'tankovani-v3';
const FILES = [
  './', './index.html', './styles.css', './app.js', './calc.js', './excel.js', './i18n.js',
  './manifest.webmanifest', './vendor/exceljs.min.js',
  './icons/icon-180.png', './icons/icon-192.png', './icons/icon-512.png',
];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  // mažeme jen vlastní staré cache (ne cache jiných aplikací na stejné doméně)
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith('tankovani-') && k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

// Nejdřív síť (kvůli aktualizacím), bez internetu z cache.
self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  e.respondWith(
    fetch(req)
      .then((res) => {
        if (res.ok) {
          const copy = res.clone();
          caches.open(CACHE).then((c) => c.put(req, copy));
        }
        return res;
      })
      .catch(() => caches.match(req, { ignoreSearch: true }).then((r) => r || caches.match('./index.html'))),
  );
});
