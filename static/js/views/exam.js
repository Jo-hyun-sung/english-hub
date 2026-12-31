// 🏁 레벨 테스트 · 미니 모의고사 · 실전 모의고사 · 🎯 목표
// 여러 파트를 AI로 만들거나(키가 없으면 문제 은행에서 꺼내) 제한 시간 안에 풀고, 정답률로 토익 점수를 대략 추정한다.
import { db, save, batch, logActivity, DAY, LEVELS } from "../core/store.js";
import { $, $$, esc, icon, shortDate, pct } from "../core/dom.js";
import { api, aiStatus } from "../core/api.js";
import { pickBank, markSeen, fullMock, FULL_PARTS } from "../core/bank.js";
import { toast, errorBox, celebrate, confirmDialog } from "../core/ui.js";
import { gainXP } from "../core/progress.js";
import { stopSpeaking } from "../core/speech.js";
import { lineChart } from "../core/charts.js";
import { buildLcBlock } from "./listening.js";
import { rcBlock, prediction, PART_LABEL } from "./questions.js";
import { weeklyChange, estSection, lastTest } from "../core/predict.js";
import { today } from "../core/store.js";

export const TEST_TYPES = {
  level: {
    name: "레벨 테스트", min: 12, icon: "target", maxPlays: 0, level: "intermediate", // 누가 봐도 같은 기준이 되게 난이도를 고정한다
    desc: "지금 실력과 약점을 확인하고, 목표 점수에 맞는 하루 학습량을 정해요.",
    meta: ["LC 7 · RC 9문제", "약 12분", "난이도 중급 고정"],
    parts: [
      { label: "LC Part 2", sec: "lc", path: "/api/lc/part2", body: { count: 4 } },
      { label: "LC Part 3", sec: "lc", path: "/api/lc/talk", body: { part: "3", sets: 1 } },
      { label: "RC Part 5", sec: "rc", path: "/api/toeic", body: { part: "5", count: 6 } },
      { label: "RC Part 7", sec: "rc", path: "/api/toeic", body: { part: "7", count: 3 } },
    ],
  },
  mock: {
    name: "미니 모의고사", min: 25, icon: "flag", maxPlays: 2,
    desc: "실제 시험처럼 시간 제한이 있고, 듣기는 문제마다 2번까지만 들을 수 있어요.",
    meta: ["LC 15 · RC 20문제", "25분", "듣기 2회"],
    parts: [
      { label: "LC Part 2", sec: "lc", path: "/api/lc/part2", body: { count: 6 } },
      { label: "LC Part 3", sec: "lc", path: "/api/lc/talk", body: { part: "3", sets: 2 } },
      { label: "LC Part 4", sec: "lc", path: "/api/lc/talk", body: { part: "4", sets: 1 } },
      { label: "RC Part 5", sec: "rc", path: "/api/toeic", body: { part: "5", count: 10 } },
      { label: "RC Part 6", sec: "rc", path: "/api/toeic", body: { part: "6" } },
      { label: "RC Part 7", sec: "rc", path: "/api/toeic", body: { part: "7", count: 3 } },
      { label: "RC Part 7", sec: "rc", path: "/api/toeic", body: { part: "7", count: 3 } },
    ],
  },
  full: {
    name: "실전 모의고사", min: 120, icon: "award", maxPlays: 1, level: "mixed", bank: true, // 문제 은행에서만 낸다
    desc: "실제 토익과 문제 수·시간이 같아요. 문제 은행에서 난이도를 섞어 뽑아서 AI 없이 바로 시작해요.",
    meta: ["LC 100 · RC 100문제", "120분", "듣기 1회"],
    parts: FULL_PARTS.map((part) => ({ label: PART_LABEL[part], sec: part.startsWith("lc") ? "lc" : "rc", part })),
  },
};
const LEVEL_NAME = { ...LEVELS, mixed: "혼합" };

/** 시험 구성의 한 줄이 어느 파트인지 (PART_LABEL의 키) */
const partId = (p) => p.part || (p.path === "/api/lc/part2" ? "lc2" : p.path === "/api/lc/talk" ? `lc${p.body.part}` : p.body.part);

const testLevel = (T) => T.level || db.settings.level;
export const latestScore = () => lastTest(db.tests)?.total ?? null;
export const isTesting = () => !!test?.running;

