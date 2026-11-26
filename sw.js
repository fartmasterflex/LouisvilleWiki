// The Louisville Wiki — offline support.
//
// Pages, scripts, styles and the data file are fetched NETWORK-FIRST, and every
// request is revalidated with the server (cache: 'no-cache', a cheap 304 when
// nothing changed). That skips the browser's 10-minute HTTP cache, so all the
// modules always come from the same deploy and a new main.js can never meet an
// old ui.js (that blanked the page once). Offline, the last copy saved here is
// served; a page never visited falls back to the app shell (index.html).
// Vendored libraries, fonts, icons and billboard ads change rarely and are
// served CACHE-FIRST.
//
// Bump VERSION to drop every old cache on the next visit.
const VERSION = '2026-11-26a';
const CACHE = `louwiki-${VERSION}`;

// Same month rule as monthKey() in js/monthly-core.js (the visitor's local time)
const monthKey = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;

// The shell: enough to open the wiki, browse every list and search with no signal.
// Not precached: the three.js bundle and js/three/* (about 700 KB; the flat skyline
// is the fallback) and vendor/leaflet and vendor/html2canvas (cache-first on first use).
const SHELL = [
    './',
    './index.html',
    './404.html',
    './style.css',
    './library_data.js',
    './manifest.json',
    './icon-192.png',
    './icon-512.png',
    './ads/index.json',
    './data/notices.json',
    './lists/', './decide/', './near/', './play/', './list/dining-directory/',
    './js/main.js', './js/ui.js', './js/data.js', './js/utils.js', './js/state.js', './js/search.js',
    './js/router.js', './js/entries.js', './js/config.js', './js/dishes.js', './js/listmap.js',
    './js/dining.js', './js/hood.js', './js/decide.js', './js/near.js', './js/play.js', './js/submit.js',
    './js/poster.js', './js/notices.js',
    './js/bracket.js', './js/bingo.js', './js/map.js',
    './js/easter_eggs.js', './js/secrets.js', './js/audio.js', './js/ads.js', './js/coordinates.js',
    './js/monthly.js', './js/monthly-core.js',
    './vendor/fonts/fonts.css',
    './vendor/fonts/archivo-black-latin-400-normal.woff2',
    './vendor/fonts/permanent-marker-latin-400-normal.woff2',
    './vendor/fonts/space-mono-latin-400-normal.woff2',
    './vendor/fonts/space-mono-latin-400-italic.woff2',
    './vendor/fonts/space-mono-latin-700-normal.woff2',
];

const CACHE_FIRST = /\/(vendor|ads)\/|\/icon-\d+\.png$|\/og-image\.png$/;

self.addEventListener('install', (event) => {
    event.waitUntil(
        caches.open(CACHE)
            // one missing file must not stop the worker from installing
            .then(c => Promise.all([...SHELL, `./data/bracket/${monthKey()}.json`].map(u => c.add(new Request(u, { cache: 'reload' })).catch(() => { }))))
            .then(() => self.skipWaiting())
    );
});

self.addEventListener('activate', (event) => {
    event.waitUntil(
        caches.keys()
            .then(names => Promise.all(names.filter(n => n !== CACHE).map(n => caches.delete(n))))
            .then(() => self.clients.claim())
    );
});

self.addEventListener('fetch', (event) => {
    const req = event.request;
    if (req.method !== 'GET') return;
    const url = new URL(req.url);
    // only this site's own files; map tiles, giscus and search links go straight to the network
    if (url.origin !== self.location.origin) return;

    if (CACHE_FIRST.test(url.pathname)) {
        event.respondWith(
            caches.match(req).then(hit => hit || fetch(req).then(res => {
                if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)); }
                return res;
            }))
        );
        return;
    }

    event.respondWith(
        fetch(req, { cache: 'no-cache' }).then(res => {
            if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)); }
            return res;
        }).catch(() =>
            // ignoreSearch: main.js?v=… still matches the cached main.js; a visited list/…/ page
            // matches itself. Any other page gets 404.html: its <base> is absolute, so it can
            // stand in at any address, and the app then draws the right page.
            caches.match(req, { ignoreSearch: true }).then(hit =>
                hit || (req.mode === 'navigate' ? caches.match('./404.html') : Response.error()))
        )
    );
});
