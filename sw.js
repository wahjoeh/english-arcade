/* English Arcade · offline support.
   NETWORK FIRST: when there is internet the newest files are always used;
   the cache only answers when the network cannot. Student data is never cached
   (requests to Supabase are not touched). Voice clips (mp3) are not stored;
   offline, the games fall back to the browser voice. */
'use strict';

const CACHE = 'arcade-v1';
const LIB = 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/dist/umd/supabase.js'; // same as shared/config.js
const scopePath = new URL('./', self.location).pathname;

const isLib = (url) => url.hostname === 'cdn.jsdelivr.net' && url.pathname.includes('supabase');
const isFont = (url) => url.hostname === 'fonts.googleapis.com' || url.hostname === 'fonts.gstatic.com';
const isMine = (url) => url.origin === self.location.origin && url.pathname.startsWith(scopePath);

// Store the Home page and the files it names, so one visit is enough to open it offline.
async function precache() {
  const cache = await caches.open(CACHE);
  const res = await fetch('./', { cache: 'no-cache' });
  if (!res.ok) return;
  const html = await res.clone().text();
  await cache.put('./', res);
  const files = [...html.matchAll(/(?:src|href)="([^":#]+\?v=\d+)"/g)].map((m) => m[1]);
  await Promise.all(files.concat(LIB).map((u) => cache.add(u).catch(() => {})));
}

self.addEventListener('install', (event) => {
  event.waitUntil(precache().catch(() => {}).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (event) => {
  event.waitUntil(caches.keys()
    .then((keys) => Promise.all(keys.filter((k) => k.startsWith('arcade-') && k !== CACHE).map((k) => caches.delete(k))))
    .then(() => self.clients.claim()));
});

async function store(req, url, res) {
  const cache = await caches.open(CACHE);
  if (isMine(url) && url.search && !url.pathname.startsWith(scopePath + 'shared/')) {
    // A new ?v= replaces the old copy instead of piling up. Not for shared/: Home and the
    // games ask for those with different ?v= values, and both copies are needed offline.
    const old = await cache.keys(req, { ignoreSearch: true });
    await Promise.all(old.filter((r) => r.url !== req.url).map((r) => cache.delete(r)));
  }
  await cache.put(req, res);
}

async function networkFirst(event, req, url) {
  try {
    // fetch the library and fonts with CORS so a good download can be told apart and stored
    const res = isLib(url) || isFont(url) ? await fetch(req.url, { mode: 'cors', credentials: 'omit' }).catch(() => fetch(req)) : await fetch(req);
    if (res.status === 200 && !res.redirected) event.waitUntil(store(req, url, res.clone()).catch(() => {}));
    return res;
  } catch (e) {
    const cache = await caches.open(CACHE);
    let hit = await cache.match(req);
    // offline, another version of the same file is better than none
    if (!hit && isMine(url)) hit = await cache.match(req, { ignoreSearch: true });
    if (!hit && req.mode === 'navigate' && (url.pathname === scopePath || url.pathname === scopePath + 'index.html')) hit = await cache.match('./');
    if (hit) return hit;
    throw e;
  }
}

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET' || req.headers.has('range')) return;
  const url = new URL(req.url);
  if (!isMine(url) && !isLib(url) && !isFont(url)) return;
  if (/\.(mp3|wav|ogg|m4a|mp4|webm)$/i.test(url.pathname)) return;
  event.respondWith(networkFirst(event, req, url));
});
