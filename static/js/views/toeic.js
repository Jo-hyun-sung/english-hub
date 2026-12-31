// 📝 토익 화면: 연습(LC·RC) · 받아쓰기 · 모의고사 · 오답 노트
import { db, save, on, LEVELS } from "../core/store.js";
import { $, $$, esc, icon } from "../core/dom.js";
import { api, aiStatus } from "../core/api.js";
import { pickBank, BANK_SIZE } from "../core/bank.js";
import { register, go } from "../core/router.js";
import { pageHead, tabsHtml, showTab, pickTab, segmented, showError, loadingCard, empty, confirmDialog } from "../core/ui.js";
import { stopSpeaking } from "../core/speech.js";
import { renderQuestionSet, recordToeic, verifiedBadge, bankBadge, PART_LABEL } from "./questions.js";
import { generateLC, renderDictationIntro, wrongListening } from "./listening.js";
import { renderExam, startTest, isTesting, stopAuto } from "./exam.js";
import { WRONG_GOAL, partOf, isReady, gradeWrong, filterWrong, countBy, uniqueWrong } from "../core/wrongnote.js";
import { startBoss, stopBoss, pauseBoss, resumeBoss, bossIntro } from "./boss.js";

const PARTS = [
  ["lc1", "LC", "Part 1", "사진 묘사"], ["lc2", "LC", "Part 2", "질문-응답"], ["lc3", "LC", "Part 3", "짧은 대화"], ["lc4", "LC", "Part 4", "짧은 담화"],
  ["5", "RC", "Part 5", "단문 빈칸"], ["6", "RC", "Part 6", "장문 빈칸"], ["7", "RC", "Part 7", "독해"], ["7m", "RC", "Part 7", "다중 지문"],
];
const PART_ORDER = PARTS.map(([id]) => id);
const COUNTS = { lc1: [1, 3, 5], lc2: [3, 5, 10], lc3: [1, 2, 3], lc4: [1, 2, 3], 5: [3, 5, 10], 6: [], 7: [2, 3, 5], "7m": [] };
const BANK_ONLY = new Set(["7m"]); // AI로 만들지 않고 문제 은행에서만 낸다
const UNIT = { lc3: "세트", lc4: "세트" };

const SOURCES = [["bank", "문제 은행 <small>바로</small>"], ["ai", "AI가 새로 만들기"]];
const state = { part: "5", count: 5, focus: "", source: "", course: false }; // source가 비어 있으면 AI가 연결됐을 때만 AI로. course: 홈의 오늘의 코스에서 열었는지
let sec, tab = "practice";

