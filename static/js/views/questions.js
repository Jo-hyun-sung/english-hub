// 토익 문제 공통: 보기 그리기 · 채점 표시 · 기록 · 🚩 신고
import { db, save, today, logActivity, emit } from "../core/store.js";
import { $, $$, esc, escQ, icon, ABCD } from "../core/dom.js";
import { addMistakeWord } from "../core/srs.js";
import { toast, busy } from "../core/ui.js";
import { api, aiStatus } from "../core/api.js";
import { matchLesson } from "../data/grammar.js";
import { predictScore, lastTest } from "../core/predict.js";
import { addWrong } from "../core/wrongnote.js";
import { markSeen } from "../core/bank.js";
import { DOC_BREAK } from "../data/part7multi.js";

export const PART_LABEL = { lc1: "LC Part 1", lc2: "LC Part 2", lc3: "LC Part 3", lc4: "LC Part 4", 5: "RC Part 5", 6: "RC Part 6", 7: "RC Part 7", "7m": "RC Part 7 다중" };

let seq = 0;
export const uid = (p = "q") => `${p}${++seq}`;

export const choicesHtml = (name, choices, { textless = false } = {}) =>
  `<div class="choices ${textless ? "choices-row" : ""}">${choices.map((c, j) => `
    <label class="choice"><input type="radio" name="${name}" value="${j}">
      <span class="letter">${ABCD[j]}</span>${textless ? "" : `<span class="ctext">${esc(c)}</span>`}</label>`).join("")}</div>`;

/** 듣기 문제와 함께 보는 표: { title, rows: [[칸, …], …] } 첫 줄이 머리글 */
const graphicHtml = (g) => (!Array.isArray(g?.rows) ? "" : `<table class="graphic"><caption>${esc(g.title)}</caption>${g.rows.map((r, i) =>
  `<tr>${[].concat(r).map((c) => (i ? `<td>${esc(c)}</td>` : `<th>${esc(c)}</th>`)).join("")}</tr>`).join("")}</table>`);

export const questionHtml = (no, q, name, { tag = q.category, textless = false, title = q.question } = {}) => `
  <div class="q">
    <div class="q-head"><span class="q-no">${no}</span><div class="q-text">${escQ(title)}</div>${tag ? `<span class="tag">${esc(tag)}</span>` : ""}</div>
    ${graphicHtml(q.graphic)}
    ${choicesHtml(name, q.choices, { textless })}
    <div class="explain hidden"></div>
  </div>`;

/** 지문. 여러 지문을 함께 읽는 문제면 지문마다 상자를 나눈다 */
export function passageHtml(text) {
  if (!text) return "";
  const docs = text.split(DOC_BREAK);
  return docs.length < 2 ? `<div class="passage">${escQ(text)}</div>`
    : `<div class="passage multi">${docs.map((d, i) => `<div class="doc"><span class="doc-no">지문 ${i + 1}</span>${escQ(d)}</div>`).join("")}</div>`;
}

export const picked = (root, name) => {
  const el = root.querySelector(`input[name="${name}"]:checked`);
  return el ? +el.value : -1;
};

/** 채점 결과를 문제 상자에 표시한다 */
export function markQuestion(box, q, pick, extra = "") {
  const ok = pick === q.answer_index;
  $$(".choice", box).forEach((c, j) => {
    c.classList.toggle("correct", j === q.answer_index);
    c.classList.toggle("wrong", j === pick && !ok);
    c.querySelector("input").disabled = true;
  });
  box.classList.add(ok ? "is-ok" : "is-bad");
  $(".q-no", box).innerHTML = icon(ok ? "check" : "x");
  const ex = $(".explain", box);
  // 문법 유형 문제를 틀렸으면 관련 레슨으로 (유형 이름으로만 찾아서 엉뚱한 연결을 줄인다)
  const lesson = !ok && matchLesson(q.category);
  const learn = lesson ? `<a class="link small g-qlink" href="#/grammar/${lesson.id}">${icon("book")}헷갈린다면: 문법 레슨 ${lesson.no} · ${esc(lesson.title)}</a>` : "";
  ex.innerHTML = `<div><b>정답 ${ABCD[q.answer_index]}</b>${pick < 0 ? " · 답을 고르지 않았어요" : ""}</div><div>${esc(q.explanation_ko)}</div>${learn}${extra}`;
  ex.classList.remove("hidden");
  addAskBox(ex, box, q, pick, ok);
  return ok;
}

