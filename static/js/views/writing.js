// ✍️ 영작: 과제 받기(토익 이메일 · 의견 · 묘사 · 자유) → 직접 쓰기 → AI 첨삭(점수 · 고칠 곳 · 더 좋은 표현 · 모범 답안)
import { db, save, logActivity, LEVELS } from "../core/store.js";
import { $, $$, esc, icon, shuffle } from "../core/dom.js";
import { api } from "../core/api.js";
import { segmented, busy, toast, showError, loadingCard, celebrate, confirmDialog } from "../core/ui.js";
import { speak } from "../core/speech.js";
import { todaysWords } from "../core/srs.js";
import { go } from "../core/router.js";
import { matchLesson, LESSON_BY_ID } from "../data/grammar.js";

const TYPES = [["email", "이메일 답장"], ["opinion", "의견 쓰기"], ["describe", "상황 묘사"], ["free", "자유 쓰기"]];
const TYPE_LABEL = Object.fromEntries(TYPES);
let box;

// 쓰던 글은 화면을 옮겨도 남도록 저장해 둔다
const draft = () => (db.writeDraft ||= { type: "email", task: null, text: "" });
const countWords = (t) => (t.trim() ? t.trim().split(/\s+/).length : 0);

export function renderWriting(el) {
  box = el;
  const d = draft();
  box.innerHTML = `
    <div class="card write-card">
      <div class="row between wrap"><div id="wType"></div>
        <button id="wTaskBtn">${icon("sparkles")}${d.task ? "다른 과제 받기" : "과제 받기"}</button></div>
      <div id="wTask"></div>
      <textarea id="wText" rows="9" spellcheck="false" placeholder="여기에 영어로 써 보세요. 틀려도 괜찮아요 — 고칠 곳을 알려 드려요."></textarea>
      <div class="row between wrap">
        <span class="hint" id="wCount"></span>
        <div class="row"><button class="ghost" id="wClear">${icon("trash")}지우기</button><button class="primary" id="wSubmit">${icon("wand")}첨삭 받기</button></div>
      </div>
    </div>
    <div id="wResult"></div>
    <div id="wHistory"></div>`;
  segmented($("#wType", box), TYPES, d.type, (v) => {
    d.type = v; d.task = null; save(); renderTask();
    $("#wTaskBtn", box).innerHTML = `${icon("sparkles")}과제 받기`;
  });
  const text = $("#wText", box);
  text.value = d.text;
  text.oninput = () => { d.text = text.value; save(); renderCount(); };
  $("#wTaskBtn", box).onclick = getTask;
  $("#wClear", box).onclick = async () => {
    if (text.value.trim() && !(await confirmDialog({ title: "쓴 글을 지울까요?", ok: "지우기", danger: true }))) return;
    text.value = ""; text.oninput(); text.focus();
  };
  $("#wSubmit", box).onclick = submit;
  renderTask();
  renderCount();
  renderHistory();
}

function renderCount() {
  const d = draft(), n = countWords(d.text);
  const range = d.task ? ` · 권장 ${esc(d.task.min_words)}~${esc(d.task.max_words)}단어` : "";
  const ok = !d.task || (n >= d.task.min_words && n <= d.task.max_words);
  $("#wCount", box).innerHTML = `<b class="${d.task && n ? (ok ? "up" : "") : ""}">${n}단어</b>${range}`;
}

function renderTask() {
  const d = draft(), el = $("#wTask", box);
  if (!d.task) {
    el.innerHTML = `<p class="hint task-hint">${d.type === "free"
      ? "오늘 있었던 일, 주말 계획, 요즘 생각을 자유롭게 써 보세요. 과제를 받아서 써도 돼요."
      : `‘과제 받기’를 누르면 ${LEVELS[db.settings.level]} 수준의 ${TYPE_LABEL[d.type]} 과제가 나와요. 오늘의 단어도 쓸 수 있게 넣어 드려요.`}</p>`;
    return;
  }
  const t = d.task, lesson = LESSON_BY_ID[d.grammar];
  el.innerHTML = `<div class="task-box">
    <div class="row between"><b>${esc(t.title_ko)}</b><span class="badge">${esc(t.min_words)}~${esc(t.max_words)}단어</span></div>
    ${lesson ? `<div class="g-taskline">${icon("book")}문법 연습: <a href="#/grammar/${lesson.id}">레슨 ${lesson.no} · ${esc(lesson.title)}</a> — ${esc(lesson.summary)}
      <button class="sm ghost" id="wGrammarOff">${icon("x")}일반 과제로</button></div>` : ""}
    <div class="task-en">${esc(t.prompt_en)}</div>
    <details class="ko-block"><summary>한국어로 보기</summary><div>${esc(t.prompt_ko)}</div></details>
    ${t.tips_ko.length ? `<ul class="tips">${t.tips_ko.map((x) => `<li>${esc(x)}</li>`).join("")}</ul>` : ""}
  </div>`;
  $("#wGrammarOff", el)?.addEventListener("click", () => { d.grammar = null; save(); getTask(); });
}

