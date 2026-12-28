// English Hub — 앱 시작점. 화면 모듈을 불러오면 각 모듈이 라우터에 자신을 등록한다.
import { db, save, emit, on } from "./core/store.js";
import { $, icon, hydrateIcons } from "./core/dom.js";
import { start } from "./core/router.js";
import { health } from "./core/api.js";
import { applyTheme } from "./core/ui.js";
import { renderProfile, checkBadges } from "./core/progress.js";
import { installChartTips } from "./core/charts.js";
import "./views/home.js";
import "./views/words.js";
import "./views/toeic.js";
import "./views/speaking.js";
import "./views/reading.js";
import "./views/records.js";
import "./views/settings.js";
import "./views/lookup.js";

applyTheme(db.settings.theme);
hydrateIcons();
save(); // 새로 생긴 기본값 저장
renderProfile();
installChartTips();
on("activity", renderProfile);
start();
emit("words"); // 사이드바의 복습 개수 표시
checkBadges();

// AI 키가 없으면 안내 배너
health().then((h) => {
  if (h.ai_ready) return;
  const b = $("#aiBanner");
  b.innerHTML = `${icon("alert")}<div><b>${h.ok ? "Gemini API 키가 설정되지 않았어요." : "서버에 연결할 수 없어요."}</b>
    ${h.ok ? "AI 기능을 쓰려면 <a href=\"https://aistudio.google.com/apikey\" target=\"_blank\" rel=\"noopener\">Google AI Studio</a>에서 무료 키를 만들어 환경 변수 <code>GEMINI_API_KEY</code>에 넣고 서버를 다시 시작하세요. (README 참고)"
      : "<code>start.bat</code>으로 서버를 실행했는지 확인하세요."}</div>`;
  b.classList.remove("hidden");
});
