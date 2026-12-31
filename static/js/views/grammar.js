// 📘 문법: 기초부터 차근차근 배우는 레슨. 레슨마다 설명 → 자주 하는 실수 → 해석할 때 → 확인 문제 → 써 보기 → 토익 연습으로 이어진다.
//   해석(읽기) · 영작(쓰기) · 토익 화면과 서로 연결된다.
import { db, save, logActivity } from "../core/store.js";
import { $, $$, esc, icon, shuffle } from "../core/dom.js";
import { api } from "../core/api.js";
import { register, go } from "../core/router.js";
import { pageHead, toast, busy, celebrate } from "../core/ui.js";
import { speak } from "../core/speech.js";
import { LESSONS, LESSON_BY_ID, STAGES } from "../data/grammar.js";
import { startPractice } from "./toeic.js";
import { grammarPassage } from "./reading.js";
import { startGrammarWriting } from "./writing.js";

let sec;

// 진행 상황: db.grammar[id] = { quiz: 최고 점수(0~4), written: 써 보기 확인 횟수, done: 날짜, last: 마지막으로 연 때 }
const prog = () => (db.grammar ||= {});
const isDone = (id) => !!prog()[id]?.done;
export const grammarDone = () => LESSONS.filter((l) => isDone(l.id)).length;

/** 다음에 배울 레슨: 마지막으로 열었지만 끝내지 않은 레슨 → 아직 안 끝낸 첫 레슨 → 첫 레슨 */
export function nextLesson() {
  const opened = Object.entries(prog()).filter(([id, p]) => LESSON_BY_ID[id] && !p.done && p.last).sort((a, b) => b[1].last - a[1].last)[0];
  if (opened) return LESSON_BY_ID[opened[0]];
  return LESSON_BY_ID[(LESSONS.find((l) => !isDone(l.id)) || LESSONS[0]).id];
}

/** **강조** → 형광펜 */
const hl = (s) => esc(s).replace(/\*\*(.+?)\*\*/g, "<mark>$1</mark>");
const plain = (s) => s.replace(/\*\*/g, "");

register("grammar", {
  title: "문법",
  init(el) { sec = el; },
  enter(id) {
    if (id && LESSON_BY_ID[id]) renderLesson(LESSON_BY_ID[id]);
    else renderList();
  },
});

// ---------------------------------------------------------------------------
// 레슨 목록
// ---------------------------------------------------------------------------
function renderList() {
  const done = grammarDone(), next = nextLesson();
  sec.innerHTML = `
    ${pageHead("문법", "영어 문법을 처음부터 쉽게 배워요. 배운 문법으로 바로 지문을 읽고, 문장을 써 보고, 토익 문제까지 풀어요.")}
    <div class="card g-hero">
      <div class="g-hero-main">
        <p class="eyebrow">${done ? `${LESSONS.length}개 중 ${done}개 완료` : "처음이라면 1번부터 순서대로 추천해요"}</p>
        <h2>${done === LESSONS.length ? "모든 레슨을 끝냈어요! 🎉" : `${done ? "이어서" : "시작하기"} · ${next.no}. ${esc(next.title)}`}</h2>
        <p class="hint">${esc(next.summary)}</p>
        <div class="meter"><i style="width:${Math.round((done / LESSONS.length) * 100)}%"></i></div>
      </div>
      <a class="btn primary" href="#/grammar/${next.id}">${icon("play")}${done === LESSONS.length ? "복습하기" : "레슨 시작"}</a>
    </div>
    <div class="g-flow hint">${["설명", "자주 하는 실수", "해석할 때", "확인 문제", "써 보기", "토익 연습"].map((s, i) => `<span><b>${i + 1}</b>${s}</span>`).join(icon("chevron"))}</div>
    ${STAGES.map(([key, step, name, desc]) => {
      const list = LESSONS.filter((l) => l.stage === key).map((l) => LESSON_BY_ID[l.id]);
      const n = list.filter((l) => isDone(l.id)).length;
      return `<section class="g-stage">
        <div class="g-stage-head"><span class="badge badge-accent">${step}</span><h3>${name}</h3><span class="hint">${desc} · ${n}/${list.length}</span></div>
        <div class="g-grid">${list.map((l) => {
          const p = prog()[l.id];
          const status = p?.done ? `<span class="badge badge-good">${icon("check")}완료 · ${esc(p.quiz)}/4</span>`
            : p?.last ? `<span class="badge">배우는 중</span>` : "";
          return `<a class="g-card ${p?.done ? "done" : ""} ${l.id === next.id ? "next" : ""}" href="#/grammar/${l.id}">
            <span class="g-no">${l.no}</span>
            <div><b>${esc(l.title)}</b><p>${esc(l.summary)}</p>${status}</div></a>`;
        }).join("")}</div></section>`;
    }).join("")}`;
}

