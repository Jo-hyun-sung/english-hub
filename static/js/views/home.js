// 🏠 홈: 오늘의 학습 코스 · 목표 · 이번 주 요약
import { db, today, dayStats, dayKey, streak, DAY, on } from "../core/store.js";
import { $, $$, esc, icon, pct } from "../core/dom.js";
import { register, go, currentView } from "../core/router.js";
import { claimQuest, QUEST_XP, nickname, editNickname } from "../core/progress.js";
import { dueWords } from "../core/srs.js";
import { courseTask } from "../core/course.js";
import { barChart } from "../core/charts.js";
import { goalStatus, predictionHtml } from "./exam.js";
import { startPractice, startExam } from "./toeic.js";
import { exportData } from "./settings.js";
import { renderTodayPlan } from "./plan.js";
import { aiStatus } from "../core/api.js";
import { starterSteps } from "./welcome.js";
import { nextLesson } from "./grammar.js";
import { save } from "../core/store.js";

let sec;
register("home", {
  title: "홈",
  init(el) { sec = el; },
  enter: render,
});
for (const evt of ["activity", "words", "toeic", "profile", "plan", "ai", "sync"]) on(evt, () => currentView() === "home" && render());

const WD = ["일", "월", "화", "수", "목", "금", "토"];

// AI를 쓸 수 없으면 회화 단계 대신 문법 레슨이 들어간 코스로 (토익은 문제 은행으로 푼다. 처음엔 된다고 보고, 확인되면 다시 그린다)
let aiOn = true;

const TODAY_PART = { 5: "Part 5 단문 빈칸", 6: "Part 6 장문 빈칸", 7: "Part 7 독해", "7m": "Part 7 다중 지문",
  lc1: "Part 1 사진 묘사", lc2: "Part 2 질문-응답 듣기", lc3: "Part 3 짧은 대화", lc4: "Part 4 짧은 담화" };
/** 토익 단계: 파트는 날마다 바뀐다 */
function toeicStep(section, iconName) {
  const t = courseTask(section, db.settings.plan, dayStats(), today());
  return { id: section, icon: iconName, title: `토익 ${section.toUpperCase()} ${t.target}문제`, desc: TODAY_PART[t.part],
    done: t.done, meta: `${Math.min(t.solved, t.target)} / ${t.target}`, go: () => startPractice(t.part, t.count, "", { course: true }) };
}

export function courseSteps() {
  const plan = db.settings.plan, d = dayStats(), set = db.daily.sets[today()];
  const due = dueWords().length;
  const spk = d.speaking || 0;
  const daily = { id: "daily", icon: "layers", title: `오늘의 단어 ${db.daily.count}개`, desc: "카드로 외우고 퀴즈로 확인",
    done: !!set?.done, meta: set ? (set.done ? "" : set.stage === "quiz" ? "퀴즈 중" : `${set.i + 1} / ${set.words.length}`) : "", go: () => go("words", "daily") };
  const review = { id: "review", icon: "repeat", title: "단어 복습", desc: db.words.length ? "잊어버릴 때쯤 다시 보기" : "외운 단어가 생기면 열려요",
    done: db.words.length > 0 && due === 0, meta: db.words.length && due ? `${due}개 남음` : "", go: () => go("words", "review") };
  const reading = toeicStep("rc", "clipboard"), listening = toeicStep("lc", "headphones");
  if (!aiOn) {
    const l = nextLesson();
    return [daily, review, reading, listening,
      { id: "grammar", icon: "type", title: "문법 레슨 1개", desc: `레슨 ${l.no} · ${l.title}`, done: (d.grammar || 0) >= 1, meta: "", go: () => go("grammar", l.id) }];
  }
  return [
    daily, review, reading, listening,
    { id: "output", icon: "message", title: `회화 ${plan.speaking}문장`, desc: "또는 지문 해석·영작 1개 — 오늘의 단어 써 보기",
      done: spk >= plan.speaking || (d.reading || 0) >= 1 || (d.writing || 0) >= 1, meta: `${Math.min(spk, plan.speaking)} / ${plan.speaking}`, go: () => go("speaking") },
  ];
}

