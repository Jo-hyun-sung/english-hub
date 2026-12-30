// English Hub 서비스 워커
// - 화면 파일(HTML·CSS·JS·아이콘)은 "네트워크 우선, 실패하면 캐시"로 내보내 항상 최신을 쓰되 오프라인에서도 열리게 한다.
// - 주소는 모두 이 파일의 위치를 기준으로 쓴다. 사이트 맨 위(/)에서도, GitHub Pages의 /english-hub/ 아래에서도 같은 파일을 쓴다.
// - /api 요청은 AI 응답이라 절대 캐시하지 않는다.
const CACHE = "english-hub-v3.13";
const SHELL = ["./", "static/css/app.css", "static/css/views.css", "static/js/main.js", "manifest.webmanifest", "static/icons/icon-192.png"];

self.addEventListener("install", (e) => {
  // reload: 브라우저 캐시에 남은 옛 파일을 담지 않고 서버에서 새로 받는다. 브라우저 캐시도 함께 새 파일로 바뀐다
  const fresh = SHELL.map((u) => new Request(u, { cache: "reload" }));
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(fresh)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith("english-hub-") && k !== CACHE && k !== STATE_CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener("fetch", (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== "GET" || url.pathname.startsWith("/api/")) return;
  const sameOrigin = url.origin === self.location.origin;
  const isFont = url.hostname === "cdn.jsdelivr.net";
  if (!sameOrigin && !isFont) return;
  if (url.pathname.includes("static/audio/")) return; // 듣기 음성은 용량이 커서 담아 두지 않는다. 오프라인에서는 브라우저 음성으로 읽는다

  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    // 웹폰트는 바뀌지 않으니 캐시 우선
    if (isFont) {
      const hit = await cache.match(e.request);
      if (hit) return hit;
    }
    try {
      // no-cache: 브라우저 캐시에 남은 옛 파일을 그냥 쓰지 않고, 바뀌었는지 서버에 확인한다
      const res = await fetch(e.request, sameOrigin ? { cache: "no-cache" } : {});
      if (res.ok && (sameOrigin || res.type === "cors")) cache.put(e.request, res.clone());
      return res;
    } catch {
      const hit = await cache.match(e.request, { ignoreSearch: true });
      if (hit) return hit;
      if (e.request.mode === "navigate") return cache.match("./");
      throw new Error("offline");
    }
  })());
});

// ---------------------------------------------------------------------------
// 🔔 학습 알림 (설치한 앱의 Periodic Background Sync). 상태는 페이지가 Cache Storage에 복사해 둔다.
// ---------------------------------------------------------------------------
const STATE_CACHE = "english-hub-state";
const STATE_URL = "/__remind-state";
const localDay = (d = new Date()) => d.toLocaleDateString("sv-SE");

async function remindIfNeeded() {
  const cache = await caches.open(STATE_CACHE);
  const res = await cache.match(STATE_URL);
  if (!res) return;
  const st = await res.json();
  const now = new Date(), day = localDay(now);
  const [h, m] = (st.time || "20:00").split(":").map(Number);
  if (!st.on || st.last === day || st.studied === day || now.getHours() * 60 + now.getMinutes() < h * 60 + m) return;
  await self.registration.showNotification(st.title || "English Hub", {
    body: st.body || "오늘 공부를 아직 안 했어요.", tag: "study-reminder",
    icon: "static/icons/icon-192.png", badge: "static/icons/icon-192.png", data: { url: "./#/home" },
  });
  st.last = day;
  await cache.put(STATE_URL, new Response(JSON.stringify(st), { headers: { "Content-Type": "application/json" } }));
}

self.addEventListener("periodicsync", (e) => {
  if (e.tag === "study-reminder") e.waitUntil(remindIfNeeded());
});

self.addEventListener("notificationclick", (e) => {
  e.notification.close();
  const url = e.notification.data?.url || "./";
  e.waitUntil((async () => {
    const wins = await self.clients.matchAll({ type: "window", includeUncontrolled: true });
    const win = wins.find((w) => w.url.startsWith(self.registration.scope));
    if (win) { await win.focus(); return win.navigate(url).catch(() => {}); }
    return self.clients.openWindow(url);
  })());
});