// ---------------------------------------------------------------------------
// 레슨 한 개
// ---------------------------------------------------------------------------
function renderLesson(l) {
  const p = (prog()[l.id] ||= {});
  p.last = Date.now();
  save();
  const stage = STAGES.find((s) => s[0] === l.stage);
  const prev = LESSONS[l.no - 2], next = LESSONS[l.no];
  sec.innerHTML = `
    <a class="link back" href="#/grammar">${icon("left")}레슨 목록</a>
    <div class="g-head">
      <p class="eyebrow">${stage[1]} · ${stage[2]} · 레슨 ${l.no}/${LESSONS.length}</p>
      <h1>${esc(l.title)}</h1>
      <p class="g-summary">${esc(l.summary)}</p>
      <nav class="g-steps" aria-label="레슨 순서">${[["gExplain", "설명"], ["gMistake", "실수"], ["gRead", "해석할 때"], ["gQuiz", "확인 문제"], ["gWrite", "써 보기"], ["gToeic", "토익 연습"]]
        .map(([id, t], i) => `<a href="#" data-jump="${id}"><b>${i + 1}</b>${t}</a>`).join("")}</nav>
    </div>

    <div class="card g-why">${icon("sparkles")}<p><b>왜 배워요?</b> ${esc(l.why)}</p></div>

    <section class="card" id="gExplain">
      <div class="card-head"><h3><span class="g-step">1</span>핵심 설명</h3><span class="hint">예문의 ${icon("volume")}를 누르면 읽어 줘요</span></div>
      ${l.points.map((pt) => `<div class="g-point">
        <h4>${esc(pt.h)}</h4><p>${esc(pt.body)}</p>
        <ul class="g-ex">${pt.ex.map(([en, ko]) => `<li><button class="icon-btn sm" data-say="${esc(plain(en))}" title="듣기">${icon("volume")}</button><div><span class="en">${hl(en)}</span><span class="ko">${esc(ko)}</span></div></li>`).join("")}</ul>
      </div>`).join("")}
    </section>

    <section class="card" id="gMistake">
      <div class="card-head"><h3><span class="g-step">2</span>자주 하는 실수</h3></div>
      <div class="g-mistakes">${l.mistakes.map(([w, r, why]) => `<div class="g-mis">
        <div class="note-wrong">${esc(w)}</div><div class="note-right">${esc(r)}</div><p class="hint small">${esc(why)}</p></div>`).join("")}</div>
    </section>

    <section class="card" id="gRead">
      <div class="card-head"><h3><span class="g-step">3</span>${icon("book")}해석할 때</h3><span class="hint">읽기와 연결</span></div>
      <p>${esc(l.read.tip)}</p>
      <div class="chunks g-chunks">${l.read.chunks.map(([en, ko]) => `<span class="chunk">${esc(en)}<small>${esc(ko)}</small></span>`).join("")}</div>
      <p class="reveal" tabindex="0" title="눌러서 보기">${esc(l.read.natural)}</p>
      <p class="hint small">덩어리별 뜻을 보고 먼저 자연스럽게 해석해 본 뒤, 위 칸을 눌러 확인하세요.</p>
      <div class="g-link-row">
        <button class="primary" id="gPassage">${icon("wand")}이 문법이 들어간 지문 해석하기</button>
        <span class="hint small">AI가 이 문법을 3번 이상 쓴 짧은 지문을 만들어 해석 화면으로 보내요</span>
      </div>
    </section>

    <section class="card" id="gQuiz">
      <div class="card-head"><h3><span class="g-step">4</span>확인 문제</h3><span class="hint">${p.quiz != null ? `최고 ${esc(p.quiz)}/4` : "4문제 · 바로 채점"}</span></div>
      <div id="gQuizBox"></div>
    </section>

    <section class="card" id="gWrite">
      <div class="card-head"><h3><span class="g-step">5</span>${icon("pen")}써 보기</h3><span class="hint">쓰기와 연결 · 한국어를 영어로</span></div>
      <div class="g-write">${l.write.map(([ko, , hint], i) => `<div class="g-witem">
        <label for="gw${i}"><span class="g-wno">${i + 1}</span>${esc(ko)}</label>
        <input id="gw${i}" autocomplete="off" spellcheck="false" placeholder="영어로 써 보세요">
        <details class="g-hint"><summary>힌트</summary>${esc(hint)}</details>
        <div class="g-wres" id="gwr${i}"></div></div>`).join("")}</div>
      <div class="row between wrap">
        <button class="ghost" id="gModel">${icon("eye")}모범 답안만 보기</button>
        <button class="primary" id="gCheck">${icon("check")}AI에게 확인받기</button>
      </div>
      <p class="hint small g-sum" id="gSum"></p>
      <div class="g-link-row">
        <button id="gLong">${icon("pen")}영작 과제로 길게 써 보기</button>
        <span class="hint small">이 문법을 여러 번 써야 하는 영작 과제를 받아 첨삭까지 받아요</span>
      </div>
    </section>

    <section class="card" id="gToeic">
      <div class="card-head"><h3><span class="g-step">6</span>${icon("clipboard")}토익 문제로 연습</h3></div>
      <div class="g-tip">${icon("target")}<p>${esc(l.toeic)}</p></div>
      <div class="row wrap">
        <button class="primary" id="gPart5">${icon("play")}Part 5 · ${esc(l.focus)} 5문제</button>
        ${l.lc ? `<button id="gLc">${icon("headphones")}LC Part ${l.lc} 듣기 연습</button>` : ""}
      </div>
    </section>

    <div class="g-nav">
      ${prev ? `<a class="btn" href="#/grammar/${prev.id}">${icon("left")}${esc(prev.title)}</a>` : "<span></span>"}
      ${next ? `<a class="btn primary" href="#/grammar/${next.id}">${esc(next.title)}${icon("chevron")}</a>` : `<a class="btn primary" href="#/grammar">${icon("check")}레슨 목록으로</a>`}
    </div>`;

  window.scrollTo(0, 0);
  $$("[data-jump]", sec).forEach((a) => (a.onclick = (e) => { e.preventDefault(); $(`#${a.dataset.jump}`, sec).scrollIntoView({ behavior: "smooth", block: "start" }); }));
  $$("[data-say]", sec).forEach((b) => (b.onclick = () => speak(b.dataset.say)));
  $(".reveal", sec).onclick = (e) => e.currentTarget.classList.add("shown");
  $("#gPassage", sec).onclick = () => grammarPassage(l);
  $("#gLong", sec).onclick = () => startGrammarWriting(l);
  $("#gPart5", sec).onclick = () => startPractice("5", 5, l.focus);
  $("#gLc", sec)?.addEventListener("click", () => startPractice(`lc${l.lc}`, 5));
  $("#gModel", sec).onclick = () => showModels(l);
  $("#gCheck", sec).onclick = () => checkWriting(l);
  $$(".g-witem input", sec).forEach((inp, i, all) => inp.addEventListener("keydown", (e) => {
    if (e.key !== "Enter" || e.isComposing) return;
    e.preventDefault();
    if (all[i + 1]) all[i + 1].focus(); else checkWriting(l);
  }));
  renderQuiz(l);
}