/** 첫 방문 안내에서 고른 '시작 가이드' (모두 끝내거나 숨기면 사라진다) */
function starterCard() {
  if (!db.starter || db.starter.hidden) return "";
  const steps = starterSteps();
  if (!steps.length) return "";
  const n = steps.filter((s) => s.done).length;
  const allDone = n === steps.length;
  return `<section class="card starter">
    <div class="card-head"><h3>${icon("sparkles")}시작 가이드</h3><span class="badge badge-accent">${n}/${steps.length}</span></div>
    ${allDone ? `<p><b>시작 가이드를 모두 끝냈어요! 🎉</b> 이제 '오늘의 학습'을 매일 이어가 보세요.</p>` : ""}
    <ol class="starter-list">${steps.map((s, i) => `<li class="${s.done ? "done" : ""}"><a href="${s.href}">
      <span class="starter-no">${s.done ? icon("check") : i + 1}</span><span><b>${esc(s.title)}</b><small>${esc(s.desc)}</small></span></a></li>`).join("")}</ol>
    <button class="link small" id="starterHide">${allDone ? "닫기" : "가이드 숨기기"}</button>
  </section>`;
}

function greeting() {
  const h = new Date().getHours();
  return h < 6 ? "늦은 밤에도 열공이네요" : h < 12 ? "좋은 아침이에요" : h < 18 ? "좋은 오후예요" : "좋은 저녁이에요";
}

