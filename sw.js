/* قليل سيعود كثير - offline shell */
var CACHE = 'qalil-v4';
var SHELL = ['./', './index.html', './manifest-v3.json', './icon-v3-192.png', './icon-v3-512.png'];
self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(SHELL); }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.filter(function (k) { return k !== CACHE; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});
self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (req.method !== 'GET') return;
  var url = new URL(req.url);
  if (url.origin !== location.origin) return;
  /* الصفحة والمانيفست والأيقونات: من الشبكة الأول دايمًا عشان أي تحديث يظهر فورًا */
  var fresh = req.mode === 'navigate' || /manifest.*\.json$/.test(url.pathname) || /\/icon-v\d[^/]*\.(png|jpg)$/.test(url.pathname);
  if (fresh) {
    e.respondWith(fetch(req, { cache: 'reload' }).then(function (res) {
      var copy = res.clone();
      caches.open(CACHE).then(function (c) { c.put(req, copy); });
      return res;
    }).catch(function () {
      return caches.match(req).then(function (hit) { return hit || caches.match('./index.html'); });
    }));
    return;
  }
  e.respondWith(caches.match(req).then(function (hit) {
    return hit || fetch(req).then(function (res) {
      var copy = res.clone();
      caches.open(CACHE).then(function (c) { c.put(req, copy); });
      return res;
    });
  }));
});