// ---------------------------------------------------------------------------
// ❓ 이 문제 질문하기: 해설로 부족하면 AI 튜터에게 이어서 묻는다
// ---------------------------------------------------------------------------
const QUICK_BAD = ["내 답은 왜 틀렸어요?", "문장 전체를 해석해 주세요", "비슷한 문제 하나 더 내 주세요"];
const QUICK_OK = ["다른 보기는 왜 안 돼요?", "문장 전체를 해석해 주세요", "비슷한 문제 하나 더 내 주세요"];
const MAX_TURNS = 5;

/** 같은 화면의 지문·듣기 대본 (질문하는 순간에 읽는다: LC는 채점 뒤에 대본이 바뀐다) */
const contextOf = (box) => ((box.parentElement?.querySelector(":scope > .passage, :scope > .script") || $(".explain .script", box))?.innerText || "").slice(0, 4000);

function addAskBox(ex, box, q, pick, ok) {
  const wrap = document.createElement("div");
  wrap.className = "ask";
  wrap.innerHTML = `<button class="link ask-open">${icon("message")}${ok ? "더 궁금한 게 있어요" : "이 문제 질문하기"}</button>`;
  ex.appendChild(wrap);
  const history = [];
  $(".ask-open", wrap).onclick = async () => {
    if (!(await aiStatus()).ready) {
      wrap.innerHTML = `<p class="hint small">질문하기는 AI가 답해요. <a href="#/settings">설정 → AI 연결</a>에서 키를 넣으면 쓸 수 있어요 (Gemini는 무료).</p>`;
      return;
    }
    wrap.innerHTML = `<div class="ask-log"></div>
      <div class="ask-quick">${(ok ? QUICK_OK : QUICK_BAD).map((t) => `<button class="chip-btn" type="button">${t}</button>`).join("")}</div>
      <form class="ask-form"><input maxlength="400" placeholder="해설에서 이해 안 되는 부분을 물어보세요" aria-label="질문"><button class="sm primary">${icon("send")}</button></form>
      <p class="hint small">AI 튜터가 이 문제와 지문만 보고 답해요. 최대 ${MAX_TURNS}번까지 물어볼 수 있어요.</p>`;
    const log = $(".ask-log", wrap), input = $("input", wrap), btn = $(".ask-form button", wrap);
    const add = (role, text) => {
      log.insertAdjacentHTML("beforeend", `<div class="ask-msg ${role}">${esc(text).replace(/\n/g, "<br>")}</div>`);
      return log.lastElementChild;
    };
    const send = async (msg) => {
      msg = msg.trim();
      if (!msg || btn.disabled) return;
      if (history.length / 2 >= MAX_TURNS) { toast("이 문제는 여기까지! 레슨이나 오답 노트로 복습해 보세요."); return; }
      add("user", msg);
      input.value = "";
      const wait = add("tutor wait", "생각하는 중…");
      busy(btn, true);
      $$(".ask-quick button", wrap).forEach((b) => (b.disabled = true));
      try {
        const r = await api("/api/question-ask", {
          question: q.question + (q.graphic ? `\n[표] ${q.graphic.title}\n${q.graphic.rows.map((r) => [].concat(r).join(" | ")).join("\n")}` : ""), choices: q.choices, answer_index: q.answer_index, picked: pick,
          category: q.category || "", explanation_ko: q.explanation_ko || "", context: contextOf(box),
          history: history.slice(-8), message: msg,
        });
        wait.classList.remove("wait");
        wait.innerHTML = esc(r.reply_ko).replace(/\n/g, "<br>");
        history.push({ role: "user", text: msg }, { role: "tutor", text: r.reply_ko.slice(0, 1500) });
        logActivity("ask");
      } catch (e) {
        wait.remove();
        log.lastElementChild?.remove();
        input.value = msg;
        toast(e.message, "bad");
      } finally {
        busy(btn, false);
        $$(".ask-quick button", wrap).forEach((b) => (b.disabled = false));
      }
    };
    $$(".ask-quick button", wrap).forEach((b) => (b.onclick = () => send(b.textContent)));
    $(".ask-form", wrap).onsubmit = (e) => { e.preventDefault(); send(input.value); };
    input.focus();
  };
}

