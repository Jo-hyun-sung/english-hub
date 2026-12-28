// 📝 토익 화면: 연습(LC·RC) · 받아쓰기 · 모의고사 · 오답 노트
import { db, save, on, LEVELS } from "../core/store.js";
import { $, $$, esc, icon } from "../core/dom.js";
import { api } from "../core/api.js";
import { register, go } from "../core/router.js";
import { pageHead, tabsHtml, showTab, segmented, showError, loadingCard, empty, confirmDialog } from "../core/ui.js";
import { stopSpeaking } from "../core/speech.js";
import { renderQuestionSet, recordToeic, verifiedBadge, PART_LABEL } from "./questions.js";
import { generateLC, renderDictationIntro } from "./listening.js";
import { renderExam, startTest, isTesting } from "./exam.js";
import { startBoss, stopBoss, bossIntro } from "./boss.js";

const PARTS = [
  ["lc1", "LC", "Part 1", "사진 묘사"], ["lc2", "LC", "Part 2", "질문-응답"], ["lc3", "LC", "Part 3", "짧은 대화"], ["lc4", "LC", "Part 4", "짧은 담화"],
  ["5", "RC", "Part 5", "단문 빈칸"], ["6", "RC", "Part 6", "장문 빈칸"], ["7", "RC", "Part 7", "독해"],
];
const COUNTS = { lc1: [1, 3, 5], lc2: [3, 5, 10], lc3: [1, 2, 3], lc4: [1, 2, 3], 5: [3, 5, 10], 6: [], 7: [2, 3, 5] };
const UNIT = { lc3: "세트", lc4: "세트" };

const state = { part: "5", count: 5, focus: "" };
let sec, tab = "practice";