register("toeic", {
  title: "토익",
  init(el) {
    sec = el;
    el.innerHTML = `
      ${pageHead("토익", "문제 은행은 모든 파트를 바로 풀 수 있고, AI를 연결하면 새 문제를 계속 만들어요.")}
      ${tabsHtml([["practice", "연습"], ["dictation", "받아쓰기"], ["exam", "모의고사"], ["wrong", `오답 노트 <span class="count" id="wrongCount"></span>`]])}
      <div data-panel="practice">
        <div class="card setup">
          <div class="part-grid">${PARTS.map(([id, kind, name, ko]) => `
            <button type="button" class="part" data-part="${id}"><span class="part-kind ${kind.toLowerCase()}">${kind}</span><b>${name}</b><span>${ko}</span></button>`).join("")}</div>
          <div class="setup-row">
            <div class="field" id="sourceField"><span class="field-label">문제</span><div id="pSource"></div></div>
            <div class="field" id="countField"><span class="field-label" id="countLabel">문항 수</span><div id="pCount"></div></div>
            <div class="field"><span class="field-label">난이도</span><div id="pLevel"></div></div>
            <label class="field grow" id="focusField"><span class="field-label">집중 유형 <small>선택</small></span><input id="pFocus" placeholder="예: 전치사, 관계대명사"></label>
            <button class="primary lg" id="pGen">${icon("play")}문제 풀기</button>
          </div>
        </div>
        <div id="pArea"></div>
      </div>
      <div data-panel="dictation"><div id="dictBox"></div></div>
      <div data-panel="exam"><div id="examPanel"></div></div>
      <div data-panel="wrong"><div id="wrongBox"></div></div>`;
    $$(".tabs [data-tab]", el).forEach((b) => (b.onclick = () => go("toeic", b.dataset.tab)));
    $$(".part", el).forEach((b) => (b.onclick = () => setPart(b.dataset.part)));
    segmented($("#pLevel", el), Object.entries(LEVELS), db.settings.level, (v) => { db.settings.level = v; save(); });
    $("#pFocus", el).oninput = (e) => (state.focus = e.target.value.trim());
    $("#pGen", el).onclick = () => { state.course = false; generate(); };
    setPart(state.part);
    practiceHome();
    renderDictationIntro($("#dictBox", el));
    if (Array.isArray(db.wrong)) { // 예전에 같은 문제가 여러 번 쌓인 기록을 정리한다
      const list = uniqueWrong(db.wrong);
      if (list.length < db.wrong.length) { db.wrong = list; save(); }
    }
    updateWrongCount();
  },
  enter(t) {
    const next = pickTab(sec, t, isTesting() ? "exam" : tab);
    if (next !== tab) { stopAuto(); stopSpeaking(); }
    tab = next;
    showTab(sec, tab);
    if (tab === "practice") resumeBoss(); else pauseBoss();
    if (tab === "exam") renderExam($("#examPanel", sec));
    if (tab === "wrong") renderWrong();
    if (tab === "practice") {
      segmented($("#pLevel", sec), Object.entries(LEVELS), db.settings.level, (v) => { db.settings.level = v; save(); });
      renderSource();
    }
  },
  leave() { stopAuto(); stopSpeaking(); pauseBoss(); },
});

function setPart(part) {
  state.part = part;
  $$(".part", sec).forEach((b) => b.classList.toggle("on", b.dataset.part === part));
  const opts = COUNTS[part];
  $("#countField", sec).classList.toggle("hidden", !opts.length);
  $("#focusField", sec).classList.toggle("hidden", part.startsWith("lc") || BANK_ONLY.has(part));
  $("#sourceField", sec).classList.toggle("hidden", BANK_ONLY.has(part));
  $("#countLabel", sec).textContent = UNIT[part] ? "세트 수" : "문항 수";
  if (opts.length) {
    if (!opts.includes(state.count)) state.count = opts[Math.min(1, opts.length - 1)];
    segmented($("#pCount", sec), opts.map((n) => [n, `${n}${UNIT[part] ? "세트" : "문제"}`]), state.count, (v) => (state.count = +v));
  }
  renderSource();
}

/** 문제를 어디서 가져올지: "bank" | "ai" */
const sourceNow = async () => state.source || ((await aiStatus()).ready ? "ai" : "bank");

async function renderSource() {
  segmented($("#pSource", sec), SOURCES, await sourceNow(), (v) => (state.source = v));
}
on("ai", () => sec && renderSource());

function practiceHome() {
  stopBoss();
  $("#pArea", sec).innerHTML = `<div class="grid-2">
    <div class="card info-card">
      <h3>${icon("sparkles")}문제는 이렇게 만들어져요</h3>
      <p class="hint"><b>문제 은행</b>은 미리 만들어 확인한 문제예요 (RC ${BANK_SIZE.rc}문제 · LC ${BANK_SIZE.lc}문제). 안 푼 문제부터 나와요.</p>
      <ol class="steps-list">
        <li><b>AI가 실전형 문제를 만들어요</b><span>파트별 출제 형식과 난이도를 지켜요.</span></li>
        <li><b>다른 AI 호출이 직접 풀어 봐요</b><span>정답이 엇갈리는 문제는 버려요.</span></li>
        <li><b>그래도 이상하면 신고해 주세요</b><span>${icon("flag")} 신고한 문제는 통계와 오답 노트에서 빠져요.</span></li>
      </ol>
      <p class="hint">LC는 대본을 브라우저가 남녀 목소리로 읽어 줘요. 처음엔 <b>자막</b>을 켜고 시작해도 좋아요.</p>
    </div>
    <div class="card boss-card">
      <div class="boss-emoji">🐉</div>
      <h3>약점 보스전</h3>
      <p class="hint">내가 가장 많이 틀린 유형으로 보스가 나타나요. Part 5 문제 8개, 빨리 맞히면 크리티컬!</p>
      <p class="small">${bossIntro()}</p>
      <button class="primary" id="bossStart">${icon("sword")}도전하기</button>
    </div>
  </div>`;
  $("#bossStart", sec).onclick = () => startBoss($("#pArea", sec), practiceHome);
}