/** 정답/오답 기록 (section: rc | lc, part: PART_LABEL의 키, level: 문제를 만든 난이도, exam: 시험 중에 푼 문제면 그 시험의 date).
 *  신고하면 되돌릴 수 있게 기록 정보를 돌려준다 */
export function recordToeic(q, ok, passage = "", section = "rc", { part = "", level = db.settings.level, exam = 0 } = {}) {
  const t = db.toeic;
  t.total++; if (ok) t.correct++;
  const sec = (t[section] ||= { correct: 0, total: 0 });
  sec.total++; if (ok) sec.correct++;
  const c = (t.cats[q.category] ||= { correct: 0, total: 0 });
  c.total++; if (ok) c.correct++;
  const d = (db.days[today()] ||= {});
  d[`${section}_total`] = (d[`${section}_total`] || 0) + 1;
  if (ok) d[`${section}_ok`] = (d[`${section}_ok`] || 0) + 1;
  if (part) d[`p_${part}`] = (d[`p_${part}`] || 0) + 1; // 오늘의 코스가 어느 파트를 풀었는지 본다
  let wrongId = null;
  if (!ok) {
    wrongId = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    db.wrong = addWrong(db.wrong, { ...q, passage, section, part, id: wrongId, date: Date.now() });
    addMistakeWord(q);
  }
  if (section === "lc" && !exam) adaptRate(ok); // 시험은 1.0배로 고정이라 연습 속도와 상관없다
  if (q.bank) db.bankSeen = markSeen(db.bankSeen, [q.bank]); // 문제 은행: 푼 문제는 뒤로 미룬다
  const stamp = Date.now() + Math.random();
  (t.recent ||= []).push({ s: section, ok: ok ? 1 : 0, lv: level, t: stamp, ...(exam && { x: exam }) });
  if (t.recent.length > 300) t.recent.splice(0, t.recent.length - 300);
  trackPrediction();
  logActivity(ok ? "toeic_ok" : "toeic");
  emit("toeic");
  return { section, part, wrongId, day: today(), stamp };
}

// ---------------------------------------------------------------------------
// 📈 예상 점수
// ---------------------------------------------------------------------------
export const prediction = () => predictScore(db.toeic.recent || [], lastTest(db.tests));

let predBefore, predTimer;
/** 문제를 다 채점하고 잠시 뒤 예상 점수가 바뀌었으면 알려 준다 (한 세트에 한 번) */
function trackPrediction() {
  if (predBefore === undefined) predBefore = prediction().total;
  clearTimeout(predTimer);
  predTimer = setTimeout(() => {
    const p = prediction();
    if (p.ready) {
      (db.predHist ||= {})[today()] = p.total;
      save();
      const diff = predBefore == null ? null : p.total - predBefore;
      if (predBefore == null) toast(`📈 예상 점수가 생겼어요: ${p.total}점 (LC ${p.lc.score} · RC ${p.rc.score})`, "good");
      else if (Math.abs(diff) >= 5) toast(`📈 예상 점수 ${predBefore} → ${p.total}점 (${diff > 0 ? "+" : ""}${diff})`, diff > 0 ? "good" : "");
    }
    predBefore = undefined;
  }, 2500);
}

/**
 * 🎧 듣기 속도 자동 조절: 최근 LC 8~10문제 정답률이 85% 이상이면 0.1배 빠르게, 40% 이하면 0.1배 느리게 (0.8~1.2배).
 * 바꾼 뒤에는 기록을 비워서 새 속도로 다시 8문제 이상 푼 뒤에 판단한다.
 */
