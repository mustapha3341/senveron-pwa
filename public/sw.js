<<<<<<< HEAD
const CACHE = 'senveron-v2';

self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE).then(cache => cache.add('/')));
  self.skipWaiting();
});

self.addEventListener('activate', event => {
  event.waitUntil(caches.delete('senveron-v1').then(() => self.clients.claim()));
});

self.addEventListener('fetch', event => {
  const request = event.request;
  const url = new URL(request.url);
  if (request.method !== 'GET' || url.origin !== location.origin ||
      url.pathname.startsWith('/api/') || url.pathname.startsWith('/.netlify/')) return;

  event.respondWith(fetch(request).then(response => {
    if (response.ok) {
      const copy = response.clone();
      event.waitUntil(caches.open(CACHE).then(cache => cache.put(request, copy)));
    }
    return response;
  }).catch(async () => (await caches.match(request)) ?? Response.error()));
});
=======
const C='senveron-v1';
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.add('/')));self.skipWaiting()});
self.addEventListener('fetch',e=>{const r=e.request;
if(r.method!=='GET'||new URL(r.url).origin!==location.origin||/^\/(api|\.netlify)\//.test(new URL(r.url).pathname))return;
e.respondWith(fetch(r).then(res=>{if(res.ok){const copy=res.clone();caches.open(C).then(c=>c.put(r,copy))}return res}).catch(()=>caches.match(r)))});
>>>>>>> 665de2f (add router,forms and netlify)
