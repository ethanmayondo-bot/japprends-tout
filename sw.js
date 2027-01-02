// Hors connexion : l'application reste ouvrable sans internet. Les données Supabase ne sont jamais mises en cache ici.
const CACHE = "jat-v2";
const FICHIERS = ["./", "index.html", "manifest.webmanifest", "icon-192.png", "icon-512.png", "confidentialite.html", "lecons.json",
  "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2"];
self.addEventListener("install", function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) {
    return Promise.all(FICHIERS.map(function (f) { return c.add(f).catch(function () {}); }));
  }));
  self.skipWaiting();
});
self.addEventListener("activate", function (e) {
  e.waitUntil(caches.keys().then(function (k) {
    return Promise.all(k.filter(function (n) { return n !== CACHE; }).map(function (n) { return caches.delete(n); }));
  }));
  self.clients.claim();
});
// Réseau d'abord (pour recevoir les mises à jour), cache si pas de réseau.
self.addEventListener("fetch", function (e) {
  const u = new URL(e.request.url);
  if (e.request.method !== "GET" || (u.origin !== location.origin && u.hostname !== "cdn.jsdelivr.net")) return;
  e.respondWith(fetch(e.request).then(function (r) {
    if (r.ok || r.type === "opaque") { const copie = r.clone(); caches.open(CACHE).then(function (c) { c.put(e.request, copie); }); }
    return r;
  }).catch(function () {
    return caches.match(e.request, { ignoreSearch: true }).then(function (r) { return r || (e.request.mode === "navigate" ? caches.match("index.html") : Response.error()); });
  }));
});