let test = null;
let panel = null;
let shown = false; // 결과나 다시 보기 화면이 떠 있는지. 다른 화면에 다녀와도 해설을 계속 볼 수 있게 그대로 둔다

// ---------------------------------------------------------------------------
// 진행 중인 시험 보관: 새로고침하거나 창을 닫아도 문제 · 답 · 남은 시간 · 들은 횟수가 남는다
// ---------------------------------------------------------------------------
const SESSION = "englishHub.exam";

function loadSession() {
  try {
    const s = JSON.parse(localStorage.getItem(SESSION) || "null");
    return s && TEST_TYPES[s.type] && Array.isArray(s.results) ? s : null;
  } catch { return null; }
}
export const clearSession = () => { try { localStorage.removeItem(SESSION); } catch {} };
const picksOf = (blocks) => blocks.map((b) => $$(".q", b.el).map((q) => +(q.querySelector(".choice input:checked")?.value ?? -1)));
function setPicks(blocks, all) {
  all?.forEach((picks, i) => picks.forEach((v, j) => {
    const input = v >= 0 && $$(".choice input", $$(".q", blocks[i]?.el)[j])[v];
    if (input) input.checked = true;
  }));
}
function keepSession() {
  if (!test?.running) return;
  const { id, type, level, end, results, plays } = test;
  const picks = picksOf(test.blocks);
  try { localStorage.setItem(SESSION, JSON.stringify({ id, type, level, end, results, plays, picks })); test.kept = true; }
  catch (e) { test.kept = false; console.warn("시험 보관 실패", e); }
}

// ---------------------------------------------------------------------------
// 다시 보기: 최근 시험 3개의 문제와 내 답을 이 브라우저에만 남긴다 (백업 · 동기화에는 넣지 않는다)
// ---------------------------------------------------------------------------
const REVIEWS = "englishHub.reviews", REVIEW_MAX = 3;

function loadReviews() {
  try {
    const list = JSON.parse(localStorage.getItem(REVIEWS) || "[]");
    return Array.isArray(list) ? list.filter((r) => TEST_TYPES[r?.type]?.parts.length === r.results?.length) : [];
  } catch { return []; }
}
export const clearReviews = () => { try { localStorage.removeItem(REVIEWS); } catch {} };
function keepReview(review) {
  const list = [review, ...loadReviews()].slice(0, REVIEW_MAX);
  for (; list.length; list.pop()) { // 저장 공간이 모자라면 오래된 것부터 뺀다
    try { return localStorage.setItem(REVIEWS, JSON.stringify(list)); } catch (e) { console.warn("다시 보기 보관 실패", e); }
  }
}

function openReview(review) {
  const rec = db.tests.find((t) => t.date === review.date);
  if (!rec) return;
  const T = TEST_TYPES[review.type];
  shown = true;
  panel.innerHTML = `<div class="exam-body"><div class="result-slot"></div>${sheetHtml("다시 들어 볼 수 있어요")}</div>`;
  const blocks = buildBlocks(T, review.results, { level: review.level });
  setPicks(blocks, review.picks);
  for (const b of blocks) b.grade({ record: false });
  $(".result-slot", panel).replaceWith(resultCard({ ...rec, type: review.type }));
  window.scrollTo(0, 0);
}

function resumeCard(s) {
  const T = TEST_TYPES[s.type], left = Math.ceil((s.end - Date.now()) / 60_000);
  panel.innerHTML = `<div class="card focus-card center" id="examResume">
    <div class="test-icon big">${icon(T.icon)}</div><h2>풀던 ${T.name}가 있어요</h2>
    <p class="hint">${left > 0 ? `고른 답은 그대로 남아 있어요. 남은 시간은 약 ${left}분이고, 지금도 줄고 있어요.` : "제한 시간이 끝났어요. 지금까지 고른 답으로 채점할 수 있어요."}</p>
    <div class="row center"><button id="exDrop">그만두기</button><button class="primary" id="exResume">${left > 0 ? "이어서 풀기" : "채점하기"}</button></div></div>`;
  $("#exResume", panel).onclick = () => {
    const now = loadSession(); // 그사이 다른 탭에서 끝냈을 수 있다
    if (now?.id !== s.id) return renderExam(panel);
    test = { ...now, T, running: false, blocks: [] };
    run(now.results, now);
  };
  $("#exDrop", panel).onclick = async () => {
    if (!(await confirmDialog({ title: "시험을 그만둘까요?", body: "지금까지 고른 답이 사라지고 점수는 기록되지 않아요.", ok: "그만두기", danger: true }))) return;
    clearSession();
    renderExam(panel);
  };
}

