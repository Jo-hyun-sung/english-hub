// 👋 첫 방문 안내: 이름 → 목표 → 수준 → AI 연결 → 맞춤 시작 가이드
// 끝나면 홈에 '시작 가이드' 카드가 생겨서, 처음 할 일 3가지를 하나씩 체크하며 따라가게 한다.
import { db, save, today, LEVELS } from "../core/store.js";
import { $, $$, esc, icon } from "../core/dom.js";
import { register, go } from "../core/router.js";
import { NICK_MAX, renderProfile } from "../core/progress.js";
import { aiStatus } from "../core/api.js";
import { BANK_SIZE } from "../core/bank.js";
import { renderAiConnect } from "./aiconnect.js";

const GOALS = [
  ["toeic", "clipboard", "토익 점수 올리기", "문법 · 단어 · RC/LC 문제 중심"],
  ["speaking", "message", "영어 회화", "말하기 · 표현 · 발음 중심"],
  ["grammar", "type", "문법 기초부터", "영어가 막막하다면 여기서부터"],
  ["all", "layers", "골고루", "매일 조금씩 다 해 보기"],
];
const LEVEL_PICK = [
  ["basic", "처음이에요", "문법 용어가 어렵고, 짧은 문장도 해석이 힘들어요"],
  ["intermediate", "어느 정도 해요", "기본 문법은 알지만 긴 문장·듣기가 어려워요"],
  ["advanced", "자신 있어요", "토익 700점 이상이거나 영어로 대화할 수 있어요"],
];

let sec, step = 0;
const pick = { nick: "", goal: "toeic", level: "intermediate", count: 10 };

register("welcome", {
  title: "시작하기",
  init(el) { sec = el; },
  enter() { step = 0; Object.assign(pick, { nick: db.settings.nickname || "", goal: db.settings.goalType || "toeic", level: db.settings.level, count: db.daily.count }); render(); },
});

/** 처음 온 사람인지: 기록이 하나도 없으면 안내를 보여 준다. 기존 사용자는 조용히 넘어간다 */
export function needsWelcome() {
  if (db.onboarded) return false;
  const fresh = !db.xp && !db.words.length && !db.toeic.total && !db.chats.length;
  if (!fresh) { db.onboarded = Date.now(); save(); }
  return fresh;
}

const dots = () => `<div class="wz-dots">${[0, 1, 2, 3, 4].map((i) => `<i class="${i === step ? "on" : i < step ? "done" : ""}"></i>`).join("")}</div>`;

function render() {
  const views = [welcome, name, goal, level, ai, ready];
  sec.innerHTML = `<div class="wz">${step > 0 && step < 5 ? dots() : ""}<div class="card wz-card" id="wz"></div></div>`;
  views[step]($("#wz", sec));
  window.scrollTo(0, 0);
}
const next = () => { step++; render(); };
const back = () => { step--; render(); };
const nav = (nextLabel = "다음", { skip } = {}) => `<div class="wz-nav">
  <button class="ghost" data-wz="back">${icon("left")}이전</button><span class="grow"></span>
  ${skip ? `<button class="ghost" data-wz="skip">${skip}</button>` : ""}
  <button class="primary lg" data-wz="next">${nextLabel}${icon("chevron")}</button></div>`;
function wire(el, onNext, onSkip) {
  $('[data-wz="back"]', el)?.addEventListener("click", back);
  $('[data-wz="skip"]', el)?.addEventListener("click", () => (onSkip || next)());
  $('[data-wz="next"]', el)?.addEventListener("click", onNext);
}

function welcome(el) {
  el.innerHTML = `
    <div class="wz-hero"><span class="logo lg" aria-hidden="true">E</span></div>
    <h1>English Hub에 오신 걸 환영해요</h1>
    <p class="wz-lead">토익 · 회화 · 문법 · 단어를 한곳에서, 매일 조금씩.</p>
    <ul class="wz-points">
      <li>${icon("type")}<div><b>문법 레슨 18개</b><span>영어를 잘 몰라도 1번부터 차근차근</span></div></li>
      <li>${icon("layers")}<div><b>토익 필수 단어 240개 + 간격 반복 복습</b><span>잊어버릴 때쯤 다시 물어봐요</span></div></li>
      <li>${icon("clipboard")}<div><b>토익 ${BANK_SIZE.rc + BANK_SIZE.lc}문제 + 200문제 실전 모의고사</b><span>AI 키 없이 바로 풀고, 듣기는 음성 파일로 나와요</span></div></li>
      <li>${icon("sparkles")}<div><b>AI 문제 · 회화 · 첨삭</b><span>무료 Gemini 키로 열려요 (Claude · ChatGPT · OpenRouter 키도 돼요)</span></div></li>
    </ul>
    <p class="hint small">설정은 1분이면 끝나요. 기록은 이 브라우저에만 저장돼요.</p>
    <div class="wz-nav center"><button class="primary lg" id="wzStart">${icon("play")}시작하기</button></div>
    <p class="center"><a class="link small" href="#/settings">다른 기기에서 쓰던 백업 파일이 있나요? 설정에서 불러오기</a></p>`;
  $("#wzStart", el).onclick = next;
  $(".link", el).onclick = () => finish(false);
}

