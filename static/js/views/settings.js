// ⚙️ 설정: 학습량 · 음성 · 화면 · 데이터 백업 · 휴대폰 접속
import { db, save, replaceAll, KEY, today, LEVELS, on, emit } from "../core/store.js";
import { backupProblem } from "../core/backup.js";
import { levelInfo, nickname, renderProfile, NICK_MAX } from "../core/progress.js";
import { $, $$, esc, icon } from "../core/dom.js";
import { register } from "../core/router.js";
import { pageHead, segmented, toast, confirmDialog, applyTheme } from "../core/ui.js";
import { speakLines, VOICES, canListen, micAllowed } from "../core/speech.js";
import { hosted } from "../core/api.js";
import { renderAiConnect } from "./aiconnect.js";
import { renderSync } from "./syncpanel.js";
import { stopSync } from "../core/sync.js";
import { clearSession, clearReviews } from "./exam.js";
import { restartWelcome } from "./welcome.js";
import { remindSupported, enableReminder, disableReminder, showReminder, syncReminderState } from "../core/remind.js";

let sec;
register("settings", {
  title: "설정",
  init(el) { sec = el; },
  enter: render,
});
on("installable", () => sec?.classList.contains("active") && render());

const standalone = () => matchMedia("(display-mode: standalone)").matches || navigator.standalone;