export function renderExam(root) {
  panel = root;
  if (test || shown) return; // 준비 중이거나 시험 중이거나 결과를 보는 중이면 그대로 둔다
  const kept = loadSession();
  if (kept) return resumeCard(kept);
  root.innerHTML = `
    <div class="exam-grid">
      ${Object.entries(TEST_TYPES).map(([k, T]) => `
        <div class="card test-card">
          <div class="test-icon">${icon(T.icon)}</div>
          <h3>${T.name}</h3>
          <p class="hint">${T.desc}</p>
          <div class="chips">${T.meta.map((m) => `<span class="chip">${m}</span>`).join("")}</div>
          <button class="${k === "level" ? "primary" : ""} wide" data-start="${k}">${k === "level" ? "테스트 시작" : "모의고사 시작"}</button>
        </div>`).join("")}
      <div class="card goal-card" id="goalCard"></div>
      <div class="card pred-card">${predictionHtml()}</div>
    </div>
    <div class="card"><div class="card-head"><h3>시험 기록</h3><span class="hint">예상 점수 · 최근 8회</span></div><div id="examHistory"></div></div>`;
  $$("[data-start]", root).forEach((b) => (b.onclick = () => startTest(b.dataset.start)));
  renderGoalCard($("#goalCard", root));
  renderHistory($("#examHistory", root));
}

function renderHistory(box) {
  if (!db.tests.length) {
    box.innerHTML = `<p class="hint">아직 본 시험이 없어요. 레벨 테스트부터 시작해 보세요.</p>`;
    return;
  }
  const recent = db.tests.filter((t) => !t.partial).slice(-8), reviews = loadReviews();
  box.innerHTML = (recent.length ? scoreChart(recent) : "") + `<table class="table"><thead><tr><th>날짜</th><th>종류</th><th>LC</th><th>RC</th><th>예상 총점</th><th></th></tr></thead><tbody>${
    [...db.tests].reverse().slice(0, 8).map((t) => `<tr><td>${new Date(t.date).toLocaleDateString("ko-KR")}</td><td>${esc(TEST_TYPES[t.type]?.name || t.type)}${t.level ? ` <span class="hint small">${esc(LEVEL_NAME[t.level] || t.level)}</span>` : ""}${t.partial ? ` <span class="hint small">일부만 풂</span>` : ""}</td><td>${esc(t.lc)}</td><td>${esc(t.rc)}</td><td><b>${esc(t.total)}</b></td><td>${
      reviews.some((r) => r.date === t.date) ? `<button class="sm" data-review="${esc(t.date)}">다시 보기</button>` : ""}</td></tr>`).join("")
  }</tbody></table><p class="hint small">최근에 본 시험 ${REVIEW_MAX}개는 문제와 해설을 이 브라우저에서 다시 볼 수 있어요.</p>`;
  $$("[data-review]", box).forEach((b) => (b.onclick = () => openReview(reviews.find((r) => r.date === +b.dataset.review))));
}

export const scoreChart = (tests) => lineChart(
  tests.map((t) => ({ label: shortDate(t.date), value: t.total, tip: `${shortDate(t.date)} ${TEST_TYPES[t.type]?.name || ""}\n예상 ${t.total}점 (LC ${t.lc} · RC ${t.rc})` })),
  { ref: db.goal ? { value: db.goal.target, label: `목표 ${db.goal.target}` } : null, aria: "모의고사 예상 점수 추이" },
);

// ---------------------------------------------------------------------------
// 시험 진행
// ---------------------------------------------------------------------------
/** 문제 은행으로 시험을 꾸민다. 같은 파트가 두 번 나와도 앞에서 고른 지문은 뒤로 미룬다 */
function bankResults(T, level) {
  let seen = db.bankSeen;
  return T.parts.map((p) => {
    const { body } = p, r = pickBank(partId(p), { count: body.count || body.sets || 1, level, seen });
    seen = markSeen(seen, (r.items || r.sets || r.questions).map((x) => x.bank));
    return r;
  });
}