function name(el) {
  el.innerHTML = `
    <p class="eyebrow">1 / 4</p><h2>뭐라고 불러 드릴까요?</h2>
    <p class="hint">홈 인사와 프로필에 보여요. 나중에 바꿀 수 있어요.</p>
    <input id="wzNick" class="wz-input" maxlength="${NICK_MAX}" placeholder="닉네임 (예: 토익왕)" value="${esc(pick.nick)}" autocomplete="off">
    ${nav("다음", { skip: "건너뛰기" })}`;
  const inp = $("#wzNick", el);
  inp.focus();
  const go_ = () => { pick.nick = inp.value.trim().slice(0, NICK_MAX); next(); };
  inp.onkeydown = (e) => { if (e.key === "Enter" && !e.isComposing) go_(); };
  wire(el, go_, () => { pick.nick = ""; next(); });
}

function choiceGrid(items, current, key) {
  return `<div class="wz-choices">${items.map(([id, a, b, c]) => {
    const [ic, title, desc] = c === undefined ? [null, a, b] : [a, b, c];
    return `<button class="wz-choice ${id === current ? "on" : ""}" data-${key}="${id}">
      ${ic ? `<span class="wz-ic">${icon(ic)}</span>` : ""}<b>${title}</b><span>${desc}</span></button>`;
  }).join("")}</div>`;
}

function goal(el) {
  el.innerHTML = `<p class="eyebrow">2 / 4</p><h2>가장 큰 목표는 뭐예요?</h2>
    <p class="hint">목표에 맞춰 처음 할 일을 골라 드려요.</p>
    ${choiceGrid(GOALS, pick.goal, "goal")}${nav()}`;
  $$("[data-goal]", el).forEach((b) => (b.onclick = () => { pick.goal = b.dataset.goal; $$("[data-goal]", el).forEach((x) => x.classList.toggle("on", x === b)); }));
  wire(el, next);
}

function level(el) {
  el.innerHTML = `<p class="eyebrow">3 / 4</p><h2>지금 영어 실력은 어느 정도예요?</h2>
    <p class="hint">문제 난이도와 단어 수준에 써요. 설정에서 언제든 바꿀 수 있어요.</p>
    ${choiceGrid(LEVEL_PICK, pick.level, "lv")}
    <div class="wz-count"><b>하루에 외울 단어</b><div class="seg" role="group">${[5, 10, 15].map((n) => `<button data-cnt="${n}" class="${n === pick.count ? "on" : ""}">${n}개</button>`).join("")}</div></div>
    ${nav()}`;
  $$("[data-lv]", el).forEach((b) => (b.onclick = () => {
    pick.level = b.dataset.lv;
    if (pick.level === "basic" && pick.count > 10) pick.count = 5;
    render();
  }));
  $$("[data-cnt]", el).forEach((b) => (b.onclick = () => { pick.count = +b.dataset.cnt; $$("[data-cnt]", el).forEach((x) => x.classList.toggle("on", x === b)); }));
  wire(el, next);
}

async function ai(el) {
  el.innerHTML = `<p class="eyebrow">4 / 4</p><h2>AI 기능 연결</h2>
    <p class="hint">문제 만들기, AI 회화, 영작 첨삭은 AI 키로 동작해요. 처음이라면 무료인 Gemini를 추천해요. 지금 안 해도 괜찮아요.</p>
    <div id="wzAi"></div>${nav("다음", {})}`;
  const label = (st) => { const b = $('[data-wz="next"]', el); if (b) b.innerHTML = `${st.ready ? "다음" : "키 없이 시작"}${icon("chevron")}`; };
  wire(el, next);
  renderAiConnect($("#wzAi", el), { compact: true, onChange: label });
  label(await aiStatus());
}