register("toeic", {
  title: "토익",
  init(el) {
    sec = el;
    el.innerHTML = `
      ${pageHead("토익", "AI가 만든 실전형 문제를 풀고, 다른 AI 호출이 정답을 한 번 더 검증해요.")}
      ${tabsHtml([["practice", "연습"], ["dictation", "받아쓰기"], ["exam", "모의고사"], ["wrong", `오답 노트 <span class="count" id="wrongCount"></span>`]])}
      <div data-panel="practice">
        <div class="card setup">
          <div class="part-grid">${PARTS.map(([id, kind, name, ko]) => `
            <button type="button" class="part" data-part="${id}"><span class="part-kind ${kind.toLowerCase()}">${kind}</span><b>${name}</b><span>${ko}</span></button>`).join("")}</div>
          <div class="setup-row">
            <div class="field" id="countField"><span class="field-label" id="countLabel">문항 수</span><div id="pCount"></div></div>
            <div class="field"><span class="field-label">난이도</span><div id="pLevel"></div></div>
            <label class="field grow" id="focusField"><span class="field-label">집중 유형 <small>선택</small></span><input id="pFocus" placeholder="예: 전치사, 관계대명사"></label>
            <button class="primary lg" id="pGen">${icon("sparkles")}문제 만들기</button>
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
    $("#pGen", el).onclick = generate;
    setPart(state.part);
    practiceHome();
    renderDictationIntro($("#dictBox", el));
    updateWrongCount();
  },
  enter(t) {
    tab = t || (isTesting() ? "exam" : tab);
    showTab(sec, tab);
    if (tab === "exam") renderExam($("#examPanel", sec));
    if (tab === "wrong") renderWrong();
    if (tab === "practice") segmented($("#pLevel", sec), Object.entries(LEVELS), db.settings.level, (v) => { db.settings.level = v; save(); });
  },
  leave() { stopSpeaking(); },
});

function setPart(part) {
  state.part = part;
  $$(".part", sec).forEach((b) => b.classList.toggle("on", b.dataset.part === part));
  const opts = COUNTS[part];
  $("#countField", sec).classList.toggle("hidden", !opts.length);
  $("#focusField", sec).classList.toggle("hidden", part.startsWith("lc"));
  $("#countLabel", sec).textContent = UNIT[part] ? "세트 수" : "문항 수";
  if (opts.length) {
    if (!opts.includes(state.count)) state.count = opts[Math.min(1, opts.length - 1)];
    segmented($("#pCount", sec), opts.map((n) => [n, `${n}${UNIT[part] ? "세트" : "문제"}`]), state.count, (v) => (state.count = +v));
  }
}

function practiceHome() {
  stopBoss();
  $("#pArea", sec).innerHTML = `<div class="grid-2">
    <div class="card info-card">
      <h3>${icon("sparkles")}문제는 이렇게 만들어져요</h3>
      <ol class="steps-list">
        <li><b>AI가 실전형 문제를 만들어요</b><span>파트별 출제 형식과 난이도를 지켜요.</span></li>
        <li><b>다른 AI 호출이 직접 풀어 봐요</b><span>정답이 엇갈리는 문제는 버려요.</span></li>
        <li><b>그래도 이상하면 신고해 주세요</b><span>${icon("flag")} 신고한 문제는 통계와 오답 노트에서 빠져요.</span></li>
      </ol>
      <p class="hint">LC는 AI가 쓴 대본을 브라우저가 남녀 목소리로 읽어 줘요. 처음엔 <b>자막</b>을 켜고 시작해도 좋아요.</p>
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
    if (state.part.startsWith("lc")) {
      await generateLC(area, state.part, state.count, { again: generate, home: backToParts });
      return;
    }
    area.innerHTML = loadingCard("실전형 문제를 만들고 정답을 검증하는 중…", "보통 5~15초 걸려요");
    const set = await api("/api/toeic", { part: state.part, count: state.count, focus: state.focus, level: db.settings.level });
    renderQuestionSet(area, set, {
      head: `${verifiedBadge(set.verified)}<span class="tag">${PART_LABEL[state.part]}</span><span class="tag">${LEVELS[db.settings.level]}</span>${state.focus ? `<span class="tag">${esc(state.focus)}</span>` : ""}`,
      onAnswer: (q, ok, s) => recordToeic(q, ok, s.passage, "rc"),
      actions: [[`${icon("left")}파트 선택`, backToParts], ["오답 노트", () => go("toeic", "wrong")], [`${icon("repeat")}새 문제`, generate, true]],
    });
  } catch (e) {
    showError(area, e, generate, backToParts);
  } finally {
    btn.disabled = false;
  }
}

/** 다른 화면(홈 코스·리포트)에서 조건을 정해 바로 문제를 만든다 */
export function startPractice(part, count, focus = "") {
  go("toeic", "practice");
  setPart(part);
  const opts = COUNTS[part];
  if (opts.length) {
    state.count = opts.reduce((best, n) => (Math.abs(n - count) < Math.abs(best - count) ? n : best), opts[0]);
    setPart(part);
  }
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

function renderWrong() {
  const box = $("#wrongBox", sec);
  if (!db.wrong.length) {
    box.innerHTML = `<div class="card">${empty("check", "틀린 문제가 없어요", "문제를 풀면 틀린 문제가 여기에 모여요. 다시 풀어서 맞히면 빠져요.")}</div>`;
    return;
  }
  box.innerHTML = `<div class="row between"><span class="hint">틀린 문제 ${db.wrong.length}개 · 최근 20개를 다시 풀어요. 맞히면 노트에서 빠져요.</span>
    <button class="sm ghost" id="wrongClear">${icon("trash")}모두 지우기</button></div><div id="wrongSet"></div>`;
  $("#wrongClear", box).onclick = async () => {
    if (!(await confirmDialog({ title: "오답 노트를 비울까요?", body: `틀린 문제 ${db.wrong.length}개가 모두 지워져요.`, ok: "모두 지우기", danger: true }))) return;
    db.wrong = [];
    save();
    updateWrongCount();
    renderWrong();
  };
  const items = db.wrong.slice(0, 20);
  renderQuestionSet($("#wrongSet", box), {
    passage: "",
    questions: items.map((w) => ({ ...w, question: (w.passage ? `[${w.section === "lc" ? "대본" : "지문"}]\n${w.passage}\n\n` : "") + w.question })),
  }, {
    retry: true,
    onAnswer: (q, ok) => {
      if (ok) { db.wrong = db.wrong.filter((w) => w.id !== q.id); save(); updateWrongCount(); }
    },
    actions: [[`${icon("repeat")}다시 불러오기`, renderWrong, true]],
  });

}