function render() {
  aiStatus().then((st) => { if (st.ready !== aiOn) { aiOn = st.ready; if (currentView() === "home") render(); } });
  const steps = courseSteps();
  steps.forEach((s) => s.done && claimQuest(s.id, steps.length));
  const done = steps.filter((s) => s.done).length;
  const next = steps.find((s) => !s.done);
  const st = streak();
  const now = new Date();
  const R = 26, C = 2 * Math.PI * R;

  const g = goalStatus();
  const week = Array.from({ length: 7 }, (_, i) => {
    const o = 6 - i, k = dayKey(o), min = Math.round(((db.days[k] || {}).sec || 0) / 60);
    return { label: o === 0 ? "오늘" : WD[new Date(k).getDay()], value: min, now: o === 0, tip: `${k}\n${min}분 공부` };
  });
  const weekMin = week.reduce((a, d) => a + d.value, 0);
  const acc = pct(db.toeic.correct, db.toeic.total);
  const showBackup = db.words.length + db.toeic.total > 20 && Date.now() - (db.settings.lastBackup || 0) > 7 * DAY && sessionStorage.getItem("hideBackup") !== today();

  sec.innerHTML = `
    <header class="page-head">
      <div><p class="eyebrow">${now.toLocaleDateString("ko-KR", { month: "long", day: "numeric", weekday: "long" })}</p><h1>${greeting()}${nickname() ? `, <span class="nick">${esc(nickname())}</span>님` : ""}</h1>
        ${nickname() ? "" : `<button class="link nick-set" id="nickSet">${icon("pen")}닉네임을 정하면 이름으로 불러 드려요</button>`}</div>
      <div class="streak-pill ${st ? "on" : ""}">${icon("flame")}<b>${st}일</b> 연속</div>
    </header>
    ${showBackup ? `<div class="alert alert-warn">${icon("database")}<div class="grow">학습 기록은 이 브라우저에만 저장돼요. ${db.settings.lastBackup ? "마지막 백업이 일주일이 넘었어요." : "아직 백업한 적이 없어요."}</div><button class="sm" id="bkNow">백업하기</button><button class="sm ghost" id="bkLater">나중에</button></div>` : ""}
    <div class="home-grid">
      <section class="card course">
        <div class="course-head">
          <svg class="ring" viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="${R}" class="ring-bg"/><circle cx="32" cy="32" r="${R}" class="ring-fg" stroke-dasharray="${C}" stroke-dashoffset="${C * (1 - done / steps.length)}"/></svg>
          <div class="ring-label"><b>${done}</b>/${steps.length}</div>
          <div><h2>오늘의 학습</h2><p class="hint">${next ? `단계마다 +${QUEST_XP} XP · 모두 끝내면 보너스 +50 XP` : "오늘 코스를 모두 끝냈어요!"}</p></div>
        </div>
        <ol class="steps">${steps.map((s, i) => `
          <li class="step ${s.done ? "done" : s === next ? "next" : ""}">
            <button type="button" data-step="${i}">
              <span class="step-icon">${icon(s.done ? "check" : s.icon)}</span>
              <span class="step-text"><b>${esc(s.title)}</b><span>${esc(s.desc)}</span></span>
              <span class="step-meta">${s.done ? "완료" : esc(s.meta)}</span>
              ${icon("chevron", "chev")}
            </button></li>`).join("")}</ol>
        ${next ? `<button class="primary lg wide" id="courseNext">${icon("play")}이어서 학습하기 · ${esc(next.title)}</button>`
          : `<div class="all-done">${icon("trophy")}<div><b>오늘의 학습 완료!</b><span>모의고사에 도전하거나 스피드런으로 복습해 보세요.</span></div></div>`}
      </section>
      <div class="stack">
        ${starterCard()}
        <section class="card plan-card" id="homePlan"></section>
        <section class="card goal-mini">
          ${predictionHtml({ compact: true })}
          ${g ? `<div class="card-head"><h3>${icon("target")}목표 ${esc(g.target)}점</h3><span class="badge badge-accent">${g.days >= 0 ? `D-${g.days}` : "시험 종료"}</span></div>
              <div class="meter"><i style="width:${g.progress}%"></i></div>
              <p class="hint">${g.cur ? `예상 <b>${esc(g.cur)}점</b> · 목표까지 ${Math.max(0, g.target - g.cur)}점` : "문제를 풀거나 모의고사를 보면 진행률이 보여요"}</p>
              <button class="sm wide" id="goExam">${icon("flag")}모의고사 보기</button>`
            : `<div class="card-head"><h3>${icon("target")}목표 정하기</h3></div>
              <p class="hint">12분짜리 레벨 테스트로 지금 실력을 재고, 목표 점수에 맞는 하루 학습량을 정해요.</p>
              <button class="primary wide" id="goLevel">레벨 테스트 시작</button>`}
        </section>
        <section class="card">
          <div class="card-head"><h3>이번 주</h3><a href="#/records" class="link">기록 ${icon("chevron")}</a></div>
          <div class="week-total"><b>${weekMin}</b>분 공부</div>
          ${barChart(week, { aria: "최근 7일 공부 시간(분)", height: 130 })}
          <div class="mini-stats">
            <div><span>단어</span><b>${esc(db.words.length)}</b></div>
            <div><span>복습 대기</span><b>${dueWords().length}</b></div>
            <div><span>토익 정답률</span><b>${acc != null ? `${acc}%` : "–"}</b></div>
          </div>
        </section>
      </div>
    </div>`;
  renderTodayPlan($("#homePlan", sec), render);
  $("#starterHide", sec)?.addEventListener("click", () => { db.starter.hidden = true; save(); render(); });
  $$("[data-step]", sec).forEach((b) => (b.onclick = () => steps[+b.dataset.step].go()));
  $("#courseNext", sec)?.addEventListener("click", () => next.go());
  $("#nickSet", sec)?.addEventListener("click", editNickname);
  $("#goLevel", sec)?.addEventListener("click", () => startExam("level"));
  $("#goExam", sec)?.addEventListener("click", () => go("toeic", "exam"));
  $("#bkNow", sec)?.addEventListener("click", () => { exportData(); render(); });
  $("#bkLater", sec)?.addEventListener("click", () => { sessionStorage.setItem("hideBackup", today()); render(); });
}