/** 문법 레슨 → 그 문법을 여러 번 써야 하는 영작 과제 */
export function startGrammarWriting(lesson) {
  const d = draft();
  if (d.text.trim() && !d.grammar) toast("쓰던 글은 그대로 두고 새 과제만 받아요");
  d.grammar = lesson.id;
  d.task = null;
  if (d.type === "email") d.type = "free";
  save();
  go("reading", "write");
  getTask();
}

async function getTask() {
  const d = draft(), btn = $("#wTaskBtn", box);
  const lesson = LESSON_BY_ID[d.grammar];
  busy(btn, true, "과제 만드는 중…");
  try {
    d.task = await api("/api/writing-task", {
      type: d.type, level: db.settings.level, words: lesson ? [] : shuffle(todaysWords(8)).slice(0, 4),
      grammar: lesson ? `${lesson.title} — ${lesson.summary}` : "",
    });
    save();
    renderTask();
    renderCount();
    $("#wText", box).focus();
  } catch (e) { toast(e.message, "bad"); }
  finally { busy(btn, false); btn.innerHTML = `${icon("sparkles")}다른 과제 받기`; }
}

async function submit() {
  const d = draft();
  if (countWords(d.text) < 3) { toast("세 단어 이상 써 주세요"); return $("#wText", box).focus(); }
  const out = $("#wResult", box), btn = $("#wSubmit", box);
  busy(btn, true, "첨삭 중…");
  out.innerHTML = `<div class="card">${loadingCard("글을 꼼꼼히 읽고 첨삭하는 중…", "보통 5~15초 걸려요")}</div>`;
  out.scrollIntoView({ behavior: "smooth", block: "start" });
  try {
    const review = await api("/api/writing-review", { type: d.type, task: d.task?.prompt_en || "", text: d.text, level: db.settings.level });
    const rec = { id: Date.now().toString(36), date: Date.now(), type: d.type, task: d.task, text: d.text, review };
    db.writings = [rec, ...(db.writings || [])].slice(0, 30);
    save();
    logActivity("writing");
    renderReview(out, rec, true);
    renderHistory();
    if (review.score >= 85) celebrate("✍️", `영작 ${review.score}점!`, review.level_ko);
  } catch (e) {
    showError(out, e, submit);
  } finally { busy(btn, false); }
}

function addNote(issue) {
  if (db.expressions.some((x) => x.corrected === issue.better)) return false;
  db.expressions.unshift({ id: Date.now().toString(36) + Math.random().toString(36).slice(2, 5), original: issue.original,
    corrected: issue.better, explanation_ko: `[${issue.type_ko}] ${issue.explanation_ko}`, alternatives: [], scene: "영작", date: Date.now() });
  save();
  return true;
}

/** 첨삭 항목과 관련된 문법 레슨 링크 (어휘·철자 같은 항목은 없음) */
function lessonLink(x) {
  const l = matchLesson(`${x.type_ko} ${x.explanation_ko}`);
  return l ? `<a class="link small" href="#/grammar/${l.id}">${icon("book")}레슨 ${l.no} · ${esc(l.title)}</a>` : "";
}

