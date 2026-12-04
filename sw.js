// 한 번 받은 파일은 저장해 두고(오프라인), 인터넷이 되면 뒤에서 새 버전으로 갱신
const CACHE = "g7-2026-12-05d";
self.addEventListener("install", e => { self.skipWaiting(); e.waitUntil(caches.open(CACHE).then(c => c.addAll(["./","index.html","psat/","gichul/","manifest.webmanifest","icon-192.png"]))); });
self.addEventListener("activate", e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET" || new URL(e.request.url).origin !== location.origin) return;
  // 화면(HTML)은 인터넷이 되면 항상 새 버전 먼저, 안 되면 저장본
  if (e.request.mode === "navigate"){
    e.respondWith(caches.open(CACHE).then(c => fetch(e.request, {cache: "no-cache"}).then(r => { if (r.ok) c.put(e.request, r.clone()); return r; })
      .catch(() => c.match(e.request, {ignoreSearch: true}))));
    return;
  }
  e.respondWith(caches.open(CACHE).then(async c => {
    const hit = await c.match(e.request, {ignoreSearch: e.request.url.includes("/packs/")});
    const net = fetch(e.request).then(r => { if (r.ok) c.put(e.request, r.clone()); return r; }).catch(() => hit);
    return hit || net;
  }));
});