export function nextRate(rate, recent) {
  if (recent.length < 8) return rate;
  const acc = recent.reduce((a, b) => a + b, 0) / recent.length;
  const cur = Math.round(rate * 10) / 10;
  if (acc >= 0.85 && cur < 1.2) return Math.round((cur + 0.1) * 10) / 10;
  if (acc <= 0.4 && cur > 0.8) return Math.round((cur - 0.1) * 10) / 10;
  return rate;
}

function adaptRate(ok) {
  if (db.settings.autoRate === false) return;
  const recent = (db.lcRecent ||= []);
  recent.push(ok ? 1 : 0);
  if (recent.length > 10) recent.shift();
  const before = db.settings.rate, after = nextRate(before, recent);
  if (after === before) return;
  db.settings.rate = after;
  db.lcRecent = [];
  save();
  setTimeout(() => toast(after > before
    ? `🎧 LC 정답률이 높아서 듣기 속도를 ${after.toFixed(1)}배로 올렸어요`
    : `🎧 조금 어려워 보여서 듣기 속도를 ${after.toFixed(1)}배로 낮췄어요`, "good"), 900);
}

/** 🚩 이상한 문제 신고: 통계·오답 노트에서 빼고 신고 목록에 남긴다 */
export function reportQuestion(q, ok, rec) {
  const dec = (o, k) => { if (o && o[k] > 0) o[k]--; };
  dec(db.toeic, "total"); if (ok) dec(db.toeic, "correct");
  const sec = db.toeic[rec?.section]; dec(sec, "total"); if (ok) dec(sec, "correct");
  const c = db.toeic.cats[q.category]; dec(c, "total"); if (ok) dec(c, "correct");
  if (c && c.total === 0) delete db.toeic.cats[q.category];
  const d = db.days[rec?.day];
  if (d) { dec(d, `p_${rec.part}`); dec(d, `${rec.section}_total`); if (ok) dec(d, `${rec.section}_ok`); }
  if (rec?.wrongId) db.wrong = db.wrong.filter((w) => w.id !== rec.wrongId);
  if (rec?.stamp && db.toeic.recent) db.toeic.recent = db.toeic.recent.filter((r) => r.t !== rec.stamp);
  db.reported.unshift({ question: q.question, choices: q.choices, answer_index: q.answer_index, date: Date.now() });
  db.reported = db.reported.slice(0, 100);
  save();
  emit("toeic");
}

export function addReportLink(box, q, ok, rec) {
  const ex = $(".explain", box);
  const b = document.createElement("button");
  b.className = "link report";
  b.innerHTML = `${icon("flag")}문제가 이상해요`;
  b.onclick = () => {
    reportQuestion(q, ok, rec);
    b.outerHTML = `<span class="hint">신고했어요. 이 문제는 통계와 오답 노트에서 뺐어요.</span>`;
  };
  ex.appendChild(b);
}

export const verifiedBadge = (v) => (v
  ? `<span class="badge badge-good">${icon("check")}AI 정답 검증</span>`
  : `<span class="badge">검증 안 됨</span>`);
export const bankBadge = () => `<span class="badge badge-good">${icon("check")}문제 은행</span>`;

/** 결과 요약 줄 */
export const scoreLine = (ok, n) =>
  `<div class="score-line"><b>${n}문제 중 ${ok}문제 정답</b><span class="score-pct ${ok / n >= 0.8 ? "good" : ok / n < 0.5 ? "bad" : ""}">${Math.round((ok / n) * 100)}%</span></div>`;

/**
 * RC 문제 세트를 그린다 (연습 · 오답 노트).
 * 문제에 audio(재생 버튼을 만드는 함수) · photo · textless(보기를 글로 보여 주지 않음) · reveal(채점 뒤에 보여 줄 HTML을 만드는 함수)이 있으면 듣기 문제로 그린다.
 * opts.onAnswer(q, ok, set) → 기록 정보(rec), 다시 풀기(retry)면 해설 아래에 보여 줄 문구 / opts.actions: [[label, fn, primary?]]
 */
