/* FIELDNOTE 離線快取
 * 更新 App 內容後，把 VERSION 改一個新值，手機下次開啟就會換成新版。
 */
var VERSION = "fieldnote-v2.3.0";
var CORE = ["./", "./index.html", "./css/app.css", "./js/data.js", "./js/fieldtrip.js", "./js/kmz.js", "./js/overlays.js", "./js/drawing.js",
  "./js/report.js", "./js/store.js", "./js/ai.js", "./js/app.js", "./manifest.webmanifest", "./icons/icon-192.png", "./icons/icon-512.png", "./icons/apple-touch-icon.png",
  /* 野外專案檔案：新增專案時把它的檔案也加進來 */
  "./trips/sishou-2026/trip.js", "./trips/sishou-2026/geo.js", "./trips/sishou-2026/overlays.js",
  "./trips/sishou-2026/maps/aerial.jpg", "./trips/sishou-2026/maps/street.jpg", "./trips/sishou-2026/maps/topo.jpg", "./trips/sishou-2026/maps/geology.jpg", "./trips/sishou-2026/maps/geo111.jpg",
  "./trips/sishou-2026/figs/s1-worldview.jpg", "./trips/sishou-2026/figs/s2-boulder.jpg", "./trips/sishou-2026/figs/s2-topo.jpg", "./trips/sishou-2026/figs/s4-topo.jpg",
  "./trips/sishou-2026/figs/s5-aerial.jpg", "./trips/sishou-2026/figs/s5-plan.jpg", "./trips/sishou-2026/figs/s5-topo.jpg", "./trips/sishou-2026/figs/s6-geology.jpg"];

self.addEventListener("install", function (e) {
  e.waitUntil(caches.open(VERSION).then(function (c) { return c.addAll(CORE); }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener("activate", function (e) {
  e.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.filter(function (k) { return k !== VERSION; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});
self.addEventListener("fetch", function (e) {
  var req = e.request;
  if (req.method !== "GET") return;
  var url = new URL(req.url);
  var isFont = /fonts\.(googleapis|gstatic)\.com$/.test(url.hostname);
  if (url.origin !== location.origin && !isFont) return;
  /* 自己的檔案：先用網路取最新版，離線時用快取；字型：先用快取 */
  if (isFont) {
    e.respondWith(caches.match(req).then(function (hit) {
      return hit || fetch(req).then(function (res) { var copy = res.clone(); caches.open(VERSION).then(function (c) { c.put(req, copy); }); return res; });
    }));
    return;
  }
  e.respondWith(fetch(req).then(function (res) {
    if (res.ok) { var copy = res.clone(); caches.open(VERSION).then(function (c) { c.put(req, copy); }); }
    return res;
  }).catch(function () { return caches.match(req).then(function (hit) { return hit || caches.match("./index.html"); }); }));
});
