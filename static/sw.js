// English Hub 서비스 워커
// - 화면 파일(HTML·CSS·JS·아이콘)은 "네트워크 우선, 실패하면 캐시"로 내보내 항상 최신을 쓰되 오프라인에서도 열리게 한다.
// - /api 요청은 AI 응답이라 절대 캐시하지 않는다.
const CACHE = "english-hub-v3.1";
const SHELL = ["/", "/static/css/app.css", "/static/css/views.css", "/static/js/main.js", "/manifest.webmanifest", "/static/icons/icon-192.png"];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener("fetch", (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== "GET" || url.pathname.startsWith("/api/")) return;
  const sameOrigin = url.origin === self.location.origin;
  const isFont = url.hostname === "cdn.jsdelivr.net";
  if (!sameOrigin && !isFont) return;

  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    // 웹폰트는 바뀌지 않으니 캐시 우선
    if (isFont) {
      const hit = await cache.match(e.request);
      if (hit) return hit;
    }
    try {
      const res = await fetch(e.request);
      if (res.ok && (sameOrigin || res.type === "cors")) cache.put(e.request, res.clone());
      return res;
    } catch {
      const hit = await cache.match(e.request, { ignoreSearch: true });
      if (hit) return hit;
      if (e.request.mode === "navigate") return cache.match("/");
      throw new Error("offline");
    }
  })());
});
