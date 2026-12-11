const CACHE_NAME = "ibd-visual-director-v1";
const BASE_URL = self.registration.scope;
const APP_URL = new URL("./", BASE_URL).href;

self.addEventListener("install", event => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => cache.addAll([
        APP_URL,
        new URL("manifest.webmanifest", BASE_URL).href,
        new URL("icon.svg", BASE_URL).href,
      ]))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys
        .filter(key => key.startsWith("ibd-visual-director-") && key !== CACHE_NAME)
        .map(key => caches.delete(key))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", event => {
  const request = event.request;
  const url = new URL(request.url);
  if (request.method !== "GET" || url.origin !== self.location.origin) return;

  if (request.mode === "navigate") {
    event.respondWith(
      fetch(request)
        .then(async response => {
          if (response.ok) await caches.open(CACHE_NAME).then(cache => cache.put(APP_URL, response.clone()));
          return response;
        })
        .catch(async () => (await caches.match(APP_URL)) || Response.error())
    );
    return;
  }

  if (["script", "style", "image", "font"].includes(request.destination)) {
    event.respondWith(
      fetch(request)
        .then(async response => {
          if (response.ok) await caches.open(CACHE_NAME).then(cache => cache.put(request, response.clone()));
          return response;
        })
        .catch(async () => (await caches.match(request)) || Response.error())
    );
  }
});
