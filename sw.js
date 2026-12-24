// 인터넷이 안 되는 곳에서도 열리도록 앱 화면만 저장한다. 학생 명단은 다루지 않는다.
const CACHE = 'attendance-v1';
const FILES = ['./', 'index.html', 'guide.html', 'manifest.webmanifest', 'icon-180.png', 'icon-192.png', 'icon-512.png', encodeURI('명단양식.xlsx')];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(
  caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('attendance-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const net = fetch(e.request).then(r => { if (r.ok) cache.put(e.request, r.clone()); return r; });
    net.catch(() => {});
    // 신호가 약하면 3초만 기다리고 저장된 화면을 연다
    const slow = new Promise(r => setTimeout(r, 3000));
    try { const r = await Promise.race([net, slow]); if (r) return r; } catch (x) {}
    return (await cache.match(e.request, { ignoreSearch: true })) || net;
  })());
});
