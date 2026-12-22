const CACHE_PREFIX = 'my-sg-calendar-';
const CACHE_NAME = CACHE_PREFIX + 'shell-v2';
const APP_SHELL = [
  '/tamil-calendar/',
  '/tamil-calendar/index.html',
  '/tamil-calendar/app.webmanifest',
  '/tamil-calendar/icon.svg',
  '/tamil-calendar/data/panchang_johor.json',
  '/tamil-calendar/data/panchang_kedah.json',
  '/tamil-calendar/data/panchang_kelantan.json',
  '/tamil-calendar/data/panchang_kl.json',
  '/tamil-calendar/data/panchang_labuan.json',
  '/tamil-calendar/data/panchang_melaka.json',
  '/tamil-calendar/data/panchang_negeri.json',
  '/tamil-calendar/data/panchang_pahang.json',
  '/tamil-calendar/data/panchang_penang.json',
  '/tamil-calendar/data/panchang_perak.json',
  '/tamil-calendar/data/panchang_perlis.json',
  '/tamil-calendar/data/panchang_putrajaya.json',
  '/tamil-calendar/data/panchang_sabah.json',
  '/tamil-calendar/data/panchang_sarawak.json',
  '/tamil-calendar/data/panchang_selangor.json',
  '/tamil-calendar/data/panchang_singapore.json',
  '/tamil-calendar/data/panchang_terengganu.json'
];

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => cache.addAll(APP_SHELL))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(key => key.startsWith(CACHE_PREFIX) && key !== CACHE_NAME).map(key => caches.delete(key))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request).then(response => {
        const copy = response.clone();
        caches.open(CACHE_NAME).then(cache => cache.put('/tamil-calendar/index.html', copy));
        return response;
      }).catch(() => caches.match('/tamil-calendar/index.html').then(cached => cached || caches.match('/tamil-calendar/')))
    );
    return;
  }

  if (url.pathname.startsWith('/tamil-calendar/')) {
    event.respondWith(
      caches.match(request).then(cached => cached || fetch(request).then(response => {
        if (response && response.ok) {
          const copy = response.clone();
          caches.open(CACHE_NAME).then(cache => cache.put(request, copy));
        }
        return response;
      }))
    );
  }
});