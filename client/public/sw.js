const CACHE_NAME = "bhakti-studio-shell-v1";
const APP_SHELL = [
  "./",
  "./manifest.webmanifest",
  "./icons/icon.svg",
  "./icons/icon-180.png",
  "./icons/icon-192.png",
  "./icons/icon-512.png"
];

self.addEventListener("install", event => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => cache.addAll(APP_SHELL))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys
        .filter(key => key.startsWith("bhakti-studio-shell-") && key !== CACHE_NAME)
        .map(key => caches.delete(key))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("message", event => {
  if (event.data?.type !== "PRECACHE_SHELL" || !Array.isArray(event.data.assetUrls)) return;
  const safeUrls = event.data.assetUrls.filter(url => {
    if (typeof url !== "string") return false;
    const parsed = new URL(url, self.location.origin);
    return parsed.origin === self.location.origin && parsed.pathname !== "/api" && !parsed.pathname.startsWith("/api/");
  });
  event.waitUntil(caches.open(CACHE_NAME).then(cache => cache.addAll([...new Set([...APP_SHELL, ...safeUrls])])));
});

self.addEventListener("fetch", event => {
  const request = event.request;
  const url = new URL(request.url);
  if (request.method !== "GET" || url.origin !== self.location.origin || url.pathname === "/api" || url.pathname.startsWith("/api/")) return;

  if (request.mode === "navigate") {
    event.respondWith(
      fetch(request)
        .then(async response => {
          if (response.ok) {
            await caches.open(CACHE_NAME).then(cache => cache.put("./", response.clone()));
          }
          return response;
        })
        .catch(async () => (await caches.match("./")) || (await caches.match("./index.html")) || Response.error())
    );
    return;
  }

  if (["script", "style", "image", "font"].includes(request.destination)) {
    event.respondWith(
      caches.match(request).then(cached => cached || fetch(request).then(async response => {
        if (response.ok) {
          await caches.open(CACHE_NAME).then(cache => cache.put(request, response.clone()));
        }
        return response;
      }))
    );
  }
});
