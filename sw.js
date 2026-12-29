// Offline support for Udhar Tracker. It caches app files only; your data stays in localStorage.
const CACHE = "udhar-v1";
const PAGE = new URL(self.location).searchParams.get("page") || "./";
const FONTS = ["https://fonts.googleapis.com", "https://fonts.gstatic.com"];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(async c => {
    await c.add(PAGE);
    await c.add("./udhar-tracker-icon.svg").catch(() => { }); // optional
  }).then(() => self.skipWaiting()));
});

self.addEventListener("activate", e => e.waitUntil(self.clients.claim()));

// Network first, so updates arrive when online; saved copy when offline.
self.addEventListener("fetch", e => {
  const url = new URL(e.request.url);
  if (e.request.method !== "GET" || (url.origin !== self.location.origin && !FONTS.includes(url.origin))) return;
  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    try {
      const res = await fetch(e.request);
      if (res.ok || res.type === "opaque") e.waitUntil(cache.put(e.request, res.clone()));
      return res;
    } catch (err) {
      const hit = await cache.match(e.request, { ignoreSearch: e.request.mode === "navigate" });
      if (hit) return hit;
      throw err;
    }
  })());
});
