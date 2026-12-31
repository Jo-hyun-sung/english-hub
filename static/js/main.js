// English Hub — 앱 시작점. 화면 모듈을 불러오면 각 모듈이 라우터에 자신을 등록한다.
import { db, save, saveFailed, emit, on } from "./core/store.js";
import { $, icon, hydrateIcons } from "./core/dom.js";
import { start } from "./core/router.js";
import { aiStatus, serverHelp, warmUp } from "./core/api.js";
import { applyTheme } from "./core/ui.js";
import { renderProfile, checkBadges } from "./core/progress.js";
import { installChartTips } from "./core/charts.js";
import { startReminders } from "./core/remind.js";
import { startAutoSync } from "./core/sync.js";
import { exportData } from "./views/settings.js";
import { needsWelcome } from "./views/welcome.js";
import "./views/home.js";
import "./views/words.js";
import "./views/welcome.js";
import "./views/grammar.js";
import "./views/toeic.js";
import "./views/speaking.js";
import "./views/reading.js";
import "./views/records.js";
import "./views/settings.js";
import "./views/lookup.js";

applyTheme(db.settings.theme);
hydrateIcons();
const syncSaveBanner = () => $("#saveBanner").classList.toggle("hidden", !saveFailed());
on("savestate", syncSaveBanner);
$("#saveBackup").onclick = exportData;
save(); // 새로 생긴 기본값 저장
renderProfile();
installChartTips();
on("activity", renderProfile);
// 다른 탭에서 공부한 내용을 받아 왔을 때
on("sync", () => { applyTheme(db.settings.theme); renderProfile(); emit("words"); emit("toeic"); });
// 처음 온 사람은 시작 안내로 (주소에 다른 화면이 지정돼 있어도 첫 방문이면 안내부터)
if (needsWelcome()) location.hash = "#/welcome";
start();
emit("words"); // 사이드바의 복습 개수 표시
checkBadges();

// AI를 쓸 수 없으면 안내 배너. AI 연결 안내는 한 번 닫으면 다시 띄우지 않고, 서버 오류는 이번 접속 동안만 숨긴다
const CLOSED = "englishHub.aiBannerClosed";
async function syncAiBanner() {
  const st = await aiStatus(true);
  const b = $("#aiBanner");
  if (st.ready || (st.server ? localStorage : sessionStorage).getItem(CLOSED)) { b.classList.add("hidden"); return; }
  b.className = `alert ${st.server ? "alert-warn" : "alert-bad"}`;
  b.innerHTML = `${icon("alert")}<div class="grow"><b>${st.server ? "AI가 아직 연결되지 않았어요." : "서버에 연결할 수 없어요."}</b>
    ${st.server ? "토익 문제 은행(전 파트) · 모의고사 · 문법 레슨 · 필수 단어 · 복습은 지금 바로 쓸 수 있어요. 문제 생성 · 회화 · 첨삭은 <a href=\"#/settings\">설정 → AI 연결</a>에서 AI 키를 넣으면 열려요 (Gemini는 무료)."
      : serverHelp()}</div>
    <button class="icon-btn sm" id="aiBannerClose" title="닫기">${icon("x")}</button>`;
  $("#aiBannerClose").onclick = () => { (st.server ? localStorage : sessionStorage).setItem(CLOSED, "1"); b.classList.add("hidden"); };
}
// 첫 방문 안내 화면에서는 배너를 숨긴다 (안내 안에서 AI 연결을 따로 다룬다)
const markWelcome = () => document.body.classList.toggle("in-welcome", location.hash.startsWith("#/welcome"));
addEventListener("hashchange", markWelcome); markWelcome();
syncAiBanner();
on("ai", () => { sessionStorage.removeItem(CLOSED); localStorage.removeItem(CLOSED); syncAiBanner(); });

// AI 서버가 켜지기를 기다리는 동안
on("waking", (yes) => $("#wakeBanner").classList.toggle("hidden", !yes));
warmUp();
on("ai", warmUp);
startAutoSync();

// 오프라인 안내
const syncOnline = () => $("#offlineBanner").classList.toggle("hidden", navigator.onLine);
addEventListener("online", syncOnline);
addEventListener("offline", syncOnline);
syncOnline();

// 설치 버튼(설정 화면)에서 쓰도록 설치 요청 이벤트를 보관해 둔다
addEventListener("beforeinstallprompt", (e) => { e.preventDefault(); window.installPrompt = e; emit("installable"); });
addEventListener("appinstalled", () => { window.installPrompt = null; emit("installable"); });

// 앱 설치(PWA)와 오프라인 실행. 개발 중 캐시 문제를 피하려고 localhost에서도 네트워크 우선 전략을 쓴다.
if ("serviceWorker" in navigator && (location.protocol === "https:" || ["localhost", "127.0.0.1"].includes(location.hostname))) {
  navigator.serviceWorker.register("sw.js").then(startReminders).catch((e) => console.warn("서비스 워커 등록 실패", e));
}
