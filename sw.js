// 한 번 받은 파일은 저장해 두고(오프라인), 인터넷이 되면 뒤에서 새 버전으로 갱신
const CACHE = "g7-2026-12-05p";
self.addEventListener("install", e => { self.skipWaiting(); e.waitUntil(caches.open(CACHE).then(c => c.addAll(["./","index.html","psat/","gichul/","gtelp/","manifest.webmanifest","icon-192.png"]))); });
self.addEventListener("activate", e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE && !k.startsWith("g7-packs")).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET" || new URL(e.request.url).origin !== location.origin) return;
  // 화면(HTML)은 인터넷이 되면 항상 새 버전 먼저, 안 되면 저장본
  if (e.request.mode === "navigate"){
    e.respondWith(caches.open(CACHE).then(c => fetch(e.request, {cache: "no-cache"}).then(r => { if (r.ok) c.put(e.request, r.clone()); return r; })
      .catch(() => c.match(e.request, {ignoreSearch: true}))));
    return;
  }
  // 문제 이미지 묶음: 버전과 상관없이 오래 보관(한 번 받으면 다시 안 받음)
  if (e.request.url.includes("/packs/")){
    e.respondWith(caches.open("g7-packs-1").then(async c => { const hit = await c.match(e.request, {ignoreSearch: true}); if (hit) return hit;
      const r = await fetch(e.request); if (r.ok) c.put(e.request, r.clone()); return r; }));
    return;
  }
  e.respondWith(caches.open(CACHE).then(async c => {
    const hit = await c.match(e.request, {ignoreSearch: e.request.url.includes("/packs/")});
    const net = fetch(e.request).then(r => { if (r.ok) c.put(e.request, r.clone()); return r; }).catch(() => hit);
    return hit || net;
  }));
});
