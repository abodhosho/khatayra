// خدمة بسيطة لحتى ينزل التطبيق عالجوال، وبتحفظ الصور لتفتح أسرع
const C = 'kh-v1';
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(C).then(c => c.addAll(['bg.jpg', 'icon.jpg', 'icon192.png']))); });
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  if (/\.(jpg|png)$/.test(u.pathname)) e.respondWith(caches.match(e.request).then(r => r || fetch(e.request)));
});
