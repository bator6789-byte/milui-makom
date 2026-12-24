// שומר את קבצי האתר כדי שייפתח מהר כמו אפליקציה, גם בלי אינטרנט.
var CACHE = 'mm-v20';
var FILES = ['./', 'index.html', 'styles.css', 'app.js', 'config.js', 'data.js', 'manifest.webmanifest', 'icons/icon.svg', 'icons/icon-192.png'];

self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(FILES.map(function (f) { return new Request(f, { cache: 'reload' }); })); }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.filter(function (k) { return k !== CACHE; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});
// קודם מהרשת (כדי לקבל תמיד את הגרסה העדכנית), ואם אין רשת – מהשמור
self.addEventListener('fetch', function (e) {
  var url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return;
  e.respondWith(
    /* בלי זיכרון הדפדפן, כדי שעדכון באתר יגיע מיד */
    fetch(e.request.mode === 'navigate' ? e.request : new Request(e.request.url, { cache: 'no-cache' })).then(function (res) {
      var copy = res.clone();
      caches.open(CACHE).then(function (c) { c.put(e.request, copy); });
      return res;
    }).catch(function () { return caches.match(e.request); })
  );
});