export function exportData() {
  db.settings.lastBackup = Date.now();
  save();
  const blob = new Blob([JSON.stringify({ app: "english-hub", version: 3, exported: new Date().toISOString(), data: db }, null, 1)], { type: "application/json" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = `english-hub-backup-${today()}.json`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  toast("백업 파일을 내려받았어요. 클라우드 등 안전한 곳에 보관하세요", "good");
}

function importData(file) {
  const reader = new FileReader();
  reader.onload = async () => {
    let parsed;
    try { parsed = JSON.parse(reader.result); } catch { return toast("백업 파일을 읽을 수 없어요 (JSON이 아님)", "bad"); }
    const data = parsed?.app === "english-hub" ? parsed.data : parsed;
    if (!data || !data.words || !("days" in data)) return toast("English Hub 백업 파일이 아니에요", "bad");
    const problem = backupProblem(data);
    if (problem) return toast(`백업 파일이 손상돼서 불러올 수 없어요 (${problem}). 지금 기록은 그대로예요`, "bad");
    const when = parsed.exported ? new Date(parsed.exported).toLocaleString("ko-KR") : "알 수 없음";
    const ok = await confirmDialog({
      title: "백업을 불러올까요?",
      body: `${esc(when)}에 만든 백업(단어 ${data.words.length}개)으로 지금 기록을 바꿔요. 지금 기록은 사라지니 필요하면 먼저 백업하세요.`,
      ok: "불러오기", danger: true,
    });
    if (!ok) return;
    try { replaceAll(data); } catch { return toast("저장 공간이 부족해서 불러오지 못했어요", "bad"); }
    toast("불러왔어요. 새로고침합니다", "good");
    setTimeout(() => location.reload(), 700);
  };
  reader.readAsText(file);
}

function render() {
  const s = db.settings;
  const size = Math.round(new Blob([localStorage.getItem(KEY) || ""]).size / 1024);
  const lan = !["localhost", "127.0.0.1"].includes(location.hostname);
  sec.innerHTML = `
    ${pageHead("설정")}
    <div class="settings">
      <section class="card">
        <div class="card-head"><h3>${icon("award")}프로필</h3><span class="hint">Lv.${levelInfo().lv} ${esc(levelInfo().title)} · 총 ${esc(db.xp)} XP</span></div>
        <form class="set-row" id="nickForm"><div><b>닉네임</b><p class="hint">홈 인사와 프로필에 보여요. 레벨 칭호(${esc(levelInfo().title)})는 그대로 함께 보여요.</p></div>
          <div class="row"><input id="setNick" maxlength="${NICK_MAX}" placeholder="예: 토익왕" value="${esc(nickname())}" autocomplete="off"><button class="sm primary">저장</button></div></form>
        <div class="set-row"><div><b>처음 안내 다시 보기</b><p class="hint">목표·수준을 다시 고르고 맞춤 시작 가이드를 받아요. 학습 기록은 그대로예요.</p></div><button class="sm" id="reWelcome">${icon("repeat")}다시 보기</button></div>
      </section>

      <section class="card" id="aiCard">
        <div class="card-head"><h3>${icon("sparkles")}AI 연결</h3><span class="hint">Gemini(무료) · Claude · ChatGPT · OpenRouter</span></div>
        <div id="aiConnect"></div>
      </section>

      <section class="card">
        <div class="card-head"><h3>${icon("target")}하루 학습량</h3><span class="hint">홈의 ‘오늘의 학습’ 코스에 쓰여요</span></div>
        <div class="set-row"><div><b>난이도</b><p class="hint">토익 문제 · 지문 · 받아쓰기</p></div><div id="setLevel"></div></div>
        <div class="set-row"><div><b>하루 단어</b><p class="hint">내일 받는 단어부터 적용</p></div><div id="setWords"></div></div>
        <div class="set-row"><div><b>토익 RC · LC</b><p class="hint">하루 문제 수</p></div>
          <div class="row"><label class="num">RC<input type="number" id="setRc" min="1" max="50" value="${esc(s.plan.rc)}"></label><label class="num">LC<input type="number" id="setLc" min="1" max="50" value="${esc(s.plan.lc)}"></label></div></div>
        <div class="set-row"><div><b>틀린 문제 단어 자동 저장</b><p class="hint">토익에서 틀린 문제의 핵심 단어를 단어장에 넣고 내일부터 복습해요 (하루 20개까지)</p></div><label class="switch"><input type="checkbox" id="setMistake" aria-label="틀린 문제 단어 자동 저장" ${s.mistakeWords !== false ? "checked" : ""}><span></span></label></div>
        <div class="set-row"><div><b>회화</b><p class="hint">하루 문장 수</p></div><label class="num"><input type="number" id="setSpk" min="1" max="50" value="${esc(s.plan.speaking)}">문장</label></div>
        <p class="hint small">토익 &gt; 모의고사에서 목표 점수를 정하면 알맞은 학습량을 자동으로 추천해요.</p>
      </section>

      <section class="card">
        <div class="card-head"><h3>${icon("volume")}음성</h3><button class="sm" id="voiceTest">${icon("play")}목소리 들어보기</button></div>
        <div class="set-row"><div><b>읽기 속도</b><p class="hint">LC · 단어 발음 · 회화</p></div><div class="row"><input type="range" id="setRate" aria-label="읽기 속도" min="0.6" max="1.2" step="0.05" value="${esc(s.rate)}"><b id="rateVal" class="num-val">${esc(s.rate)}×</b></div></div>
        <div class="set-row"><div><b>LC 속도 자동 조절</b><p class="hint">최근 LC 정답률이 85% 이상이면 0.1배 빠르게, 40% 이하면 느리게 (0.8~1.2배)</p></div><label class="switch"><input type="checkbox" id="setAutoRate" aria-label="LC 속도 자동 조절" ${s.autoRate !== false ? "checked" : ""}><span></span></label></div>
        <div class="set-row"><div><b>회화 답변 읽어 주기</b></div><label class="switch"><input type="checkbox" data-set="autoRead" aria-label="회화 답변 읽어 주기" ${s.autoRead ? "checked" : ""}><span></span></label></div>
        <div class="set-row"><div><b>말하기가 끝나면 바로 보내기</b><p class="hint">🎤 음성 입력 후 자동 전송</p></div><label class="switch"><input type="checkbox" data-set="autoSend" aria-label="말하기가 끝나면 바로 보내기" ${s.autoSend ? "checked" : ""}><span></span></label></div>
        <div class="set-row"><div><b>LC 자막 기본으로 켜기</b></div><label class="switch"><input type="checkbox" data-set="subtitles" aria-label="LC 자막 기본으로 켜기" ${s.subtitles ? "checked" : ""}><span></span></label></div>
        <p class="hint small">${VOICES.length ? `영어 목소리 ${VOICES.length}개 사용 가능.` : "영어 목소리를 찾지 못했어요. Windows 설정 › 시간 및 언어 › 음성에서 영어 음성을 추가하면 더 자연스러워요."}
          ${canListen() ? (micAllowed() ? "🎤 음성 입력 사용 가능." : "🎤 이 주소(http)에서는 음성 입력이 막혀요 (localhost·https에서만 동작).") : "🎤 음성 입력은 Chrome·Edge에서만 돼요."}</p>
      </section>

      <section class="card">
        <div class="card-head"><h3>${icon("bell")}학습 알림</h3>${remindSupported() && Notification.permission === "granted" ? `<button class="sm ghost" id="remindTest">${icon("play")}테스트</button>` : ""}</div>
        ${remindSupported() ? `
        <div class="set-row"><div><b>공부 안 한 날 알려 주기</b><p class="hint">정한 시간이 지나도 오늘 공부 기록이 없으면 하루 한 번 알려요</p></div>
          <label class="switch"><input type="checkbox" id="setRemind" aria-label="공부 안 한 날 알려 주기" ${s.remind?.on ? "checked" : ""}><span></span></label></div>
        <div class="set-row"><div><b>알림 시간</b></div><input type="time" id="setRemindTime" aria-label="알림 시간" value="${esc(s.remind?.time || "20:00")}"></div>
        <p class="hint small">브라우저 한계: 앱이나 탭이 열려 있으면(최소화 포함) 정확히 알려 드려요. 창을 닫은 상태에서는 <b>설치한 앱</b>(Chrome·Edge)에서만, 브라우저가 정한 간격으로 가끔 확인해요. 서버${hosted() ? "" : "(start.bat)"}가 꺼져 있어도 알림은 와요.</p>`
        : `<p class="hint">이 브라우저나 주소에서는 알림을 쓸 수 없어요. Chrome·Edge에서 <b>localhost</b> 또는 https 주소로 열어 주세요.</p>`}
      </section>

      <section class="card">
        <div class="card-head"><h3>${icon("monitor")}화면</h3></div>
        <div class="set-row"><div><b>테마</b></div><div id="setTheme"></div></div>
        <div class="set-row"><div><b>앱으로 설치</b><p class="hint">${standalone() ? "지금 설치된 앱으로 실행 중이에요." : "바탕화면·홈 화면에서 바로 열고, 인터넷이 끊겨도 단어 복습과 기록은 볼 수 있어요."}</p></div>
          ${standalone() ? `<span class="badge badge-good">${icon("check")}설치됨</span>`
            : window.installPrompt ? `<button class="sm primary" id="installBtn">${icon("download")}설치하기</button>`
            : `<span class="hint small right">Chrome·Edge 주소창 오른쪽의<br>설치 아이콘을 눌러도 돼요</span>`}</div>
      </section>

      <section class="card" id="syncCard"></section>

      <section class="card">
        <div class="card-head"><h3>${icon("database")}데이터</h3><span class="hint">${size}KB · 단어 ${esc(db.words.length)}개 · 토익 ${esc(db.toeic.total)}문제</span></div>
        <p class="hint">학습 기록은 <b>이 브라우저 안에</b> 저장돼요. 동기화를 켜지 않았다면 브라우저 데이터를 지우거나 다른 기기를 쓸 때 보이지 않으니, 가끔 백업 파일을 내려받아 두세요.
          ${s.lastBackup ? `마지막 백업: ${new Date(s.lastBackup).toLocaleDateString("ko-KR")}` : "아직 백업한 적이 없어요."}</p>
        <div class="row wrap">
          <button class="primary" id="exportBtn">${icon("download")}백업 내려받기</button>
          <button id="importBtn">${icon("upload")}백업 불러오기</button>
          <input type="file" id="importFile" accept=".json,application/json" class="hidden">
          <span class="grow"></span>
          <button class="danger ghost" id="resetBtn">${icon("trash")}모든 기록 지우기</button>
        </div>
      </section>

      <section class="card">
        <details class="howto" ${lan && !hosted() ? "open" : ""}>
          <summary><h3>${icon("phone")}휴대폰에서 쓰기</h3>${icon("chevron", "chev")}</summary>
          ${hosted() ? `<p>휴대폰 브라우저에서 <b>${esc(location.origin + location.pathname)}</b>을 열면 돼요. 홈 화면에 추가하면 앱처럼 쓸 수 있어요.</p>
          <p class="hint">학습 기록은 기기마다 따로 저장돼요 (같이 쓰려면 동기화나 백업 파일 사용).</p>` : `<ol>
            <li>휴대폰과 컴퓨터를 <b>같은 와이파이</b>에 연결해요.</li>
            <li>컴퓨터에서 <code>start_mobile.bat</code>을 실행해요. 처음에 Windows 방화벽 창이 뜨면 <b>개인 네트워크 허용</b>을 눌러요.</li>
            <li>검은 창에 나오는 주소(예: <code>http://192.168.0.5:8765</code>)를 휴대폰 브라우저에 입력해요.</li>
          </ol>
          <p class="hint">학습 기록은 기기마다 따로 저장돼요 (같이 쓰려면 동기화나 백업 파일 사용). 휴대폰에서는 보안 정책 때문에 음성 입력이 막힐 수 있어요. 같은 와이파이의 다른 사람도 접속할 수 있으니 공용 와이파이에서는 쓰지 마세요.</p>`}
        </details>
      </section>
      <p class="hint center small">English Hub v3 · FastAPI + Gemini · Claude · ChatGPT · OpenRouter</p>
    </div>`;

  $("#nickForm", sec).onsubmit = (e) => {
    e.preventDefault();
    const v = $("#setNick", sec).value.trim().slice(0, NICK_MAX);
    if (v === nickname()) return;
    db.settings.nickname = v;
    save();
    renderProfile();
    emit("profile");
    toast(v ? `닉네임을 '${v}'(으)로 정했어요` : "닉네임을 지웠어요", "good");
  };
  segmented($("#setLevel", sec), Object.entries(LEVELS), s.level, (v) => { s.level = v; save(); });
  segmented($("#setWords", sec), [5, 10, 15, 20, 30].map((n) => [n, `${n}개`]), db.daily.count, (v) => { db.daily.count = +v; save(); });
  segmented($("#setTheme", sec), [["system", `${icon("monitor")}시스템`], ["light", `${icon("sun")}라이트`], ["dark", `${icon("moon")}다크`]], s.theme, (v) => { s.theme = v; save(); applyTheme(); });
  for (const [id, key] of [["#setRc", "rc"], ["#setLc", "lc"], ["#setSpk", "speaking"]]) {
    $(id, sec).onchange = (e) => { s.plan[key] = Math.max(1, Math.min(50, +e.target.value || 1)); e.target.value = s.plan[key]; save(); toast("하루 학습량을 바꿨어요"); };
  }
  const remindToggle = $("#setRemind", sec);
  if (remindToggle) {
    remindToggle.onchange = async (e) => {
      if (e.target.checked) {
        const r = await enableReminder($("#setRemindTime", sec).value);
        toast(r.msg, r.ok ? "good" : "bad");
        if (!r.ok) e.target.checked = false;
        else render();
      } else { disableReminder(); toast("알림을 껐어요"); }
    };
    $("#setRemindTime", sec).onchange = (e) => {
      (s.remind ||= { on: false, time: "20:00", last: "" }).time = e.target.value || "20:00";
      save(); syncReminderState();
      if (s.remind.on) toast(`매일 ${s.remind.time} 이후에 확인할게요`);
    };
    $("#remindTest", sec)?.addEventListener("click", () => showReminder(true));
  }
  renderAiConnect($("#aiConnect", sec));
  renderSync($("#syncCard", sec));
  $("#reWelcome", sec).onclick = restartWelcome;
  $("#setAutoRate", sec).onchange = (e) => { s.autoRate = e.target.checked; save(); };
  $("#setMistake", sec).onchange = (e) => { s.mistakeWords = e.target.checked; save(); };
  $("#setRate", sec).oninput = (e) => { s.rate = +e.target.value; $("#rateVal", sec).textContent = `${s.rate}×`; save(); };
  $$("[data-set]", sec).forEach((c) => (c.onchange = () => { s[c.dataset.set] = c.checked; save(); }));
  $("#voiceTest", sec).onclick = () => speakLines([{ speaker: "W", text: "Hello! Welcome to English Hub." }, { speaker: "M", text: "Let's study English together every day." }]);
  $("#installBtn", sec)?.addEventListener("click", async () => {
    const p = window.installPrompt;
    window.installPrompt = null;
    p.prompt();
    const { outcome } = await p.userChoice;
    toast(outcome === "accepted" ? "설치했어요! 바탕화면에서 열 수 있어요" : "설치를 취소했어요", outcome === "accepted" ? "good" : undefined);
    render();
  });
  $("#exportBtn", sec).onclick = () => { exportData(); render(); };
  $("#importBtn", sec).onclick = () => $("#importFile", sec).click();
  $("#importFile", sec).onchange = (e) => { if (e.target.files[0]) importData(e.target.files[0]); e.target.value = ""; };
  $("#resetBtn", sec).onclick = async () => {
    const ok = await confirmDialog({ title: "모든 기록을 지울까요?", body: "단어장, 토익 기록, XP, 대화 기록이 모두 사라지고 되돌릴 수 없어요. 계속하려면 <b>초기화</b>라고 입력하세요.", ok: "모두 지우기", danger: true, input: "초기화" });
    if (!ok) return toast("취소했어요");
    await stopSync(); // 동기화를 켜 둔 채 지우면 다른 기기의 기록까지 지워진다
    localStorage.removeItem(KEY);
    clearSession();
    clearReviews();
    localStorage.removeItem("englishHub.aiBannerClosed");
    location.reload();
  };
}