export function renderQuestionSet(container, set, { onAnswer, retry = false, head = "", actions = [] } = {}) {
  const id = uid("rc");
  const n = set.questions.length;
  container.innerHTML = `<div class="card qset">
    ${head ? `<div class="qset-head">${head}</div>` : ""}
    ${passageHtml(set.passage)}
    ${set.questions.map((q, i) => questionHtml(i + 1, q, `${id}-${i}`, { title: q.question, textless: q.textless })).join("")}
    <div class="qset-foot"><span class="hint answered">0 / ${n} 답함</span><span class="grow"></span><button class="primary submit">${retry ? "다시 채점" : "채점하기"}</button></div>
  </div>`;
  const root = container.firstElementChild;
  $$(".q", root).forEach((box, i) => {
    const q = set.questions[i], head = $(".q-head", box);
    if (q.photo) head.insertAdjacentHTML("afterend", `<img class="p1-photo" src="${esc(q.photo)}" alt="Part 1 문제 사진">`);
    if (q.audio) { const top = document.createElement("div"); top.className = "lc-top"; top.append(q.audio()); head.after(top); }
  });
  // 채점 뒤에는 '답함' 표시가 사라지고, 질문 칸 입력도 change 이벤트를 낸다
  const count = () => { const a = $(".answered", root); if (a) a.textContent = `${$$(".choice input:checked", root).length} / ${n} 답함`; };
  root.addEventListener("change", count);
  $(".submit", root).onclick = () => {
    const picks = set.questions.map((_, i) => picked(root, `${id}-${i}`));
    if (picks.includes(-1)) {
      const first = picks.indexOf(-1);
      $$(".q", root)[first].scrollIntoView({ behavior: "smooth", block: "center" });
      $$(".q", root)[first].classList.add("need");
      setTimeout(() => $$(".q", root)[first]?.classList.remove("need"), 1200);
      return;
    }
    let correct = 0;
    set.questions.forEach((q, i) => {
      const box = $$(".q", root)[i];
      const ok = markQuestion(box, q, picks[i], q.reveal?.() ?? "");
      if (ok) correct++;
      const rec = onAnswer?.(q, ok, set);
      if (rec && !retry) addReportLink(box, q, ok, rec);
      if (rec && retry) $(".explain", box).insertAdjacentHTML("beforeend", `<div class="hint small">${esc(rec)}</div>`);
    });
    const foot = $(".qset-foot", root);
    foot.innerHTML = scoreLine(correct, n) + `<span class="grow"></span>` +
      actions.map(([label, , primary], k) => `<button data-act="${k}" class="${primary ? "primary" : ""}">${label}</button>`).join("");
    $$("[data-act]", foot).forEach((b) => (b.onclick = () => actions[+b.dataset.act][1]()));
    if (!retry && correct === n && n >= 3) logActivity("perfect");
  };
}

/** 모의고사용 RC 블록 — 채점은 시험 끝에 한꺼번에 */
export function rcBlock(set, startNo, { part = "", level } = {}) {
  const el = document.createElement("div");
  el.className = "block";
  const id = uid("rc");
  el.innerHTML = `${passageHtml(set.passage)}
    ${set.questions.map((q, i) => questionHtml(startNo + i, q, `${id}-${i}`, { tag: "" })).join("")}`;
  /** record가 false면 표시만 한다 (다시 보기). 답을 고르지 않은 문제는 기록하지 않는다 */
  const grade = ({ record = true, exam = 0 } = {}) => set.questions.map((q, i) => {
    const box = $$(".q", el)[i];
    const pick = picked(el, `${id}-${i}`);
    const ok = markQuestion(box, q, pick, `<span class="tag">${esc(q.category)}</span>`);
    if (record && pick >= 0) recordToeic(q, ok, set.passage, "rc", { part, level: q.level || level, exam });
    return { q, ok, pick };
  });
  return { el, grade, count: set.questions.length };
}
