// Change the version with every release. The browser then loads all files again.
const PREFIX = "offline-tasks-";
const VERSION = `${PREFIX}v1`;

const FILES = [
    "index.html",
    "style.css",
    "main.js",
    "tasks.js",
    "storage.js",
    "offline.js",
    "app.webmanifest",
    "icon-192.png",
    "icon-512.png"
];

self.addEventListener("install", (event) => {
    event.waitUntil((async () => {
        const cache = await caches.open(VERSION);
        // "reload" goes past the normal browser cache, so no old file is stored.
        await cache.addAll(FILES.map((file) => new Request(file, { cache: "reload" })));
    })());
});

self.addEventListener("activate", (event) => {
    event.waitUntil((async () => {
        for (const name of await caches.keys()) {
            if (name.startsWith(PREFIX) && name !== VERSION) await caches.delete(name);
        }
    })());
});

self.addEventListener("message", (event) => {
    if (event.data === "use-new-version") self.skipWaiting();
});

self.addEventListener("fetch", (event) => {
    const { request } = event;
    if (request.method !== "GET") return;

    event.respondWith((async () => {
        const cache = await caches.open(VERSION);
        // The page is the same for every address, such as ?show=open.
        const saved = request.mode === "navigate"
            ? await cache.match("index.html")
            : await cache.match(request);
        return saved ?? fetch(request);
    })());
});
