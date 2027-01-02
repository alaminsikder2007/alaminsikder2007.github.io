/* ALAMIN SIKDER portfolio — service worker (GitHub Pages root file).
   Upload this file next to index.html so the site installs as a PWA and
   keeps working offline after the first visit. */
var CACHE = "alamin-sikder-v2";
var CORE = [
 "./",
 "./index.html",
 "./assets/manifest.webmanifest",
 "./assets/logo.png",
 "./assets/favicon-192.png",
 "./assets/favicon.png",
 "./assets/icon-maskable-512.png",
 "./assets/hero-full.jpg",
 "./assets/profile.jpg",
 "./assets/app-logo.jpg",
 "./assets/app-icon.png"
];

self.addEventListener("install", function (event) {
 event.waitUntil(
  caches.open(CACHE).then(function (cache) { return cache.addAll(CORE); })
   .then(function () { return self.skipWaiting(); })
 );
});

self.addEventListener("activate", function (event) {
 event.waitUntil(
  caches.keys().then(function (keys) {
   return Promise.all(keys.map(function (key) {
    return key === CACHE ? null : caches.delete(key);
   }));
  }).then(function () { return self.clients.claim(); })
 );
});

self.addEventListener("fetch", function (event) {
 var req = event.request;
 if (req.method !== "GET") return;
 var url = new URL(req.url);
 if (url.origin !== self.location.origin) return; /* never cache counters/analytics */

 if (req.mode === "navigate") {
  /* Page: fresh from network first, cached copy when offline. */
  event.respondWith(
   fetch(req).then(function (res) {
    var copy = res.clone();
    caches.open(CACHE).then(function (cache) { cache.put("./index.html", copy); });
    return res;
   }).catch(function () {
    return caches.match("./index.html");
   })
  );
  return;
 }

 /* Assets (images, icons, manifest): cache first, then network + store. */
 event.respondWith(
  caches.match(req).then(function (hit) {
   if (hit) return hit;
   return fetch(req).then(function (res) {
    if (res && res.status === 200) {
     var copy = res.clone();
     caches.open(CACHE).then(function (cache) { cache.put(req, copy); });
    }
    return res;
   });
  })
 );
});