/** 결과 화면에서 처음(파트 선택 · 보스전 안내)으로 돌아간다 */
function backToParts() {
  practiceHome();
  $(".part-grid", sec)?.scrollIntoView({ behavior: "smooth", block: "center" });
}

async function generate() {
  stopBoss();
  const area = $("#pArea", sec);
  const btn = $("#pGen", sec);
  btn.disabled = true;
  area.scrollIntoView({ behavior: "smooth", block: "start" });
  try {
    // 푸는 동안 다른 파트나 난이도를 눌러도, 만든 조건 그대로 기록한다
    const { part, count } = state, focus = BANK_ONLY.has(part) ? "" : state.focus, level = db.settings.level;
    const { course } = state, tag = course ? "오늘의 코스" : "";
    const bank = BANK_ONLY.has(part) || (course && part === "lc1") || (await sourceNow()) === "bank"; // AI로 만드는 Part 1은 사진부터 골라야 해서 코스에서는 쓰지 않는다
    if (part.startsWith("lc")) {
      await generateLC(area, part, count, { again: generate, home: backToParts, bank, wide: course, tag });
      return;
    }
    if (!bank) area.innerHTML = loadingCard("실전형 문제를 만들고 정답을 검증하는 중…", "보통 5~15초 걸려요");
    const set = bank ? pickBank(part, { count, level, focus, seen: db.bankSeen, wide: course }) : await api("/api/toeic", { part, count, focus, level });
    renderQuestionSet(area, set, {
      head: `${bank ? bankBadge() : verifiedBadge(set.verified)}<span class="tag">${PART_LABEL[part]}</span><span class="tag">${LEVELS[level]}</span>${tag ? `<span class="tag">${tag}</span>` : ""}${focus ? `<span class="tag">${esc(focus)}</span>` : ""}`,
      onAnswer: (q, ok, s) => recordToeic(q, ok, s.passage, "rc", { part, level: q.level || level }),
      actions: [[`${icon("left")}파트 선택`, backToParts], ["오답 노트", () => go("toeic", "wrong")], [`${icon("repeat")}새 문제`, generate, true]],
    });
  } catch (e) {
    showError(area, e, generate, backToParts);
  } finally {
    btn.disabled = false;
  }
}

/** 다른 화면(홈 코스·플랜)에서 조건을 정해 바로 문제를 만든다. course면 문항 수를 그대로 쓰고, 안 푼 문제를 난이도보다 먼저 고른다 */
export function startPractice(part, count, focus = "", { course = false } = {}) {
  go("toeic", "practice");
  setPart(part);
  const opts = COUNTS[part];
  if (opts.length) {
    state.count = opts.reduce((best, n) => (Math.abs(n - count) < Math.abs(best - count) ? n : best), opts[0]);
    setPart(part);
    if (course) state.count = count;
  }
  state.course = course;
  state.focus = focus;
  $("#pFocus", sec).value = focus;
  generate();
}

export function startExam(type) {
  go("toeic", "exam");
  startTest(type);
}

// ---------------------------------------------------------------------------
// 오답 노트
// ---------------------------------------------------------------------------
function updateWrongCount() {
  const el = $("#wrongCount", sec);
  if (el) el.textContent = db.wrong.length || "";
}
on("toeic", updateWrongCount);

const WRONG_PAGE = 10;
const wrongFilter = { part: "", cat: "" };