// ---------------------------------------------------------------------------
// 맞춤 시작 가이드
// ---------------------------------------------------------------------------
const STEP_DEFS = {
  lesson1: ["문법 레슨 1 · 문장의 뼈대", "영어 문장이 어떻게 생겼는지 5분 만에", "#/grammar/sentence", () => !!db.grammar?.sentence?.done],
  lessonToeic: ["문법 레슨 11 · 형용사와 부사", "토익 Part 5 단골 '품사 문제' 잡기", "#/grammar/adjadv", () => !!db.grammar?.adjadv?.done],
  words: ["오늘의 단어 외우기", "토익 필수 단어를 카드 → 퀴즈로", "#/words/daily", () => Object.values(db.daily.sets).some((s) => s.done)],
  levelTest: ["레벨 테스트", "12분짜리 테스트로 지금 실력과 목표 정하기", "#/toeic/exam", () => db.tests.length > 0],
  part5: ["토익 Part 5 문제 풀기", "문제 5개로 실전 감각", "#/toeic/practice", () => db.toeic.total > 0],
  talk: ["AI와 첫 대화", "카페 주문 같은 쉬운 상황부터, 틀려도 고쳐 줘요", "#/speaking/talk", () => db.chats.length > 0],
  pron: ["발음 따라 말하기", "단어 카드의 🎤 따라 말하기로 시작", "#/speaking/pron", () => Object.keys(db.pron || {}).length > 0],
  review: ["다음 날 복습하기", "어제 외운 단어를 다시 꺼내 보기", "#/words/review", () => Object.values(db.days).some((d) => d.review)],
  lesson2: ["문법 레슨 2 · be동사와 일반동사", "'I am go'를 고치는 법", "#/grammar/be", () => !!db.grammar?.be?.done],
};

function planFor(goalType, level, aiOn) {
  const base = {
    toeic: level === "basic" ? ["lesson1", "words", "part5"] : ["levelTest", "words", "part5"],
    speaking: aiOn ? ["talk", "words", "pron"] : ["lesson1", "words", "pron"],
    grammar: ["lesson1", "lesson2", "words"],
    all: [level === "basic" ? "lesson1" : "words", level === "basic" ? "words" : "part5", aiOn ? "talk" : "review"],
  }[goalType] || ["lesson1", "words", "review"];
  return base;
}

/** 홈 카드에서 쓰는 시작 가이드 단계 */
export function starterSteps() {
  return (db.starter?.steps || []).filter((k) => STEP_DEFS[k]).map((k) => {
    const [title, desc, href, done] = STEP_DEFS[k];
    return { key: k, title, desc, href, done: done() };
  });
}

async function ready(el) {
  const st = await aiStatus();
  const steps = planFor(pick.goal, pick.level, st.ready);
  apply(steps);
  const goalName = GOALS.find((g) => g[0] === pick.goal)[2];
  el.innerHTML = `
    <div class="wz-hero done">${icon("check")}</div>
    <h1>${pick.nick ? `${esc(pick.nick)}님, ` : ""}준비 끝!</h1>
    <p class="wz-lead">목표 <b>${goalName}</b> · 수준 <b>${LEVELS[pick.level]}</b> · 하루 단어 <b>${esc(pick.count)}개</b></p>
    <h3 class="wz-sub">이 순서로 시작해 보세요</h3>
    <ol class="wz-plan">${starterSteps().map((s, i) => `<li><a href="${s.href}" data-first="${i}"><span class="wz-no">${i + 1}</span><div><b>${s.title}</b><span>${s.desc}</span></div>${icon("chevron")}</a></li>`).join("")}</ol>
    ${st.ready ? "" : `<p class="hint small center">AI 연결은 나중에 <a href="#/settings">설정 → AI 연결</a>에서 할 수 있어요.</p>`}
    <div class="wz-nav center"><a class="btn primary lg" href="${starterSteps()[0].href}">${icon("play")}1번부터 시작</a><a class="btn lg" href="#/home">홈으로</a></div>
    <p class="hint small center">홈 화면의 '시작 가이드'에서 언제든 이어서 할 수 있어요.</p>`;
}

/** 고른 내용을 저장한다 */
function apply(steps) {
  db.settings.nickname = pick.nick;
  db.settings.goalType = pick.goal;
  db.settings.level = pick.level;
  db.daily.level = pick.level;
  db.daily.count = pick.count;
  db.daily.source ||= "builtin";
  db.starter = { steps, created: today(), hidden: false };
  db.onboarded = Date.now();
  save();
  renderProfile();
}

function finish(withPlan = true) {
  if (withPlan) apply(planFor(pick.goal, pick.level, false));
  else { db.onboarded = Date.now(); save(); }
}

export function restartWelcome() { db.onboarded = null; save(); go("welcome"); }
