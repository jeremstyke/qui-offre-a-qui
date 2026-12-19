// Qui offre à qui : service worker de l'appli installable (PWA), 19 déc 2026.
// Pages : réseau d'abord (toujours à jour), cache seulement sans connexion. Rien d'autre n'est intercepté.
const V = "qoaq-v1";
const COQUILLE = ["/"];
self.addEventListener("install", (e) => { e.waitUntil(caches.open(V).then((c) => c.addAll(COQUILLE)).then(() => self.skipWaiting())); });
self.addEventListener("activate", (e) => { e.waitUntil(caches.keys().then((k) => Promise.all(k.filter((x) => x !== V).map((x) => caches.delete(x)))).then(() => self.clients.claim())); });
self.addEventListener("fetch", (e) => {
  const r = e.request;
  if (r.method !== "GET" || r.mode !== "navigate" || new URL(r.url).origin !== self.location.origin) return;
  e.respondWith(fetch(r).then((res) => {
    if (res.ok && new URL(r.url).pathname === "/") { const c = res.clone(); caches.open(V).then((x) => x.put("/", c)); }
    return res;
  }).catch(() => caches.match("/")));
});
