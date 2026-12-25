/* كاش الصور والخطوط: أول زيارة بتحمل، والزيارات اللي بعدها بتفتح من الجهاز */
/* لو نزل تحديث للصور، غيّر رقم النسخة هنا */

const PD_CACHE = "pd-trial-v1";

const PD_ASSETS = [
    "./",
    "./index.html",
    "./app.js",
    "./data.js"
];

self.addEventListener("install", function (event) {
    self.skipWaiting();
    event.waitUntil(
        caches.open(PD_CACHE).then(function (cache) {
            return cache.addAll(PD_ASSETS).catch(function () {});
        })
    );
});

self.addEventListener("activate", function (event) {
    event.waitUntil(
        caches.keys().then(function (keys) {
            return Promise.all(
                keys.map(function (key) {
                    if (key !== PD_CACHE) return caches.delete(key);
                })
            );
        }).then(function () { return self.clients.claim(); })
    );
});

self.addEventListener("fetch", function (event) {
    const request = event.request;

    if (request.method !== "GET") return;

    const url = new URL(request.url);

    /* مفيش تدخل في طلبات قاعدة البيانات */
    if (url.origin !== location.origin) return;

    const dest = request.destination;

    /* الصور والخطوط: من الكاش الأول */
    if (dest === "image" || dest === "font") {
        event.respondWith(
            caches.match(request).then(function (hit) {
                if (hit) return hit;
                return fetch(request).then(function (response) {
                    if (response && response.ok) {
                        const copy = response.clone();
                        caches.open(PD_CACHE).then(function (c) { c.put(request, copy); });
                    }
                    return response;
                }).catch(function () { return hit; });
            })
        );
        return;
    }

    /* الصفحة نفسها: من الشبكة الأول، ولو النت قطع نستخدم الكاش */
    if (request.mode === "navigate") {
        event.respondWith(
            fetch(request).then(function (response) {
                const copy = response.clone();
                caches.open(PD_CACHE).then(function (c) { c.put(request, copy); });
                return response;
            }).catch(function () {
                return caches.match(request).then(function (hit) {
                    return hit || caches.match("./index.html");
                });
            })
        );
        return;
    }

    /* الستايل والسكربت: من الكاش مع تحديث في الخلفية */
    if (dest === "script" || dest === "style") {
        event.respondWith(
            caches.match(request).then(function (hit) {
                const network = fetch(request).then(function (response) {
                    if (response && response.ok) {
                        const copy = response.clone();
                        caches.open(PD_CACHE).then(function (c) { c.put(request, copy); });
                    }
                    return response;
                }).catch(function () { return hit; });
                return hit || network;
            })
        );
    }
});
