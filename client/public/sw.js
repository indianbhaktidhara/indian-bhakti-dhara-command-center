const CACHE_PREFIX = "bhakti-studio-shell-";
const CACHE_NAME = `${CACHE_PREFIX}v2`;
const BASE_URL = self.registration.scope;
const APP_URL = new URL("./", BASE_URL).href;
const APP_SHELL = [
  APP_URL,
  new URL("manifest.webmanifest", BASE_URL).href,
  new URL("icons/icon.svg", BASE_URL).href,
  new URL("icons/icon-180.png", BASE_URL).href,
  new URL("icons/icon-192.png", BASE_URL).href,
  new URL("icons/icon-512.png", BASE_URL).href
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
        .filter(key => key.startsWith(CACHE_PREFIX) && key !== CACHE_NAME)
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
            await caches.open(CACHE_NAME).then(cache => cache.put(APP_URL, response.clone()));
          }
          return response;
        })
        .catch(async () => (await caches.match(APP_URL)) || (await caches.match(new URL("index.html", BASE_URL).href)) || Response.error())
    );
    return;
  }

  if (["script", "style", "image", "font"].includes(request.destination)) {
    event.respondWith(
      fetch(request).then(async response => {
        if (response.ok) await caches.open(CACHE_NAME).then(cache => cache.put(request, response.clone()));
        return response;
      }).catch(async () => (await caches.match(request)) || Response.error())
    );
  }
});
