/* Perfect Design admin — service worker
   بيكاش الـ shell بس (الصفحة + المانيفست + الأيقونات).
   ممنوع يعمل precache للجذر / أو لمجلد images/ (فيه صور خام تقيلة). */
const CACHE = "pd-admin-shell-v1";
const SHELL = ["./", "./index.html", "./manifest.webmanifest", "./icons/icon-192.png", "./icons/icon-512.png"];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", e => {
  e.waitUntil(
    caches.keys()
      .then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", e => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  const sameOrigin = url.origin === location.origin;
  const inScope = sameOrigin && url.pathname.indexOf(location.pathname.replace(/sw\.js$/, "")) === 0;
  const isShell = inScope && !/\.(webp|jpg|jpeg|png|avif|gif)$/i.test(url.pathname);
  if (!isShell) return;                      /* الصور وباقي الطلبات: من الشبكة زي ما هي */
  e.respondWith(
    fetch(req)
      .then(r => {
        const copy = r.clone();
        caches.open(CACHE).then(c => c.put(req, copy)).catch(() => {});
        return r;
      })
      .catch(() => caches.match(req).then(m => m || caches.match("./index.html")))
  );
});

/* الإشعارات — تُستخدم في مرحلة الإشعارات */
self.addEventListener("push", e => {
  let d = { title: "Perfect Design", body: "فيه جديد على الموقع", url: "./index.html#/reviews" };
  try { if (e.data) d = Object.assign(d, e.data.json()); } catch (err) {}
  e.waitUntil(self.registration.showNotification(d.title, {
    body: d.body, icon: "./icons/icon-192.png", badge: "./icons/icon-192.png",
    data: { url: d.url }, vibrate: [80, 40, 80]
  }));
});

self.addEventListener("notificationclick", e => {
  e.notification.close();
  const target = (e.notification.data && e.notification.data.url) || "./index.html";
  e.waitUntil(self.clients.matchAll({ type: "window", includeUncontrolled: true }).then(list => {
    const adminBase = new URL("./", self.location.href).href;
    for (const c of list) { if (c.url.indexOf(adminBase) === 0) return c.focus(); }
    return self.clients.openWindow(target);
  }));
});