// 4. 확인 문제: 고르면 바로 정답과 해설
function renderQuiz(l) {
  const box = $("#gQuizBox", sec);
  const answers = [];
  box.innerHTML = l.quiz.map(([q, choices], i) => `<div class="g-q" data-q="${i}">
    <p><b>Q${i + 1}.</b> ${esc(q)}</p>
    <div class="g-choices">${shuffle(choices.map((c, j) => `<button class="g-choice" data-c="${j}">${esc(c)}</button>`)).join("")}</div>
    <div class="g-exp hidden"></div></div>`).join("") + `<div class="g-qres" id="gQres"></div>`;
  $$(".g-q", box).forEach((qel) => {
    const i = +qel.dataset.q, [, choices, ans, exp] = l.quiz[i];
    $$(".g-choice", qel).forEach((b) => (b.onclick = () => {
      if (answers[i] != null) return;
      const pick = +b.dataset.c, ok = pick === ans;
      answers[i] = ok;
      $$(".g-choice", qel).forEach((x) => { const j = +x.dataset.c; x.disabled = true; x.classList.toggle("right", j === ans); x.classList.toggle("wrong", j === pick && !ok); });
      const e = $(".g-exp", qel);
      e.innerHTML = `<b class="${ok ? "up" : "down"}">${ok ? "정답!" : `오답 · 정답은 ${esc(choices[ans])}`}</b> ${esc(exp)}`;
      e.classList.remove("hidden");
      if (answers.filter((x) => x != null).length === l.quiz.length) finishQuiz(l, answers.filter(Boolean).length);
    }));
  });
}

