// 🧭 주간 플랜: 내 기록(약한 유형·정답률·공부 시간)으로 7일 계획을 만들고(AI가 없으면 정해진 규칙으로), 홈과 기록 화면에서 하나씩 실행한다
import { db, save, today, dayKey, studied, emit, logActivity, DAY } from "../core/store.js";
import { $, $$, esc, icon, pct } from "../core/dom.js";
import { api, aiStatus } from "../core/api.js";
import { basicPlan } from "../core/weekplan.js";
import { go } from "../core/router.js";
import { toast, confirmDialog, showError, loadingCard } from "../core/ui.js";
import { dueWords } from "../core/srs.js";
import { goalStatus } from "./exam.js";
import { startPractice } from "./toeic.js";
import { nextLesson, grammarDone } from "./grammar.js";
import { LESSONS } from "../data/grammar.js";

const KIND = {
  words: ["layers", "단어"], review: ["repeat", "복습"], grammar: ["type", "문법"], rc: ["clipboard", "RC"], lc: ["headphones", "LC"],
  dictation: ["keyboard", "받아쓰기"], speaking: ["message", "회화"], reading: ["book", "해석"],
  writing: ["pen", "영작"], pronunciation: ["mic", "발음"],
};

/** 플랜 항목을 실제 화면으로 연결한다 */
function runTask(t) {
  switch (t.kind) {
    case "words": return go("words", "daily");
    case "review": return go("words", "review");
    case "grammar": return go("grammar", nextLesson().id);
    case "rc": return startPractice(t.part || "5", t.count || 5, t.focus || "");
    case "lc": return startPractice(`lc${t.part || "2"}`, t.count || 3);
    case "dictation": return go("toeic", "dictation");
    case "speaking": return go("speaking", "talk");
    case "reading": return go("reading", "read");
    case "writing": return go("reading", "write");
    case "pronunciation": return go("speaking", "pron");
  }
}

/** 지난 7일 기록을 서버로 보낼 통계로 요약한다 (개인 정보 없이 숫자만) */
export function planStats() {
  let sec = 0, days = 0, rc = 0, rcOk = 0, lc = 0, lcOk = 0, spk = 0;
  for (let o = 0; o < 7; o++) {
    const k = dayKey(o), d = db.days[k] || {};
    sec += d.sec || 0; if (studied(k)) days++;
    rc += d.rc_total || 0; rcOk += d.rc_ok || 0; lc += d.lc_total || 0; lcOk += d.lc_ok || 0; spk += d.speaking || 0;
  }
  const weak = Object.entries(db.toeic.cats).filter(([, c]) => c.total >= 2)
    .map(([name, c]) => ({ name: name.slice(0, 40), accuracy: pct(c.correct, c.total), total: c.total }))
    .sort((a, b) => a.accuracy - b.accuracy).slice(0, 6);
  const g = goalStatus();
  const pron = Object.entries(db.pron || {}).filter(([, p]) => p.miss > p.ok).sort((a, b) => b[1].miss - a[1].miss).slice(0, 8).map(([w]) => w);
  return {
    level: db.settings.level,
    goal_score: g?.target ?? null, current_score: g?.cur || null, days_left: g ? Math.max(0, g.days) : null,
    minutes_last_week: Math.round(sec / 60), study_days_last_week: days,
    rc_accuracy: rc ? pct(rcOk, rc) : null, lc_accuracy: lc ? pct(lcOk, lc) : null, weak,
    words_total: db.words.length, words_due: dueWords().length, speaking_lines_last_week: spk,
    grammar_done: grammarDone(), grammar_total: LESSONS.length, grammar_next: nextLesson().title,
    writings_last_week: (db.writings || []).filter((w) => w.date > Date.now() - 7 * DAY).length, pron_weak: pron,
  };
}

/** 오늘이 플랜의 몇 번째 날인지 (0부터, AI가 7일보다 짧게 줄 때도 있다). 플랜이 없거나 끝났으면 -1 */
export function planDayIndex(p = db.plan) {
  if (!p) return -1;
  const i = Math.floor((new Date(today()) - new Date(p.start)) / DAY);
  return i >= 0 && i < p.days.length ? i : -1;
}

export async function makePlan(box, onDone) {
  if (db.plan && planDayIndex() >= 0 &&
      !(await confirmDialog({ title: "플랜을 새로 만들까요?", body: "진행 중인 주간 플랜이 새 플랜으로 바뀌어요.", ok: "새로 만들기" }))) return;
  box.innerHTML = loadingCard("내 기록을 보고 이번 주 플랜을 짜는 중…", "약한 유형 · 정답률 · 공부 시간을 분석해요");
  try {
    const stats = planStats(), plan = (await aiStatus()).ready ? await api("/api/weekly-plan", stats) : basicPlan(stats);
    db.plan = { start: today(), created: Date.now(), done: {}, ...plan };
    save();
    emit("plan");
    toast("이번 주 플랜을 만들었어요!", "good");
    onDone?.();
  } catch (e) {
    showError(box, e, () => makePlan(box, onDone), onDone);
  }
}

