// Keeps a copy of the tracker in the browser so it opens without internet.
const CACHE = "oscp-tracker-v1";

self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(CACHE).then((cache) => cache.add("./")));
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(self.clients.claim());
});

// Try the network first so updates show up, then fall back to the saved copy.
self.addEventListener("fetch", (event) => {
  if (event.request.mode !== "navigate") return;
  event.respondWith(
    fetch(event.request)
      .then((response) => {
        if (response.ok) {
          const copy = response.clone();
          event.waitUntil(caches.open(CACHE).then((cache) => cache.put("./", copy)));
        }
        return response;
      })
      .catch(() => caches.match("./"))
  );
});