function renderWrong() {
  const box = $("#wrongBox", sec);
  if (!db.wrong.length) {
    box.innerHTML = `<div class="card">${empty("check", "틀린 문제가 없어요", "문제를 풀면 틀린 문제가 여기에 모여요. 서로 다른 날 두 번 연속 맞히면 빠져요.")}</div>`;
    return;
  }
  const parts = countBy(db.wrong, partOf).sort((a, b) => PART_ORDER.indexOf(a[0]) - PART_ORDER.indexOf(b[0]));
  if (!parts.some(([p]) => p === wrongFilter.part)) wrongFilter.part = "";
  const cats = countBy(filterWrong(db.wrong, { part: wrongFilter.part }), (w) => w.category);
  if (!cats.some(([c]) => c === wrongFilter.cat)) wrongFilter.cat = "";
  const found = filterWrong(db.wrong, wrongFilter);
  const ready = found.filter((w) => isReady(w));
  const items = ready.slice(0, WRONG_PAGE);
  const waiting = found.length - ready.length;

  box.innerHTML = `<div class="card wrong-tools">
      <div class="row wrap">
        <div id="wrongPart" role="group" aria-label="파트"></div>
        <select id="wrongCat" aria-label="문제 유형"><option value="">모든 유형</option>${cats.map(([c, n]) => `<option value="${esc(c)}" ${c === wrongFilter.cat ? "selected" : ""}>${esc(c)} (${n})</option>`).join("")}</select>
        <span class="grow"></span>
        <button class="sm ghost" id="wrongClear">${icon("trash")}모두 지우기</button>
      </div>
      <p class="hint">지금 풀 문제 ${ready.length}개${ready.length > WRONG_PAGE ? ` 중 최근 ${WRONG_PAGE}개` : ""}${waiting ? ` · 내일 다시 나올 문제 ${waiting}개` : ""}. 서로 다른 날 ${WRONG_GOAL}번 연속 맞히면 노트에서 빠져요.</p>
    </div><div id="wrongSet"></div>`;
  segmented($("#wrongPart", box), [["", `전체 ${esc(db.wrong.length)}`], ...parts.map(([p, n]) => [p, `${esc(PART_LABEL[p] || p)} <small>${n}</small>`])], wrongFilter.part,
    (v) => { Object.assign(wrongFilter, { part: v, cat: "" }); renderWrong(); });
  $("#wrongCat", box).onchange = (e) => { wrongFilter.cat = e.target.value; renderWrong(); };
  $("#wrongClear", box).onclick = async () => {
    if (!(await confirmDialog({ title: "오답 노트를 비울까요?", body: `틀린 문제 ${esc(db.wrong.length)}개가 모두 지워져요.`, ok: "모두 지우기", danger: true }))) return;
    db.wrong = [];
    save();
    updateWrongCount();
    renderWrong();
  };
  if (!items.length) {
    $("#wrongSet", box).innerHTML = `<div class="card">${empty("check", "오늘 풀 오답은 다 풀었어요", "한 번 맞힌 문제는 기억이 흐려질 때쯤인 내일 다시 나와요.")}</div>`;
    return;
  }
  renderQuestionSet($("#wrongSet", box), {
    passage: "",
    // 화면용 값은 앱이 직접 만든 것만 쓴다. 저장된 오답(백업)에 끼어 있으면 버린다
    questions: items.map(({ reveal, photo, audio, textless, ...w }) => (w.section === "lc" ? wrongListening(w) : { ...w, question: (w.passage ? `[지문]\n${w.passage}\n\n` : "") + w.question })),
  }, {
    retry: true,
    onAnswer: (q, ok) => {
      const w = db.wrong.find((x) => x.id === q.id);
      if (!w) return "";
      const out = gradeWrong(w, ok);
      if (out) db.wrong = db.wrong.filter((x) => x !== w);
      save();
      updateWrongCount();
      return out ? `${WRONG_GOAL}번 연속 맞혀서 노트에서 뺐어요.` : ok ? `${w.hits} / ${WRONG_GOAL}번 맞혔어요. 내일 한 번 더 풀어요.` : "틀린 문제는 노트에 그대로 남아요.";
    },
    actions: [[`${icon("repeat")}다음 문제`, renderWrong, true]],
  });
}
