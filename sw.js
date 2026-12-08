// Pocket Adventure offline support (v25).
// - App shell (html/js/css) is network-first with cache fallback, so updates arrive immediately.
// - Art (local images + PokeAPI sprites) is cache-first in a separate cache that survives app updates.
// - The page can ask us to pre-cache a list of sprite URLs (all 151 battle sprites) in the background.
const VERSION = 'pa-v26-1';
const ART = 'pa-art-v1';
const ART_LIMIT = 1400; // max cached art entries
const SHELL = [
  './', './index.html', './styles.css', './manifest.webmanifest', './icons/icon-192.png', './icons/icon-512.png', './icons/apple-touch-icon.png', './icons/favicon-32.png', './icons/logo-full.jpg', './media/loop.webm',
  './css/facilities.css', './css/battle-ui.css', './css/scenes.css', './js/data/evolutions.js', './js/scenes/evolution.js', './js/scenes/sanctuary-life.js',
  './js/core/video-fit.js', './js/core/music.js', './js/core/core.js', './js/scenes/press-start.js', './js/screens/starter-hatchery.js', './js/explore/explore.js', './js/explore/explore-world.js', './js/explore/gym-arena.js', './js/screens/sanctuary.js', './js/screens/gyms.js',
  './js/modules/ui-polish.js', './js/modules/weather-gear.js', './js/modules/stat-inspector.js', './js/modules/gym-cinematic.js',
  './js/ui-kit.js', './js/facilities/hatchery.js', './js/facilities/mart.js', './js/facilities/center.js', './js/facilities/quests.js', './js/facilities/team.js', './js/facilities/bag.js', './js/facilities/storage.js', './js/facilities/pokedex.js', './js/battle/battle-ui.js', './js/dev/selftest.js', './badges/badge-pewter.png', './badges/badge-cerulean.png', './badges/badge-vermilion.png', './badges/badge-celadon.png', './badges/badge-fuchsia.png', './badges/badge-saffron.png', './badges/badge-cinnabar.png', './badges/badge-viridian.png'
];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(SHELL).catch(() => {})).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== VERSION && k !== ART).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});

async function trimArt() {
  const c = await caches.open(ART);
  const keys = await c.keys();
  for (let i = 0; i < keys.length - ART_LIMIT; i++) await c.delete(keys[i]);
}

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || req.headers.has('range')) return; // let audio/video streaming pass through
  const url = new URL(req.url);
  const isShell = url.origin === location.origin && /\.(html|js|css|webmanifest)$|\/$/.test(url.pathname);
  const isArt = url.hostname === 'raw.githubusercontent.com' || (url.origin === location.origin && /\.(jpg|jpeg|png|webp|gif|svg)$/.test(url.pathname));
  if (isShell) {
    e.respondWith(caches.open(VERSION).then(async cache => {
      try {
        const res = await fetch(req);
        if (res && res.ok) cache.put(req, res.clone());
        return res;
      } catch (_) {
        return (await cache.match(req)) || (await cache.match('./index.html'));
      }
    }));
  } else if (isArt) {
    e.respondWith(caches.open(ART).then(async cache => {
      const hit = await cache.match(req);
      if (hit) return hit;
      try {
        const res = await fetch(req);
        if (res && (res.ok || res.type === 'opaque')) { cache.put(req, res.clone()); trimArt(); }
        return res;
      } catch (_) {
        return Response.error();
      }
    }));
  }
});

// Background pre-cache: page posts { type: 'precache', urls: [...] }
self.addEventListener('message', e => {
  const d = e.data || {};
  if (d.type !== 'precache' || !Array.isArray(d.urls)) return;
  e.waitUntil((async () => {
    const cache = await caches.open(ART);
    for (const u of d.urls) {
      try {
        if (await cache.match(u)) continue;
        const res = await fetch(u, { mode: 'cors' });
        if (res && res.ok) await cache.put(u, res);
      } catch (_) {}
    }
  })());
});
