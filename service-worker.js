const CACHE_NAME = "pustakaku-v15";
const APP_SHELL = [
  "./", "./index.html", "./login.html", "./register.html", "./crud.html", "./profile.html",
  "./css/style.css", "./js/app.js", "./js/api.js", "./js/auth-page.js",
  "./js/auth-service.js", "./js/crud.js", "./js/profile.js", "./js/firebase-config.js",
  "./js/firebase-service.js", "./js/ui.js", "./js/user-menu.js", "./js/utils.js",
  "./manifest.json", "./data/books.json", "./icons/icon.svg",
  "./assets/covers/teknologi.svg", "./assets/covers/novel.svg",
  "./assets/covers/sejarah.svg", "./assets/covers/pendidikan.svg",
  "./assets/covers/pengembangan-diri.svg", "./assets/covers/manajemen.svg"
];

self.addEventListener("install", event => {
  event.waitUntil(caches.open(CACHE_NAME).then(cache => cache.addAll(APP_SHELL)));
  self.skipWaiting();
});

self.addEventListener("activate", event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(key => key !== CACHE_NAME).map(key => caches.delete(key)))));
  self.clients.claim();
});

self.addEventListener("fetch", event => {
  if (event.request.method !== "GET") return;
  const requestUrl = new URL(event.request.url);
  if (requestUrl.pathname.endsWith("/data/books.json")) {
    event.respondWith(fetch(event.request, { cache: "no-store" }));
    return;
  }
  event.respondWith(
    fetch(event.request)
      .then(response => {
        const copy = response.clone();
        caches.open(CACHE_NAME).then(cache => cache.put(event.request, copy));
        return response;
      })
      .catch(() => caches.match(event.request).then(cached => {
        if (cached) return cached;
        if (event.request.mode === "navigate") return caches.match("./index.html");
        return Response.error();
      }))
  );
});