export async function startTest(type) {
  const T = TEST_TYPES[type];
  shown = false;
  if (test?.running || loadSession()) { // 풀던 시험을 말없이 버리지 않는다
    toast("풀던 시험이 있어요. 먼저 끝내거나 그만둬 주세요.");
    return renderExam(panel);
  }
  stopSpeaking();
  test = { id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`, type, T, level: testLevel(T), running: false, blocks: [], plays: {} };
  const me = test;
  if (T.bank) return run(fullMock(db.bankSeen).map((p) => p.result));
  const { ready } = await aiStatus();
  if (test !== me) return;
  if (!ready) return run(bankResults(T, me.level));
  panel.innerHTML = `<div class="card focus-card center">
    <div class="test-icon big">${icon(T.icon)}</div><h2>${T.name} 준비 중</h2>
    <p class="hint">AI가 문제를 만들고 정답을 검증하고 있어요. 30초~1분 정도 걸려요.</p>
    <div class="meter"><i id="genBar" style="width:4%"></i></div><p class="hint" id="genLabel">시작하는 중…</p>
    <button id="genCancel">취소</button></div>`;
  $("#genCancel", panel).onclick = () => { test = null; renderExam(panel); };

  // 무료 사용량 제한을 고려해 2개씩만 동시에 요청한다
  const results = new Array(T.parts.length);
  let done = 0, next = 0, failed = null;
  const worker = async () => {
    while (next < T.parts.length && !failed && test === me) {
      const k = next++;
      const p = T.parts[k];
      try { results[k] = await api(p.path, { ...p.body, level: me.level }); }
      catch (e) { failed = e; return; }
      done++;
      const bar = $("#genBar", panel);
      if (bar) { bar.style.width = `${(done / T.parts.length) * 100}%`; $("#genLabel", panel).textContent = `${p.label} 완성 (${done}/${T.parts.length})`; }
    }
  };
  await Promise.all([worker(), worker()]);
  if (test !== me) return; // 취소됨
  if (failed) {
    test = null;
    panel.innerHTML = `${errorBox(failed)}<div class="row"><button id="tBack">돌아가기</button><button class="primary" id="tRetry">다시 시도</button></div>`;
    $("#tBack", panel).onclick = () => renderExam(panel);
    $("#tRetry", panel).onclick = () => startTest(type);
    return;
  }
  run(results);
}

const sheetHtml = (lcHint) => `
    <div class="card"><div class="card-head"><h3>${icon("headphones")}LC · 듣기</h3><span class="hint">${lcHint}</span></div><div id="tLC"></div></div>
    <div class="card"><div class="card-head"><h3>${icon("book")}RC · 읽기</h3></div><div id="tRC"></div></div>`;

/** 문제를 그려 #tLC · #tRC에 넣는다. lcOpts(i): i번째 블록의 재생 설정 */
function buildBlocks(T, results, { level, lcOpts = () => ({}) }) {
  const blocks = [];
  let no = 1;
  T.parts.forEach((p, k) => {
    const r = results[k], part = partId(p), target = $(p.sec === "lc" ? "#tLC" : "#tRC", panel);
    if (p.label !== T.parts[k - 1]?.label) target.insertAdjacentHTML("beforeend", `<h4 class="exam-part">${esc(p.label.slice(3))}</h4>`);
    const add = (b) => { b.label = p.label; b.sec = p.sec; blocks.push(b); target.appendChild(b.el); no += b.count; };
    const lc = (kind, x) => add(buildLcBlock(kind, x, { startNo: no, part, level, ...lcOpts(blocks.length) }));
    if (r.items) r.items.forEach((it) => lc(part === "lc1" ? "part1" : "part2", it));
    else if (r.sets) r.sets.forEach((t) => lc("talk", t));
    else add(rcBlock(r, no, { part, level }));
  });
  return blocks;
}

// ---------------------------------------------------------------------------
// 🎧 이어서 재생: 실제 시험처럼 아직 안 들은 듣기를 차례로 들려주고, 문제마다 답할 시간을 둔다
// ---------------------------------------------------------------------------
const PAUSE_SHORT = 5, PAUSE_TALK = 8; // 초. Part 1·2는 문제마다 5초, Part 3·4는 한 문제에 8초
let auto = null;

function autoLabel(html, on = false) {
  const btn = $("#lcAuto", panel);
  if (!btn) return;
  btn.innerHTML = html;
  btn.classList.toggle("on", on);
}
const autoIdle = () => autoLabel(`${icon("play")}<span>듣기<span class="pc"> 이어서 재생</span></span>`);

export function stopAuto() {
  if (!auto) return;
  auto = null;
  stopSpeaking();
  autoIdle();
}

async function toggleAuto() {
  if (auto) return stopAuto();
  const list = test.blocks.filter((b) => b.sec === "lc" && !b.play.used());
  if (!list.length) return toast("듣기를 모두 들었어요");
  const me = (auto = {});
  for (const b of list) {
    if (b.play.used()) continue; // 기다리는 동안 직접 눌러 들은 문제
    b.el.scrollIntoView({ behavior: "smooth", block: "start" });
    autoLabel(`${icon("stop")}<span><span class="pc">듣기 </span>멈춤</span>`, true);
    const heard = await b.play.start();
    if (auto !== me) return;
    if (!heard) return stopAuto(); // 재생 버튼으로 직접 멈췄다
    if (b === list.at(-1)) break;
    for (let s = b.count > 1 ? b.count * PAUSE_TALK : PAUSE_SHORT; s > 0; s--) {
      autoLabel(`${icon("stop")}<span><span class="pc">다음 듣기까지 </span>${s}초</span>`, true);
      await new Promise((r) => setTimeout(r, 1000));
      if (auto !== me) return;
    }
  }
  stopAuto();
}

/** 시험 화면을 만든다. kept가 있으면 보관해 둔 답과 시간으로 이어서 푼다 */
function run(results, kept = null) {
  const { T, level } = test;
  test.results = results;
  panel.innerHTML = `<div class="exam-body">
    <div class="test-bar"><b>${icon(T.icon)}${T.name}</b><span class="grow"></span>
      ${T.maxPlays ? `<button class="sm" id="lcAuto" title="아직 안 들은 듣기를 차례로 들려줘요"></button>` : ""}
      <button class="hint" id="tAnswered" title="안 푼 문제로 이동"></button><span class="timer" id="tTimer"></span><button class="primary sm" id="tSubmit">제출</button></div>
    ${sheetHtml(T.maxPlays ? `문제마다 ${T.maxPlays}번까지 들을 수 있어요. ‘이어서 재생’을 누르면 실제 시험처럼 차례로 나와요.` : "재생 버튼을 눌러 듣고 답을 고르세요")}
    <div class="row center"><button class="primary lg" id="tSubmit2">제출하기</button></div></div>`;
  test.blocks = buildBlocks(T, results, { level, lcOpts: (i) => ({
    maxPlays: T.maxPlays, plays: test.plays[i] || 0, rate: 1, // 시험은 설정한 속도와 상관없이 실제 속도로 듣는다
    onPlay: (n) => { test.plays[i] = n; keepSession(); },
  }) });
  setPicks(test.blocks, kept?.picks);
  const total = test.blocks.reduce((a, b) => a + b.count, 0);
  test.running = true;
  test.end = kept?.end ?? Date.now() + T.min * 60_000;
  keepSession();
  for (const b of test.blocks) b.el.addEventListener("change", keepSession);
  const tick = () => {
    if (!test?.running) return;
    const left = Math.max(0, test.end - Date.now());
    const m = Math.floor(left / 60000), s = Math.floor((left % 60000) / 1000);
    const timer = $("#tTimer", panel);
    timer.innerHTML = `${icon("clock")}${m}:${String(s).padStart(2, "0")}`;
    timer.classList.toggle("warn", left < 120_000);
    $("#tAnswered", panel).innerHTML = `${$$("input:checked", panel).length} / ${total}<span class="pc"> 답함</span>`;
    if (!left) { toast("시간이 끝나 자동으로 제출했어요"); finish(); }
  };
  test.timer = setInterval(tick, 500);
  const submit = async () => {
    const answered = $$("input:checked", panel).length;
    if (answered < total && !(await confirmDialog({ title: "제출할까요?", body: `아직 ${total - answered}문제를 풀지 않았어요. 안 푼 문제는 오답으로 처리돼요.`, ok: "제출" }))) return;
    finish();
  };
  $("#tAnswered", panel).onclick = () => {
    const q = $$(".q", panel).find((x) => !$("input:checked", x));
    if (!q) return toast("모든 문제에 답했어요");
    q.scrollIntoView({ behavior: "smooth", block: "center" });
    $("input", q).focus({ preventScroll: true });
  };
  $("#tSubmit", panel).onclick = submit;
  $("#tSubmit2", panel).onclick = submit;
  if (T.maxPlays) { autoIdle(); $("#lcAuto", panel).onclick = toggleAuto; }
  tick();
}

// 문제마다 저장하면 기록이 많을수록 화면이 오래 멈춘다. 채점이 끝날 때 한 번만 저장한다
const finish = () => batch(gradeExam);

function gradeExam() {
  if (!test?.running) return;
  clearInterval(test.timer);
  test.running = false;
  stopAuto();
  stopSpeaking();
  if (test.kept && loadSession()?.id !== test.id) { // 같은 시험을 두 번 기록하지 않는다
    test = null;
    toast("이 시험은 다른 탭에서 이미 끝냈어요");
    return renderExam(panel);
  }
  clearSession();
  const { T, type, level, results, blocks } = test;
  const date = Date.now(), picks = picksOf(blocks);
  const parts = {};
  const sec = { lc: { ok: 0, n: 0 }, rc: { ok: 0, n: 0 } };
  let answered = 0, count = 0;
  for (const b of blocks) {
    const p = (parts[b.label] ||= { ok: 0, n: 0 });
    for (const r of b.grade({ exam: date })) { count++; if (r.pick >= 0) answered++; p.n++; sec[b.sec].n++; if (r.ok) { p.ok++; sec[b.sec].ok++; } }
  }
  const lc = estSection(sec.lc.ok / Math.max(1, sec.lc.n), level);
  const rc = estSection(sec.rc.ok / Math.max(1, sec.rc.n), level);
  const prev = latestScore();
  const partial = answered < count / 2; // 조금만 풀고 낸 시험은 기록만 남기고 예상 점수에는 넣지 않는다
  const rec = { date, type, level, lc, rc, total: lc + rc, parts, ...(partial && { partial }) };
  db.tests.push(rec);
  save();
  keepReview({ date, type, level, results, picks });
  logActivity("test");
  gainXP(Math.round(({ mock: 80, full: 300 }[type] || 50) * (partial ? answered / count : 1)), T.name);
  test = null;
  shown = true;

  const summary = resultCard(rec, prev);
  $(".test-bar", panel).replaceWith(summary);
  $("#tSubmit2", panel).remove();
  if (!partial && (type === "level" || !db.goal)) renderGoalForm($("#goalAfter", summary), rec.total);
  window.scrollTo(0, 0);
  if (!partial) celebrate("🏁", `예상 ${rec.total}점`, `LC ${lc} · RC ${rc}`);
}

/** 결과 카드. prev: 지난 시험 점수 (다시 보기에서는 없음) */
function resultCard(rec, prev = null) {
  const { level, lc, rc, partial } = rec, T = TEST_TYPES[rec.type];
  const parts = Object.fromEntries(Object.entries(rec.parts || {}).map(([name, p]) => [name, { ok: +p?.ok || 0, n: +p?.n || 0 }])); // 저장된 기록은 백업으로 바뀔 수 있다
  const weak = Object.entries(parts).sort((a, b) => a[1].ok / a[1].n - b[1].ok / b[1].n)[0];
  const summary = document.createElement("div");
  summary.className = "card result-card";
  summary.innerHTML = `
    <div class="hint">${T.name} 결과 · 예상 점수</div>
    <div class="big-num">${esc(rec.total)}<small>점</small></div>
    <div class="result-sub">LC <b>${esc(lc)}</b> · RC <b>${esc(rc)}</b>${prev != null && !partial ? ` · 지난번보다 <b class="${rec.total >= prev ? "up" : "down"}">${rec.total >= prev ? "+" : ""}${rec.total - prev}</b>` : ""}</div>
    ${partial ? `<p class="hint">절반도 풀지 않은 시험이라 예상 점수에는 넣지 않아요.</p>` : ""}
    <p class="hint small">${level === "mixed" ? "난이도를 섞은 문제의" : `${LEVELS[level]} 난이도`} 정답률로 계산한 대략적인 점수예요.${level === "advanced" ? "" : " 실제 시험보다 쉬운 만큼 조금 낮춰 계산했어요."} 실제 토익 점수와 다를 수 있어요.</p>
    <div class="part-bars">${Object.entries(parts).map(([name, p]) => {
      const v = pct(p.ok, p.n);
      return `<div class="pbar"><span>${esc(name)}</span><div class="meter"><i style="width:${v}%" class="${v < 60 ? "low" : ""}"></i></div><b>${p.ok}/${p.n}</b></div>`;
    }).join("")}</div>
    ${weak ? `<div class="alert">${icon("info")}<div>가장 약한 파트는 <b>${esc(weak[0])}</b>예요. 아래 해설을 확인하고, 연습 탭에서 이 파트를 집중해서 풀어 보세요.</div></div>` : ""}
    <div id="goalAfter"></div>
    <div class="row center wrap"><button id="onlyWrong" aria-pressed="false">틀린 문제만 보기</button><button id="rMenu">모의고사 메뉴</button><button class="primary" id="rHome">홈으로</button></div>`;
  $("#rMenu", summary).onclick = () => { stopSpeaking(); shown = false; renderExam(panel); };
  $("#onlyWrong", summary).onclick = (e) => {
    const on = $(".exam-body", panel).classList.toggle("only-wrong");
    e.currentTarget.setAttribute("aria-pressed", on);
    e.currentTarget.textContent = on ? "모든 문제 보기" : "틀린 문제만 보기";
    $$(".exam-part", panel).forEach((h) => { // 틀린 문제가 하나도 없는 파트는 제목도 숨긴다
      let bad = false;
      for (let x = h.nextElementSibling; x && !x.matches(".exam-part"); x = x.nextElementSibling) bad ||= !!$(".q.is-bad", x);
      h.classList.toggle("hidden", on && !bad);
    });
  };
  $("#rHome", summary).onclick = () => (location.hash = "#/home");
  return summary;
}

// ---------------------------------------------------------------------------
// 🎯 목표와 하루 학습량 추천
// ---------------------------------------------------------------------------
export function recommendPlan(current, target, dateStr) {
  const daysLeft = Math.max(1, Math.ceil((new Date(dateStr) - Date.now()) / DAY));
  const gap = Math.max(0, target - (current ?? target - 150));
  const perWeek = (gap / daysLeft) * 7; // 일주일에 올려야 할 점수
  const tier = perWeek > 25 ? 3 : perWeek > 12 ? 2 : perWeek > 5 ? 1 : 0;
  const base = current ?? 600;
  return {
    daysLeft, gap,
    words: [10, 15, 20, 25][tier], rc: [5, 10, 15, 20][tier], lc: [3, 6, 9, 12][tier], speaking: 5,
    level: base < 550 ? "basic" : base < 780 ? "intermediate" : "advanced",
    note: ["여유 있는 계획이에요", "꾸준히 하면 충분해요", "조금 빡빡해요. 하루도 빠지지 말고!", "아주 도전적인 목표예요. 기간을 늘리는 것도 고려해 보세요"][tier],
  };
}

export function goalStatus() {
  const g = db.goal;
  if (!g) return null;
  const p = prediction();
  const cur = p.ready ? p.total : latestScore();
  return { ...g, cur, days: Math.ceil((new Date(g.date) - Date.now()) / DAY), progress: cur ? Math.min(100, Math.round((cur / g.target) * 100)) : 0 };
}

function renderGoalCard(box) {
  const g = goalStatus();
  if (!g) {
    box.innerHTML = `<div class="card-head"><h3>${icon("target")}목표</h3></div><p class="hint">목표 점수와 시험 날짜를 정하면 하루 학습량을 추천해 드려요.</p><div id="goalForm"></div>`;
    renderGoalForm($("#goalForm", box), latestScore(), () => renderExam(panel));
    return;
  }
  box.innerHTML = `<div class="card-head"><h3>${icon("target")}목표</h3><button class="sm ghost" id="goalEdit">${icon("pen")}수정</button></div>
    <div class="goal-nums"><div><span>목표</span><b>${esc(g.target)}</b></div><div><span>시험까지</span><b>${g.days >= 0 ? `D-${g.days}` : "종료"}</b></div><div><span>예상 점수</span><b>${esc(g.cur ?? "–")}</b></div></div>
    <div class="meter"><i style="width:${g.progress}%"></i></div>
    <p class="hint">하루 단어 ${esc(db.daily.count)}개 · RC ${esc(db.settings.plan.rc)} · LC ${esc(db.settings.plan.lc)} · 회화 ${esc(db.settings.plan.speaking)}문장 · ${LEVELS[db.settings.level]}</p>
    <div id="goalForm"></div>`;
  $("#goalEdit", box).onclick = () => renderGoalForm($("#goalForm", box), g.cur, () => renderExam(panel));
}

/** 📈 예상 점수 카드 (홈 · 토익) */
export function predictionHtml({ compact = false } = {}) {
  const p = prediction();
  if (!p.ready) {
    const need = [["LC", p.lc], ["RC", p.rc]].filter(([, s]) => s.score == null).map(([k, s]) => `${k} ${s.need}문제`).join(" · ");
    return `<div class="pred empty">${icon("trending")}<div><b>예상 점수</b><span>${need} 더 풀면 예상 점수가 나와요. 레벨 테스트를 보면 바로 나와요.</span></div></div>`;
  }
  const ch = weeklyChange(db.predHist || {}, today(), p.total);
  const n = p.lc.n + p.rc.n;
  return `<div class="pred">
    <div class="pred-main"><span class="pred-label">${icon("trending")}예상 점수</span>
      <b class="pred-total">${p.total}</b><span class="pred-range">${p.lo}~${p.hi}</span>
      ${ch ? `<span class="pred-ch ${ch > 0 ? "up" : "down"}">${ch > 0 ? "▲" : "▼"} ${Math.abs(ch)} <small>이번 주</small></span>` : ""}</div>
    <div class="pred-secs"><span>LC <b>${p.lc.score}</b></span><span>RC <b>${p.rc.score}</b></span></div>
    ${compact ? "" : `<p class="hint small">${n ? `최근에 푼 ${n}문제${lastTest(db.tests) ? "와 마지막 시험 결과" : ""}` : "마지막 시험 결과"}로 계산한 대략적인 값이에요. 많이 풀수록 범위가 좁아져요. 쉬운 난이도로 푼 문제는 조금 낮게 반영해요.</p>`}
  </div>`;
}

export function renderGoalForm(box, current, onSaved) {
  const def = new Date(Date.now() + 90 * DAY).toLocaleDateString("sv-SE");
  const target = db.goal?.target || Math.min(990, Math.ceil(((current ?? 600) + 150) / 50) * 50);
  box.innerHTML = `<div class="goal-form">
    <div class="row wrap">
      <label class="field"><span class="field-label">목표 점수</span><input type="number" id="gTarget" min="300" max="990" step="5" value="${esc(target)}"></label>
      <label class="field"><span class="field-label">시험 날짜</span><input type="date" id="gDate" value="${esc(db.goal?.date || def)}"></label>
    </div>
    <div id="gPlan"></div></div>`;
  const calc = () => {
    const t = Math.max(300, Math.min(990, +$("#gTarget", box).value || 0));
    const plan = recommendPlan(current, t, $("#gDate", box).value || def);
    $("#gPlan", box).innerHTML = `<div class="plan">
      <p class="hint">D-${plan.daysLeft} · ${current != null ? `현재 약 ${esc(current)}점, 목표까지 <b>${plan.gap}점</b>` : "레벨 테스트를 보면 더 정확해져요"} · ${plan.note}</p>
      <div class="plan-grid">
        <div><span>하루 단어</span><b>${plan.words}개</b></div><div><span>RC</span><b>${plan.rc}문제</b></div>
        <div><span>LC</span><b>${plan.lc}문제</b></div><div><span>회화</span><b>${plan.speaking}문장</b></div>
        <div><span>난이도</span><b>${LEVELS[plan.level]}</b></div></div>
      <button class="primary wide" id="gSave">${icon("check")}이 계획으로 시작</button></div>`;
    $("#gSave", box).onclick = () => {
      db.goal = { target: t, date: $("#gDate", box).value || def, set: Date.now() };
      Object.assign(db.daily, { count: plan.words, level: plan.level });
      db.settings.level = plan.level;
      db.settings.plan = { rc: plan.rc, lc: plan.lc, speaking: plan.speaking };
      save();
      celebrate("🎯", "목표 설정 완료", `${t}점 · D-${plan.daysLeft}`);
      if (onSaved) onSaved();
      else box.innerHTML = `<div class="alert alert-good">${icon("check")}<div>목표 ${t}점, 하루 단어 ${plan.words}개 · RC ${plan.rc} · LC ${plan.lc}문제로 설정했어요.</div></div>`;
    };
  };
  $("#gTarget", box).oninput = calc;
  $("#gDate", box).onchange = calc;
  calc();
}
