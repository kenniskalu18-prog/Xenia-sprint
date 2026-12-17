// Service worker: installable app + friendly offline page. It never caches lessons, answers or scores,
// so students always see current content. Only the offline page, its styles and the mascot are stored.
const CACHE = "xenia-offline-v2";
async function precache() {
  const c = await caches.open(CACHE);
  const res = await fetch("/offline", { cache: "reload" });
  const html = await res.clone().text();
  await c.put("/offline", res);
  const assets = new Set(["/mascot/encourage.webp"]);
  for (const m of html.matchAll(/\/_next\/static\/[^"'\\\s)]+\.(?:css|js|woff2)/g)) assets.add(m[0]);
  await Promise.all([...assets].map((a) => c.add(a).catch(() => {})));
}
self.addEventListener("install", (e) => e.waitUntil(precache().catch(() => {}).then(() => self.skipWaiting())));
self.addEventListener("activate", (e) => e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener("fetch", (e) => {
  const r = e.request;
  if (r.method !== "GET") return;
  const u = new URL(r.url);
  if (r.mode === "navigate") e.respondWith(fetch(r).catch(() => caches.match("/offline")));
  else if (u.origin === location.origin && (u.pathname.startsWith("/_next/static/") || u.pathname.startsWith("/mascot/"))) {
    e.respondWith(caches.match(r).then((hit) => hit || fetch(r)));
  }
});

// Push reminders
self.addEventListener("push", (e) => {
  let d = {};
  try { d = e.data ? e.data.json() : {}; } catch {}
  e.waitUntil(self.registration.showNotification(d.title || "Xenia Sprint", { body: d.body || "", icon: "/icons/icon-192.png", badge: "/icons/favicon-64.png", data: { url: d.url || "/learn" }, tag: "daily" }));
});
self.addEventListener("notificationclick", (e) => {
  e.notification.close();
  const url = (e.notification.data && e.notification.data.url) || "/learn";
  e.waitUntil(self.clients.matchAll({ type: "window", includeUninstalled: false }).then((cs) => { for (const c of cs) { if ("focus" in c) { c.navigate(url); return c.focus(); } } return self.clients.openWindow(url); }));
});
