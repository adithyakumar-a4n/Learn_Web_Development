const VERSION = "offline-page-v1";
const FILES = ["./", "index.html", "main.js", "app.webmanifest"];

self.addEventListener("install", (event) => {
    event.waitUntil(caches.open(VERSION).then((cache) => cache.addAll(FILES)));
});

self.addEventListener("activate", (event) => {
    event.waitUntil((async () => {
        for (const name of await caches.keys()) {
            if (name.startsWith("offline-page-") && name !== VERSION) await caches.delete(name);
        }
    })());
});

self.addEventListener("fetch", (event) => {
    if (event.request.method !== "GET") return;

    event.respondWith((async () => {
        const saved = await caches.match(event.request);
        return saved ?? fetch(event.request);
    })());
});