function toggleDone(key, on) {
  db.plan.done[key] = on;
  if (on) logActivity("plan_task");
  save();
  emit("plan");
}

const taskRow = (t, key, done) => `
  <li class="ptask ${done ? "done" : ""}">
    <label class="pcheck" title="완료 표시"><input type="checkbox" data-pdone="${key}" ${done ? "checked" : ""}><span>${icon("check")}</span></label>
    <span class="pkind">${icon(KIND[t.kind][0])}${KIND[t.kind][1]}</span>
    <span class="plabel">${esc(t.label_ko)}</span>
    <button class="sm ${done ? "ghost" : ""}" data-prun="${key}">${done ? "다시" : "시작"}${icon("chevron")}</button>
  </li>`;

function wire(el, rerender) {
  $$("[data-pdone]", el).forEach((c) => (c.onchange = () => { toggleDone(c.dataset.pdone, c.checked); rerender(); }));
  $$("[data-prun]", el).forEach((b) => (b.onclick = () => {
    const [d, i] = b.dataset.prun.split("-").map(Number);
    runTask(db.plan.days[d].tasks[i]);
  }));
}

/** 홈: 오늘 할 일만 */
export function renderTodayPlan(el, rerender) {
  const i = planDayIndex();
  if (i < 0) {
    el.innerHTML = `<div class="card-head"><h3>${icon("calendar")}주간 플랜</h3></div>
      <p class="hint">${db.plan ? "지난 플랜이 끝났어요. 이번 주 기록으로 새 플랜을 만들어 보세요." : "약한 유형과 공부 시간을 분석해서 7일 계획을 짜 드려요."}</p>
      <button class="primary wide" id="planMake">${icon("sparkles")}이번 주 플랜 만들기</button>`;
    $("#planMake", el).onclick = () => makePlan(el, rerender);
    return;
  }
  const day = db.plan.days[i];
  const doneN = day.tasks.filter((_, k) => db.plan.done[`${i}-${k}`]).length;
  el.innerHTML = `<div class="card-head"><h3>${icon("calendar")}오늘의 플랜</h3><span class="badge badge-accent">${i + 1}일차 · ${doneN}/${day.tasks.length}</span></div>
    <ul class="ptasks">${day.tasks.map((t, k) => taskRow(t, `${i}-${k}`, db.plan.done[`${i}-${k}`])).join("")}</ul>
    <a href="#/records" class="link">7일 전체 보기 ${icon("chevron")}</a>`;
  wire(el, rerender);
}

/** 기록: 7일 전체 */
export function renderWeekPlan(el, rerender) {
  const i = planDayIndex();
  if (!db.plan) {
    el.innerHTML = `<div class="card-head"><h3>${icon("calendar")}주간 플랜</h3></div>
      <p class="hint">지금까지의 기록(약한 유형, RC·LC 정답률, 공부 시간, 발음)을 바탕으로 7일 계획을 만들어요. 기록이 많을수록 정확해져요.</p>
      <button class="primary" id="planMake">${icon("sparkles")}플랜 만들기</button>`;
    $("#planMake", el).onclick = () => makePlan(el, rerender);
    return;
  }
  const p = db.plan;
  el.innerHTML = `<div class="card-head"><h3>${icon("calendar")}주간 플랜</h3>
      <button class="sm ghost" id="planMake">${icon("repeat")}${i < 0 ? "새 플랜 만들기" : "다시 만들기"}</button></div>
    <p class="plan-headline">${esc(p.headline_ko)}</p>
    <div class="plan-focus">${p.focus.map((f) => `<div><b>${esc(f.title_ko)}</b><span>${esc(f.why_ko)}</span></div>`).join("")}</div>
    <div class="plan-days">${p.days.map((d, di) => `
      <section class="pday ${di === i ? "today" : di < i || i < 0 ? "past" : ""}">
        <h4>${esc(d.day_ko)}${di === i ? `<span class="badge badge-accent">오늘</span>` : ""}<small>${new Date(new Date(p.start).getTime() + di * DAY).toLocaleDateString("ko-KR", { month: "numeric", day: "numeric", weekday: "short" })}</small></h4>
        <ul class="ptasks">${d.tasks.map((t, k) => taskRow(t, `${di}-${k}`, p.done[`${di}-${k}`])).join("")}</ul>
      </section>`).join("")}</div>`;
  $("#planMake", el).onclick = () => makePlan(el, rerender);
  wire(el, rerender);
}
