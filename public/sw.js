// Service worker: installable app + offline practice. Pages, scripts, pictures and downloaded books are kept for offline use;
// scores, XP and the map always go to the network. Lessons and questions for offline practice live in IndexedDB (lib/offline.ts).
const CACHE = "xenia-offline-v18", PAGES = "xs-pages-v1", MEDIA = "xs-media-v1";
const FILES = "xs-files-v1", CHUNKS = "xs-chunks-v1";
// Scripts, styles and fonts live in a cache that survives version bumps: saved pages keep pointing at the hashed files they were built with.
const ASSETS = "xs-assets-v1";
// Saves the styles, scripts and pictures a page uses, so a saved page never opens bare offline.
async function warmAssets(html) {
  const a = await caches.open(ASSETS), m = await caches.open(MEDIA), st = new Set(), md = new Set();
  for (const x of html.matchAll(/\/_next\/static\/[^"'\\\s)]+\.(?:css|js|woff2)/g)) st.add(x[0]);
  for (const x of html.matchAll(/\/(?:mascot|icons)\/[^"'\\\s)]+\.(?:png|webp|jpg|svg)/g)) st.add(x[0]);
  for (const x of html.matchAll(/\/media\/[A-Za-z0-9_-]+/g)) md.add(x[0]);
  await Promise.all([...st].map(async (u) => { if (!(await a.match(u))) await a.add(u).catch(() => {}); }));
  await Promise.all([...md].slice(0, 80).map(async (u) => { if (!(await m.match(u))) await m.add(u).catch(() => {}); }));
  const ks = await a.keys(); if (ks.length > 700) for (const k of ks.slice(0, ks.length - 600)) await a.delete(k);
}
async function warmPage(path) {
  const res = await fetch(path, { cache: "reload", credentials: "same-origin" });
  if (!res.ok || res.redirected) return;
  const c = await caches.open(PAGES); await c.put(path, res.clone());
  await warmAssets(await res.text());
}
async function precache() {
  const c = await caches.open(CACHE);
  const html = "";
  // Every Blitz picture and character, so none shows as a broken box with data off.
  const assets = new Set("back celebrate cheer congrats cool doctor encourage grad heart hero jog laptop pack point shield sleep sprint study welcome".split(" ").map((n) => `/mascot/${n}.webp`)
    .concat("beaker blitz capsule cranio femo flexo germina heartley helix lungo mito nephra neura optic scopey stetho".split(" ").map((n) => `/mascot/chars/${n}.webp`)));
  for (const m of html.matchAll(/\/_next\/static\/[^"'\\\s)]+\.(?:css|js|woff2)/g)) assets.add(m[0]);
  ["practice", "exam", "friends", "own"].forEach((n) => assets.add(`/quiz/${n}.webp`));
  const ac = await caches.open(ASSETS);
  await Promise.all([...assets].map((a) => ac.add(a).catch(() => {})));
}
self.addEventListener("install", (e) => e.waitUntil(precache().catch(() => {}).then(() => self.skipWaiting())));
self.addEventListener("activate", (e) => e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => ![CACHE, FILES, CHUNKS, PAGES, MEDIA, ASSETS].includes(k)).map((k) => caches.delete(k)))).then(() => self.clients.claim())));
const keepPage = (p) => p === "/library" || p.startsWith("/library/") || p.startsWith("/view/");
async function cacheFirst(r, name) {
  const c = await caches.open(name); const hit = await c.match(r, { ignoreVary: true });
  if (hit) return hit;
  const res = await fetch(r);
  if (res.ok && res.status === 200) c.put(r, res.clone()).catch(() => {});
  return res;
}
const SHELL = '<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><meta name="theme-color" content="#FFC800"><title>Xenia Sprint</title><style>html,body{margin:0;height:100%;background:#FFC800}body{display:grid;place-items:center;font-family:system-ui,-apple-system,sans-serif;color:#111;text-align:center}img{width:150px;height:auto;animation:b .9s ease-in-out infinite alternate}@keyframes b{to{transform:translateY(-8px)}}h1{margin:10px 0 4px;font-size:34px;font-weight:900;letter-spacing:-1px}p{margin:0;font-weight:700;opacity:.75;min-height:1.4em}</style></head><body><div><img src="/mascot/sprint.webp" alt=""><h1>Xenia Sprint</h1><p id="m">Connecting</p></div><script>var m=document.getElementById("m"),n=0;function go(){if(!navigator.onLine){m.textContent="No internet connection. Waiting to reconnect";return setTimeout(go,2000)}m.textContent=n++>1?"Slow connection. Still trying":"Connecting";var c=new AbortController(),t=setTimeout(function(){c.abort()},20000);fetch(location.href,{cache:"no-store",signal:c.signal}).then(function(r){clearTimeout(t);if(r.status<500)location.replace(location.href);else setTimeout(go,3000)}).catch(function(){clearTimeout(t);m.textContent="Slow connection. Still trying";setTimeout(go,3000)})}addEventListener("online",go);go();<\/script></body></html>';
const NOCONN = '<!doctype html><meta name="viewport" content="width=device-width,initial-scale=1"><title>No connection</title><body style="margin:0;min-height:100dvh;display:grid;place-items:center;background:#000;color:#fff;font-family:system-ui,sans-serif;text-align:center"><div style="padding:24px"><p style="font-size:20px;font-weight:800;margin:0 0 8px">No internet connection</p><p style="color:#aaa;margin:0 0 20px">Check your data or Wi-Fi, then try again.</p><button onclick="location.reload()" style="background:#FFC800;color:#000;font-weight:800;border:0;border-radius:14px;padding:14px 28px;font-size:16px">Try again</button></div>';
self.addEventListener("fetch", (e) => {
  const r = e.request;
  if (r.method !== "GET") return;
  const u = new URL(r.url);
  if (r.mode === "navigate") {
    e.respondWith((async () => {
      // Only when the app is first opened: never leave a blank screen. If the page has not started in 2.5 seconds, show the Xenia Sprint screen and keep trying behind it.
      // Anything else (a reload or jump while someone is using the app) is never covered, so a quiz is not interrupted.
      const real = fetch(r).catch(async () => { await new Promise((ok) => setTimeout(ok, 900)); return fetch(r); });
      if (r.referrer) {
        try { return await real; } catch {
          return new Response(NOCONN, { status: 503, headers: { "Content-Type": "text/html; charset=utf-8" } });
        }
      }
      const late = new Promise((ok) => setTimeout(() => ok(null), 2500));
      let res = null;
      try { res = await Promise.race([real, late]); } catch { res = null; }
      if (res) return res;
      real.catch(() => {});
      return new Response(SHELL, { status: 200, headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store" } });
    })());
  } else if (u.origin === location.origin && (u.pathname.startsWith("/_next/static/") || u.pathname.startsWith("/mascot/") || u.pathname.startsWith("/icons/") || u.pathname.startsWith("/quiz/") || u.pathname === "/og-mascot/invite-bg.png")) {
    e.respondWith(caches.match(r, { ignoreVary: true }).then((hit) => hit || cacheFirst(r, ASSETS)));
  } else if (u.origin === location.origin && u.pathname.startsWith("/media/")) {
    e.respondWith(cacheFirst(r, MEDIA).catch(() => Response.error()));
  }
});

// Push reminders
self.addEventListener("push", (e) => {
  let d = {};
  try { d = e.data ? e.data.json() : {}; } catch {}
  e.waitUntil(self.clients.matchAll({ type: "window", includeUncontrolled: true }).then((cs) => {
    if (d.tag !== "daily" && cs.some((c) => c.visibilityState === "visible")) return;   // the app is open: it shows its own banner
    return self.registration.showNotification(d.title || "Xenia Sprint", { body: d.body || "", icon: "/icons/icon-192.png", badge: "/icons/favicon-64.png", data: { url: d.url || "/learn" }, tag: d.tag || ("n-" + Date.now()) });
  }));
});
self.addEventListener("notificationclick", (e) => {
  e.notification.close();
  const url = (e.notification.data && e.notification.data.url) || "/learn";
  e.waitUntil(self.clients.matchAll({ type: "window", includeUninstalled: false }).then((cs) => { for (const c of cs) { if ("focus" in c) { c.navigate(url); return c.focus(); } } return self.clients.openWindow(url); }));
});

// Book downloads run here, not in the page, so they carry on when the reader is closed or the learner changes tab.
// Large files come in parallel 4 MB pieces; every finished piece is kept, so an interrupted download resumes.
const lastP = new Map();
const jobs = new Map();
async function tell(msg) { const cs = await self.clients.matchAll({ includeUncontrolled: true }); cs.forEach((c) => c.postMessage(msg)); }
async function fetchPiece(url, a, b) {
  for (let t = 0; t < 4; t++) {
    try { const r = await fetch(url, { headers: { Range: `bytes=${a}-${b}` } }); if (r.status === 206) { const bl = await r.blob(); if (bl.size === b - a + 1) return bl; } else if (r.body) r.body.cancel().catch(() => {}); } catch { /* retry */ }
    await new Promise((ok) => setTimeout(ok, 600 * (t + 1)));
  }
  throw new Error("piece");
}
function prog(id, loaded, total) { const m = { type: "progress", id, loaded, total }; lastP.set(id, m); tell(m); }
async function download(id) {
  const url = `/api/file/${id}`; const files = await caches.open(FILES);
  if (await files.match(url)) return;
  const probe = await fetch(url, { headers: { Range: "bytes=0-0" } });
  if (!probe.ok) throw new Error("status " + probe.status);
  const m = /\/(\d+)$/.exec(probe.headers.get("content-range") || ""); const total = probe.status === 206 && m ? Number(m[1]) : 0;
  if (probe.body) probe.body.cancel().catch(() => {});
  if (total > 60 * 1048576) throw new Error("too big to keep");   // huge books are streamed page by page instead; assembling them in memory made phones hang
  const type = { headers: { "Content-Type": "application/pdf" } };
  if (!total || total < 6 * 1048576) {
    const r = await fetch(url); if (!r.ok || !r.body) throw new Error("status " + r.status);
    const len = Number(r.headers.get("content-length")) || total; const rd = r.body.getReader(); const parts = []; let got = 0;
    for (;;) { const { done, value } = await rd.read(); if (done) break; parts.push(value); got += value.length; prog(id, got, len); }
    await files.put(url, new Response(new Blob(parts, { type: "application/pdf" }), type)); return;
  }
  const CH = 4 * 1048576, n = Math.ceil(total / CH), chunks = await caches.open(CHUNKS), key = (i) => `/__chunk/${id}/${i}`;
  let loaded = 0, next = 0;
  async function worker() {
    for (;;) {
      const i = next++; if (i >= n) return;
      const a = i * CH, b = Math.min(total, a + CH) - 1, k = key(i);
      const hit = await chunks.match(k);
      if (!hit) { const bl = await fetchPiece(url, a, b); await chunks.put(k, new Response(bl)); }
      loaded += b - a + 1; prog(id, loaded, total);
    }
  }
  await Promise.all([worker(), worker(), worker(), worker(), worker()]);
  const blobs = []; for (let i = 0; i < n; i++) blobs.push(await (await chunks.match(key(i))).blob());
  await files.put(url, new Response(new Blob(blobs, { type: "application/pdf" }), type));
  for (let i = 0; i < n; i++) await chunks.delete(key(i));
}
self.addEventListener("message", (e) => {
  const d = e.data; if (!d || d.type !== "get" || typeof d.id !== "string" || !/^[A-Za-z0-9_-]{6,80}$/.test(d.id)) return;
  if (!jobs.has(d.id)) jobs.set(d.id, download(d.id).then(() => tell({ type: "done", id: d.id }), () => tell({ type: "fail", id: d.id })).finally(() => jobs.delete(d.id)));
  else { const l = lastP.get(d.id); if (l && e.source) e.source.postMessage(l); }
  e.waitUntil(jobs.get(d.id));
});