function renderReview(out, rec, fresh = false) {
  const r = rec.review;
  out.innerHTML = `<div class="card report">
    <div class="report-head">
      <div class="score-ring" style="--p:${+r.score || 0}"><b>${esc(r.score)}</b><small>점</small></div>
      <div class="grow"><p class="eyebrow">${esc(TYPE_LABEL[rec.type])}${rec.task ? ` · ${esc(rec.task.title_ko)}` : ""} · ${countWords(rec.text)}단어</p>
        <h2>영작 첨삭 <span class="badge badge-accent">${esc(r.level_ko)}</span></h2><p class="report-sum">${esc(r.summary_ko)}</p></div>
    </div>
    <div class="grid-2 write-compare">
      <section><h3>내 글</h3><div class="write-text">${esc(rec.text)}</div></section>
      <section><h3>${icon("check")}고친 글</h3><div class="write-text corrected">${esc(r.corrected)}</div></section>
    </div>
    ${r.issues.length ? `<h3 class="rv-h">${icon("pen")}고칠 곳 ${esc(r.issues.length)}개</h3>
      <div class="rv-list">${r.issues.map((x, i) => `<div class="rv-item">
        <div class="row between"><span class="tag">${esc(x.type_ko)}</span><button class="sm ghost" data-wnote="${i}">${icon("plus")}표현 노트</button></div>
        <div class="note-wrong">${esc(x.original)}</div><div class="note-right">${esc(x.better)}</div>
        <p class="hint small">${esc(x.explanation_ko)}</p>${lessonLink(x)}</div>`).join("")}</div>` : ""}
    ${r.upgrades.length ? `<h3 class="rv-h">${icon("sparkles")}더 좋은 표현</h3>
      <div class="upgrades">${r.upgrades.map((u) => `<div class="upg"><span class="upg-basic">${esc(u.basic)}</span>${icon("arrow")}<b>${esc(u.better)}</b><span class="hint small">${esc(u.note_ko)}</span></div>`).join("")}</div>` : ""}
    <h3 class="rv-h">${icon("list")}구성 · 과제 수행</h3><p class="report-sum">${esc(r.structure_ko)}</p>
    <details class="model-answer"><summary>${icon("eye")}모범 답안 보기</summary>
      <div class="write-text">${esc(r.model_answer)}</div>
      <button class="sm ghost" id="wModelSay">${icon("volume")}읽어 주기</button></details>
    ${fresh ? `<div class="row between wrap mt">
      <button id="wRevise">${icon("pen")}고쳐서 다시 쓰기</button>
      <button class="primary" id="wNew">${icon("sparkles")}새 과제</button></div>` : ""}
  </div>`;
  $$("[data-wnote]", out).forEach((b) => (b.onclick = () => {
    const ok = addNote(r.issues[+b.dataset.wnote]);
    b.disabled = true; b.innerHTML = `${icon("check")}${ok ? "담았어요" : "이미 있어요"}`;
  }));
  $("#wModelSay", out).onclick = () => speak(r.model_answer);
  $("#wRevise", out)?.addEventListener("click", () => {
    $("#wText", box).focus();
    $("#wText", box).scrollIntoView({ behavior: "smooth", block: "center" });
  });
  $("#wNew", out)?.addEventListener("click", () => {
    const d = draft();
    d.text = ""; d.task = null; save();
    renderWriting(box);
    if (d.type !== "free") getTask();
  });
}

function renderHistory() {
  const list = db.writings || [];
  const el = $("#wHistory", box);
  if (!list.length) { el.innerHTML = ""; return; }
  el.innerHTML = `<h3 class="rv-h">지난 영작 <span class="hint">${esc(list.length)}개</span></h3>
    ${list.map((w, i) => `<details class="card log" data-wi="${i}">
      <summary><span class="badge badge-accent">${esc(w.review.score)}점</span><b>${esc(w.task?.title_ko || TYPE_LABEL[w.type])}</b>
        <span class="hint">${new Date(w.date).toLocaleString("ko-KR", { month: "numeric", day: "numeric", hour: "2-digit", minute: "2-digit" })} · ${countWords(w.text)}단어</span>${icon("chevron", "chev")}</summary>
      <div class="w-old"></div>
      <div class="row end"><button class="sm ghost" data-wdel="${i}">${icon("trash")}삭제</button></div>
    </details>`).join("")}`;
  $$("details[data-wi]", el).forEach((d) => d.addEventListener("toggle", () => {
    if (d.open && !d.dataset.loaded) { d.dataset.loaded = 1; renderReview($(".w-old", d), list[+d.dataset.wi]); }
  }));
  $$("[data-wdel]", el).forEach((b) => (b.onclick = () => { db.writings.splice(+b.dataset.wdel, 1); save(); renderHistory(); }));
}
