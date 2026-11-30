const CACHE = "pinturas-v2";
const ARCHIVOS = ["./", "./index.html"];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ARCHIVOS)));
  self.skipWaiting();
});

self.addEventListener("activate", e => {
  e.waitUntil(
    caches.keys()
      .then(ks => Promise.all(ks.filter(k => k!== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

// Con conexión: carga la versión más reciente y la guarda.
// Sin conexión: usa la copia guardada.
self.addEventListener("fetch", e => {
  if (e.request.method!== "GET") return;
  if (new URL(e.request.url).origin!== location.origin) return;
  e.respondWith(
    fetch(e.request, { cache: "no-store" })
      .then(r => {
        const copia = r.clone();
        caches.open(CACHE).then(c => c.put(e.request, copia));
        return r;
      })
      .catch(() => caches.match(e.request).then(r => r || caches.match("./index.html")))
  );
});