function finishQuiz(l, score) {
  const p = prog()[l.id], first = !p.done;
  p.quiz = Math.max(p.quiz ?? 0, score);
  if (score >= 3 && !p.done) p.done = new Date().toISOString().slice(0, 10);
  save();
  logActivity("grammar");
  const out = $("#gQres", sec);
  out.innerHTML = `<div class="g-qsum ${score >= 3 ? "good" : ""}">
    <b>${score}/4</b><span>${score === 4 ? "완벽해요! 이제 직접 써 볼까요?" : score >= 3 ? "잘했어요! 틀린 문제의 해설을 한 번 더 읽어 보세요." : "조금 더 연습해요. 위 설명과 실수 부분을 다시 보고 풀어 보세요."}</span>
    <button class="sm ghost" id="gRetry">${icon("repeat")}다시 풀기</button></div>`;
  $("#gRetry", out).onclick = () => renderQuiz(l);
  if (first && p.done) {
    celebrate("📘", `레슨 ${l.no} 완료!`, l.title);
  }
}

// 5. 써 보기
function showModels(l) {
  l.write.forEach(([, model], i) => {
    const r = $(`#gwr${i}`, sec);
    if (!r.innerHTML) r.innerHTML = `<div class="g-model">${icon("check")}모범 답안 <b>${esc(model)}</b><button class="icon-btn sm" data-say="${esc(model)}" title="듣기">${icon("volume")}</button></div>`;
  });
  $$("#gWrite [data-say]", sec).forEach((b) => (b.onclick = () => speak(b.dataset.say)));
}

async function checkWriting(l) {
  const items = l.write.map(([ko, model], i) => ({ ko, model, answer: $(`#gw${i}`, sec).value.trim() }));
  const filled = items.map((it, i) => ({ ...it, i })).filter((it) => it.answer);
  if (!filled.length) { toast("한 문장 이상 써 주세요"); return $("#gw0", sec).focus(); }
  const btn = $("#gCheck", sec);
  busy(btn, true, "확인 중…");
  try {
    const res = await api("/api/grammar-check", {
      lesson: l.title, point: `${l.summary} ${l.points.map((p) => p.h).join(" / ")}`.slice(0, 400),
      items: filled.map(({ ko, model, answer }) => ({ ko, model, answer })),
    });
    filled.forEach((it, k) => {
      const r = res.results[k];
      $(`#gwr${it.i}`, sec).innerHTML = `<div class="g-fb ${r.ok ? "g-ok" : "g-fix"}">
        <div class="g-fb-head">${r.ok ? `${icon("check")}<b>맞았어요</b>` : `${icon("pen")}<b>이렇게 고쳐요</b>`}</div>
        ${r.ok ? "" : `<div class="note-wrong">${esc(it.answer)}</div><div class="note-right">${esc(r.corrected)}</div>`}
        <p>${esc(r.explanation_ko)}</p>
        <p class="hint small">모범 답안 · ${esc(it.model)}</p></div>`;
    });
    const ok = res.results.filter((r) => r.ok).length;
    $("#gSum", sec).textContent = `${filled.length}문장 중 ${ok}문장 정답 · ${res.summary_ko}`;
    const p = prog()[l.id];
    p.written = (p.written || 0) + 1;
    save();
    logActivity("grammar");
  } catch (e) {
    toast(e.message, "bad");
    showModels(l);
  } finally { busy(btn, false); }
}
