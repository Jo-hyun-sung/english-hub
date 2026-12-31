// 📚 단어 화면: 오늘의 단어 · 복습(간격 반복) · 단어장 · 스피드런
import { mountShadow } from "../core/shadow.js";
import { db, save, on, today, logActivity, LEVELS } from "../core/store.js";
import { $, $$, esc, icon, shuffle } from "../core/dom.js";
import { api, aiStatus } from "../core/api.js";
import { findWord, addByHand, wordFields } from "./wordform.js";
import { THEMES, themeWords, pickBuiltinWords, ALL_WORDS } from "../data/words.js";
import { register, go, currentView } from "../core/router.js";
import { pageHead, tabsHtml, showTab, pickTab, segmented, errorBox, loadingCard, empty, celebrate, toast, busy, confirmDialog, formDialog } from "../core/ui.js";
import { speak, stopSpeaking } from "../core/speech.js";
import { gainXP } from "../core/progress.js";
import { dueWords, addWord, removeWord, gradeWord, schedule, intervalLabel, nextDueText, addLearnedWords, addWords, updateWord, isDue, opensAt, daysUntil } from "../core/srs.js";

let sec, tab = "daily";
const TOPICS = { toeic: "토익 빈출", conversation: "일상 회화", business: "비즈니스" };

register("words", {
  title: "단어",
  init(el) {
    sec = el;
    el.innerHTML = `
      ${pageHead("단어", "매일 새 단어를 외우고, 잊어버릴 때쯤 다시 복습해요.")}
      ${tabsHtml([["daily", "오늘의 단어"], ["review", `복습 <span class="count" id="wDue"></span>`], ["themes", "주제별"], ["list", "단어장"], ["speed", "스피드런"]])}
      <div data-panel="daily"><div id="dailyBox"></div></div>
      <div data-panel="themes"><div id="themeBox"></div></div>
      <div data-panel="review"><div id="reviewBox"></div></div>
      <div data-panel="list">
        <div class="card">
          <form class="add-word" id="addForm">
            <input id="newWord" placeholder="새 단어나 표현 (예: look forward to)" autocomplete="off">
            <button class="primary" id="addBtn">${icon("plus")}뜻 찾아 추가</button>
            <button type="button" id="addHand">${icon("pen")}직접 입력</button>
          </form>
          <div class="list-tools"><span class="hint" id="listInfo"></span><span class="grow"></span>
            <label class="search">${icon("search")}<input id="wSearch" placeholder="검색"></label></div>
          <div class="table-wrap"><table class="table words-table"><thead><tr><th>단어</th><th>뜻</th><th class="hide-sm">품사</th><th class="hide-sm">다음 복습</th><th></th></tr></thead><tbody id="wBody"></tbody></table></div>
        </div>
      </div>
      <div data-panel="speed"><div id="speedBox"></div></div>`;
    $$(".tabs [data-tab]", el).forEach((b) => (b.onclick = () => go("words", b.dataset.tab)));
    $("#addForm", el).onsubmit = (e) => { e.preventDefault(); lookupAndAdd(); };
    $("#addHand", el).onclick = () => typeWord();
    $("#wSearch", el).oninput = renderList;
    updateCounts();
  },
  enter(t) {
    tab = pickTab(sec, t, tab);
    showTab(sec, tab);
    if (tab !== "speed") stopSpeed();
    ({ daily: renderDaily, review: renderReview, themes: renderThemes, list: renderList, speed: renderSpeedMenu })[tab]?.();
  },
  leave() { stopSpeed(); stopSpeaking(); },
});

function updateCounts() {
  const due = dueWords().length;
  const el = $("#wDue", sec);
  if (el) el.textContent = due || "";
  const nav = $("#navDue");
  if (nav) { nav.textContent = due; nav.classList.toggle("hidden", !due); }
}
on("words", updateCounts);
// 다른 탭에서 기록이 바뀌었을 때 (외우기·퀴즈 도중인 화면은 건드리지 않는다)
on("sync", () => { if (isActive("list")) renderList(); if (isActive("review")) renderReview(); });

const editWord = (w) => formDialog({
  title: "단어 수정",
  fields: wordFields(w),
  onSubmit: (values) => updateWord(w, values),
});

const isActive = (t) => currentView() === "words" && tab === t;

// ---------------------------------------------------------------------------
// 📅 오늘의 단어: ① 카드로 외우기 → ② 퀴즈(틀리면 다시) → ③ 단어장에 저장
// ---------------------------------------------------------------------------
const dailyToday = () => db.daily.sets[today()];

function dailyStats() {
  const done = Object.entries(db.daily.sets).filter(([, s]) => s.done);
  return { days: new Set(done.map(([k]) => k.split("#")[0])).size, words: done.reduce((a, [, s]) => a + s.words.length, 0) };
}

function renderDaily() {
  const set = dailyToday();
  if (!set) return renderDailyStart();
  if (set.done) return renderDailyDone(set);
  if (set.stage === "quiz") return renderQuiz(set);
  renderCard(set);
}

function renderDailyStart() {
  const d = db.daily;
  d.source ||= "builtin";
  const builtin = d.source === "builtin";
  const st = dailyStats();
  const box = $("#dailyBox", sec);
  box.innerHTML = `<div class="card focus-card daily-start">
    <div class="hero-icon">${icon("layers")}</div>
    <h2>오늘의 단어 ${esc(d.count)}개</h2>
    <p class="hint">카드로 외우고 → 퀴즈로 확인하면 끝! 퀴즈를 다 맞힌 단어는 단어장에 들어가서, 잊어버릴 때쯤 다시 복습하게 돼요.</p>
    <div class="setup-row center">
      <div class="field"><span class="field-label">단어 고르기</span><div id="dSource"></div></div>
      <div class="field"><span class="field-label">개수</span><div id="dCount"></div></div>
      <div class="field"><span class="field-label">수준</span><div id="dLevel"></div></div>
      ${builtin ? `<div class="field"><span class="field-label">주제</span><select id="dTheme"><option value="">전체 (${ALL_WORDS.length}개)</option>${THEMES.map(([id, name]) => `<option value="${id}" ${d.theme === id ? "selected" : ""}>${name}</option>`).join("")}</select></div>`
        : `<div class="field"><span class="field-label">주제</span><div id="dTopic"></div></div>`}
    </div>
    <p class="hint small">${builtin ? "📚 앱에 들어 있는 토익 필수 단어에서 바로 골라요. 인터넷·AI 키가 없어도 돼요." : "✨ AI가 수준과 주제에 맞춰 새 단어를 골라요. 이미 외운 단어는 빼요."}</p>
    <button class="primary lg" id="dGet">${icon(builtin ? "layers" : "sparkles")}오늘의 단어 받기</button>
    ${st.days ? `<p class="hint small">지금까지 ${st.days}일 · ${esc(st.words)}개를 외웠어요</p>` : ""}
  </div>`;
  const set = (k, num) => (v) => { d[k] = num ? +v : v; save(); renderDailyStart(); };
  segmented($("#dSource", box), [["builtin", "📚 토익 필수"], ["ai", "✨ AI 추천"]], d.source, set("source"));
  segmented($("#dCount", box), [5, 10, 15, 20, 30].map((n) => [n, `${n}`]), d.count, set("count", true));
  segmented($("#dLevel", box), Object.entries(LEVELS), d.level, set("level"));
  if (builtin) $("#dTheme", box).onchange = (e) => { d.theme = e.target.value; save(); };
  else segmented($("#dTopic", box), Object.entries(TOPICS), d.topic, set("topic"));
  $("#dGet", box).onclick = fetchDaily;
}

const knownWords = () => db.words.map((w) => w.word).concat(...Object.values(db.daily.sets).map((s) => s.words.map((w) => w.word)));

/** 오늘의 단어 세트를 만든다 (내장 단어 → 바로, AI → 서버) */
function startSet(words, again = false) {
  db.daily.sets[today()] = { words, i: 0, stage: "learn", queue: [], done: false, ...(again && { again }) };
  save();
  go("words", "daily");
  renderDaily();
}

/** 내장 단어를 다 외운 뒤: 내 단어장에서 자주 틀린 단어부터. 다시 고를 때는 덜 나온 단어가 먼저다 */
function weakestWords(count) {
  const used = new Map();
  for (const s of Object.values(db.daily.sets)) if (s.again) for (const w of s.words) used.set(w.word, (used.get(w.word) || 0) + 1);
  const n = (w) => used.get(w.word) || 0;
  return db.words.filter((w) => w.meaning_ko && w.example_en).sort((a, b) => n(a) - n(b) || a.ease - b.ease || a.interval - b.interval).slice(0, count)
    .map(({ word, part_of_speech = "", meaning_ko, example_en, example_ko = "" }) => ({ word, part_of_speech, meaning_ko, example_en, example_ko }));
}

function builtinSet(theme = db.daily.theme || "") {
  const words = pickBuiltinWords(db.daily.count, { level: db.daily.level, exclude: knownWords(), theme });
  const again = words.length < 3 && !theme ? weakestWords(db.daily.count) : [];
  if (again.length >= 3) {
    toast("내장 단어를 모두 외워서, 내 단어장에서 자주 틀린 단어로 골랐어요.", "good");
    startSet(again, true);
    return true;
  }
  if (words.length < 3) {
    toast(theme ? "이 주제의 단어를 거의 다 외웠어요! 다른 주제를 골라 보세요." : "내장 단어를 거의 다 외웠어요! AI 추천으로 새 단어를 받아 보세요.", "good");
    return false;
  }
  startSet(words);
  return true;
}

async function fetchDaily() {
  if (db.daily.source !== "ai") return builtinSet();
  const box = $("#dailyBox", sec);
  if (!(await aiStatus()).ready) {
    toast("AI 키가 없어서 토익 필수 단어에서 골랐어요. 설정에서 키를 넣으면 AI 추천을 쓸 수 있어요.");
    return builtinSet("");
  }
  box.innerHTML = loadingCard("오늘의 단어를 고르는 중…", "이미 외운 단어는 빼고 골라요");
  try {
    const res = await api("/api/daily-words", { count: db.daily.count, level: db.daily.level, topic: db.daily.topic, exclude: knownWords() });
    startSet(res.words);
  } catch (e) {
    box.innerHTML = `${errorBox(e)}<div class="row"><button class="primary" id="dRetry">다시 시도</button><button id="dBuiltin">${icon("layers")}토익 필수 단어로 하기</button></div>`;
    $("#dRetry", box).onclick = fetchDaily;
    $("#dBuiltin", box).onclick = () => builtinSet("");
  }
}

// ---------------------------------------------------------------------------
// 🗂️ 주제별 단어: 내장 토익 필수 단어를 주제로 골라 외운다
// ---------------------------------------------------------------------------
let openTheme = null;

function renderThemes() {
  const box = $("#themeBox", sec);
  const known = new Set(db.words.map((w) => w.word.toLowerCase()));
  if (openTheme) return renderTheme(box, openTheme, known);
  const total = ALL_WORDS.length, have = ALL_WORDS.filter((w) => known.has(w.word.toLowerCase())).length;
  box.innerHTML = `<div class="card theme-intro"><div><h3>${icon("layers")}토익 필수 단어 ${total}개</h3>
      <p class="hint">회사·출장·쇼핑처럼 토익에 자주 나오는 상황별로 골랐어요. 인터넷이나 AI 없이도 바로 외울 수 있어요.</p></div>
      <div class="theme-total"><b>${have}</b><span>/ ${total} 외움</span></div></div>
    <div class="theme-grid">${THEMES.map(([id, name, ic, list]) => {
      const n = list.filter((w) => known.has(w[0].toLowerCase())).length;
      return `<button class="theme-card" data-theme="${id}">
        <span class="theme-ic">${icon(ic)}</span><b>${name}</b>
        <span class="hint small">${list.slice(0, 3).map((w) => w[0]).join(" · ")} …</span>
        <div class="meter thin"><i style="width:${Math.round((n / list.length) * 100)}%"></i></div>
        <span class="hint small">${n} / ${list.length}</span></button>`;
    }).join("")}</div>`;
  $$("[data-theme]", box).forEach((b) => (b.onclick = () => { openTheme = b.dataset.theme; renderThemes(); }));
}

function renderTheme(box, id, known) {
  const [, name, ic] = THEMES.find((t) => t[0] === id);
  const words = themeWords(id);
  const left = words.filter((w) => !known.has(w.word.toLowerCase())).length;
  box.innerHTML = `<div class="card">
    <div class="card-head"><h3><button class="icon-btn sm" id="thBack" title="주제 목록">${icon("left")}</button>${icon(ic)}${name}</h3>
      <span class="hint">${words.length - left} / ${words.length} 외움</span></div>
    <div class="row wrap">
      <button class="primary" id="thStudy" ${left < 3 ? "disabled" : ""}>${icon("play")}이 주제로 오늘의 단어 ${Math.min(db.daily.count, left)}개</button>
      <button id="thAll" ${!left ? "disabled" : ""}>${icon("plus")}남은 ${left}개 단어장에 바로 넣기</button>
    </div>
    <div class="table-wrap"><table class="table words-table theme-table"><thead><tr><th>단어</th><th>뜻</th><th class="hide-sm">예문</th><th></th></tr></thead><tbody>
    ${words.map((w, i) => `<tr class="${known.has(w.word.toLowerCase()) ? "known" : ""}">
      <td><button class="icon-btn sm" data-say="${esc(w.word)}" title="발음">${icon("volume")}</button><b>${esc(w.word)}</b> <span class="hint small">${"★".repeat(w.level)}</span></td>
      <td>${esc(w.meaning_ko)} <span class="hint small">${esc(w.part_of_speech)}</span></td>
      <td class="hide-sm"><span class="ex-en">${esc(w.example_en)}</span><span class="hint small">${esc(w.example_ko)}</span></td>
      <td class="right">${known.has(w.word.toLowerCase()) ? `<span class="badge badge-good">${icon("check")}</span>` : `<button class="icon-btn sm" data-add="${i}" title="단어장에 추가">${icon("plus")}</button>`}</td></tr>`).join("")}
    </tbody></table></div></div>`;
  $("#thBack", box).onclick = () => { openTheme = null; renderThemes(); };
  $$("[data-say]", box).forEach((b) => (b.onclick = () => speak(b.dataset.say)));
  $$("[data-add]", box).forEach((b) => (b.onclick = () => { addWord(words[+b.dataset.add]); renderThemes(); }));
  $("#thStudy", box).onclick = async () => {
    if (dailyToday() && !dailyToday().done && !(await confirmDialog({ title: "새로 시작할까요?", body: "진행 중인 오늘의 단어가 있어요. 이 주제로 새로 시작하면 지금 세트는 기록으로 옮겨져요.", ok: "새로 시작" }))) return;
    if (dailyToday()) db.daily.sets[`${today()}#${Date.now()}`] = dailyToday();
    delete db.daily.sets[today()];
    builtinSet(id);
  };
  $("#thAll", box).onclick = () => {
    const add = words.filter((w) => !known.has(w.word.toLowerCase()));
    const n = addWords(add);
    toast(`${n}개를 단어장에 넣었어요. 복습에서 외워 보세요.`, "good");
    renderThemes();
  };
}

const stepper = (n) => `<div class="stepper">${["외우기", "퀴즈", "완료"].map((s, i) =>
  `<span class="${i < n ? "done" : i === n ? "on" : ""}"><b class="st-n">${i < n ? icon("check") : i + 1}</b><em>${s}</em></span>`).join("<i></i>")}</div>`;

function renderCard(set) {
  const w = set.words[set.i];
  const n = set.words.length;
  const box = $("#dailyBox", sec);
  box.innerHTML = `<div class="card focus-card">
    ${stepper(0)}
    <div class="meter thin"><i style="width:${((set.i + 1) / n) * 100}%"></i></div>
    <div class="word-card">
      <div class="hint">${esc(set.i + 1)} / ${esc(n)}</div>
      <div class="word-big">${esc(w.word)}<button class="icon-btn" id="dSpeak" title="발음 듣기 (Space)">${icon("volume")}</button></div>
      <span class="tag">${esc(w.part_of_speech)}</span>
      <div class="word-mean">${esc(w.meaning_ko)}</div>
      <div class="example"><button class="icon-btn sm" id="dSpeakEx" title="예문 듣기">${icon("volume")}</button><div class="grow">${esc(w.example_en)}<div class="hint">${esc(w.example_ko)}</div><div id="dShadow"></div></div></div>
    </div>
    <div class="row between">
      <button id="dPrev" ${set.i === 0 ? "disabled" : ""}>${icon("left")}이전</button>
      <span class="hint hide-sm"><kbd>←</kbd> <kbd>→</kbd> 넘기기 · <kbd>Space</kbd> 발음</span>
      <button id="dNext" class="primary">${set.i === n - 1 ? "퀴즈 시작" : "다음"}${icon("arrow")}</button>
    </div></div>`;
  speak(w.word);
  $("#dSpeak", box).onclick = () => speak(w.word);
  $("#dSpeakEx", box).onclick = () => speak(w.example_en);
  mountShadow($("#dShadow", box), w.example_en, { say: false });
  $("#dPrev", box).onclick = () => { set.i--; save(); renderCard(set); };
  $("#dNext", box).onclick = () => {
    if (set.i < n - 1) { set.i++; save(); renderCard(set); return; }
    Object.assign(set, { stage: "quiz", queue: shuffle(set.words.map((_, k) => k)), wrong: 0 });
    save();
    renderQuiz(set);
  };
}

const FALLBACK = [["postpone", "연기하다"], ["revenue", "수익"], ["agenda", "안건"], ["invoice", "청구서"], ["deadline", "마감 기한"], ["reimburse", "환급하다"]];
let quizAnswer = null;

function renderQuiz(set) {
  if (!set.queue.length) return finishDaily(set);
  const k = set.queue[0];
  const w = set.words[k];
  const engToKor = Math.random() < 0.6;
  const pool = set.words.length >= 4 ? set.words : set.words.concat(FALLBACK.map(([word, meaning_ko]) => ({ word, meaning_ko })));
  const opts = shuffle([w, ...shuffle(pool.filter((x) => x.word !== w.word)).slice(0, 3)]);
  const total = set.words.length, left = new Set(set.queue).size;
  const box = $("#dailyBox", sec);
  box.innerHTML = `<div class="card focus-card">
    ${stepper(1)}
    <div class="meter thin"><i style="width:${((total - left) / total) * 100}%"></i></div>
    <p class="hint center quiz-left">남은 단어 ${left}개 · 틀린 단어는 다시 나와요</p>
    <div class="quiz-prompt">${engToKor ? esc(w.word) : esc(w.meaning_ko)}${engToKor ? `<button class="icon-btn" id="qSpeak">${icon("volume")}</button>` : ""}</div>
    <div class="answer-grid">${opts.map((o, j) => `<button class="answer" data-j="${j}"><kbd>${j + 1}</kbd>${esc(engToKor ? o.meaning_ko : o.word)}</button>`).join("")}</div>
    <div id="qFeedback"></div></div>`;
  if (engToKor) { speak(w.word); $("#qSpeak", box).onclick = () => speak(w.word); }
  const btns = $$(".answer", box);
  let answered = false;
  quizAnswer = (j) => {
    if (answered || !btns[j]) return;
    answered = true;
    const ok = opts[j] === w;
    btns.forEach((b) => (b.disabled = true));
    btns[opts.indexOf(w)].classList.add("correct");
    set.queue.shift();
    if (ok) { setTimeout(() => { save(); renderQuiz(set); }, 450); return; }
    btns[j].classList.add("wrong");
    set.queue.push(k);
    set.wrong++;
    $("#qFeedback", box).innerHTML = `<div class="explain"><div><b>${esc(w.word)}</b> ${esc(w.meaning_ko)}</div><div class="hint">${esc(w.example_en)}</div></div>
      <div class="row end"><button class="primary" id="qNext">확인했어요${icon("arrow")}</button></div>`;
    $("#qNext", box).onclick = () => { save(); renderQuiz(set); };
    $("#qNext", box).focus();
  };
  btns.forEach((b) => (b.onclick = () => quizAnswer(+b.dataset.j)));
}

function finishDaily(set) {
  Object.assign(set, { done: true, stage: "done" });
  if (!set.again) addLearnedWords(set.words);
  logActivity("daily");
  gainXP(30 + set.words.length * 3, "오늘의 단어 완료");
  celebrate("📅", "오늘의 단어 완료!", set.again ? `약한 단어 ${set.words.length}개를 다시 확인했어요` : `${set.words.length}개를 단어장에 넣었어요`);
  renderDaily();
}

function renderDailyDone(set) {
  const box = $("#dailyBox", sec);
  box.innerHTML = `<div class="card focus-card">
    ${stepper(3)}
    <div class="done-head"><div class="done-icon">${icon("check")}</div><div><h2>오늘의 단어 완료!</h2><p class="hint">내일부터 복습 탭에서 다시 만나요. 지금 회화나 해석에서 써 보면 훨씬 오래 기억나요.</p></div></div>
    <div class="word-chips">${set.words.map((w) => `<button class="word-chip" data-say="${esc(w.word)}">${icon("volume")}<b>${esc(w.word)}</b><span>${esc(w.meaning_ko)}</span></button>`).join("")}</div>
    <div class="row between wrap">
      <button id="dMore">${icon("plus")}${esc(db.daily.count)}개 더 받기</button>
      <div class="row"><button id="goRead">지문으로 읽기</button><button class="primary" id="goTalk">${icon("message")}회화에서 써 보기</button></div>
    </div></div>`;
  $$("[data-say]", box).forEach((b) => (b.onclick = () => speak(b.dataset.say)));
  $("#goTalk", box).onclick = () => go("speaking");
  $("#goRead", box).onclick = () => go("reading");
  $("#dMore", box).onclick = () => {
    db.daily.sets[`${today()}#${Date.now()}`] = set; // 오늘 세트는 기록으로 옮기고 새 세트
    delete db.daily.sets[today()];
    save();
    fetchDaily();
  };
}

// ---------------------------------------------------------------------------
// 🔁 복습 (플래시카드 + 간격 반복)
// ---------------------------------------------------------------------------
let flipped = false;
const GRADES = [[0, "다시", "bad"], [3, "어려움", ""], [4, "알맞음", "primary"], [5, "쉬움", ""]];

function renderReview() {
  const box = $("#reviewBox", sec);
  const due = dueWords();
  if (!due.length) {
    box.innerHTML = `<div class="card">${db.words.length
      ? empty("check", "오늘 복습 끝!", `다음 복습은 <b>${nextDueText()}</b>이에요. 오늘의 단어를 외우거나 스피드런으로 몸을 풀어 보세요.`,
        `<button class="primary" id="toSpeed">${icon("zap")}스피드런</button>`)
      : empty("layers", "아직 복습할 단어가 없어요", "오늘의 단어를 외우거나, 화면의 영어 단어를 더블클릭해서 저장하면 여기서 복습해요.",
        `<button class="primary" id="toDaily">오늘의 단어 받기</button>`)}</div>`;
    $("#toSpeed", box)?.addEventListener("click", () => go("words", "speed"));
    $("#toDaily", box)?.addEventListener("click", () => go("words", "daily"));
    return;
  }
  const w = due[0];
  box.innerHTML = `<div class="card focus-card">
    <div class="row between"><span class="hint">남은 복습 ${due.length}개</span>${flipped ? `<button class="sm ghost" id="fEdit">${icon("pen")}수정</button>` : ""}<span class="hint hide-sm"><kbd>Space</kbd> 뒤집기 · <kbd>1</kbd>–<kbd>4</kbd> 평가</span></div>
    <div class="flash ${flipped ? "flipped" : ""}" id="flash">
      <div class="word-big">${esc(w.word)}<button class="icon-btn" id="fSpeak">${icon("volume")}</button></div>
      ${flipped ? `<span class="tag">${esc(w.part_of_speech || "단어")}</span>
        <div class="word-mean">${esc(w.meaning_ko)}</div>
        ${w.example_en ? `<div class="example"><div>${esc(w.example_en)}<div class="hint">${esc(w.example_ko || "")}</div></div></div>` : ""}`
        : `<p class="hint">뜻을 떠올려 본 뒤 카드를 뒤집어 보세요</p>`}
    </div>
    ${flipped
      ? `<div class="grade-grid">${GRADES.map(([q, label, cls], i) => `<button class="${cls}" data-q="${q}"><kbd>${i + 1}</kbd>${label}<small>${intervalLabel(schedule(w, q))} 뒤</small></button>`).join("")}</div>`
      : `<button class="primary lg wide" id="flipBtn">${icon("eye")}뜻 보기</button>`}
  </div>`;
  $("#fSpeak", box).onclick = (e) => { e.stopPropagation(); speak(w.word); };
  if (!flipped) {
    $("#flipBtn", box).onclick = () => { flipped = true; renderReview(); speak(w.word); };
  } else {
    $("#fEdit", box).onclick = async () => { if (await editWord(w)) { toast("수정했어요", "good"); renderReview(); } };
    $$("[data-q]", box).forEach((b) => (b.onclick = () => { gradeWord(w, +b.dataset.q); flipped = false; renderReview(); }));
  }
}

// ---------------------------------------------------------------------------
// 📒 단어장
// ---------------------------------------------------------------------------
async function lookupAndAdd() {
  const input = $("#newWord", sec);
  const word = input.value.trim();
  if (!word) return input.focus();
  const btn = $("#addBtn", sec);
  busy(btn, true, "찾는 중…");
  try {
    const info = await findWord(word);
    if (!info) return await typeWord(word);
    if (addWord(info)) input.value = "";
    renderList();
  } catch (e) { toast(e.message, "bad"); }
  finally { busy(btn, false); }
}

/** 뜻을 직접 적어 넣는다 */
async function typeWord(word = "") {
  if (!(await addByHand(word))) return;
  $("#newWord", sec).value = "";
  renderList();
}

function renderList() {
  const q = $("#wSearch", sec).value.trim().toLowerCase();
  const rows = db.words.filter((w) => !q || w.word.toLowerCase().includes(q) || (w.meaning_ko || "").includes(q));
  $("#listInfo", sec).textContent = `단어 ${db.words.length}개 · 복습 대기 ${dueWords().length}개`;
  const days = (w) => (isDue(w) ? 0 : daysUntil(opensAt(w)));
  $("#wBody", sec).innerHTML = rows.slice(0, 300).map((w) => `<tr>
      <td><button class="icon-btn sm" data-say="${esc(w.word)}" title="발음">${icon("volume")}</button><b>${esc(w.word)}</b></td>
      <td>${esc(w.meaning_ko)}${w.source ? ` <span class="tag tag-src">${esc(w.source)}</span>` : ""}</td><td class="hint hide-sm">${esc(w.part_of_speech || "")}</td>
      <td class="hint hide-sm nowrap">${days(w) <= 0 ? `<span class="badge badge-accent">오늘</span>` : `${days(w)}일 후`}</td>
      <td class="right nowrap"><button class="icon-btn sm" data-edit="${esc(w.word)}" title="수정">${icon("pen")}</button><button class="icon-btn sm" data-del="${esc(w.word)}" title="삭제">${icon("trash")}</button></td></tr>`).join("")
    || `<tr><td colspan="5" class="hint center">${db.words.length ? "검색 결과가 없어요" : "아직 단어가 없어요. 위에서 추가하거나 오늘의 단어를 받아 보세요."}</td></tr>`;
  $$("#wBody [data-say]", sec).forEach((b) => (b.onclick = () => speak(b.dataset.say)));
  $$("#wBody [data-del]", sec).forEach((b) => (b.onclick = () => {
    const word = b.dataset.del, undo = removeWord(word);
    renderList();
    toast(`'${word}' 삭제했어요`, "", { label: "되돌리기", fn: () => { if (undo()) toast("되돌렸어요", "good"); if (isActive("list")) renderList(); } });
  }));
  $$("#wBody [data-edit]", sec).forEach((b) => (b.onclick = async () => {
    const w = db.words.find((x) => x.word === b.dataset.edit);
    if (w && (await editWord(w))) { toast("수정했어요", "good"); renderList(); }
  }));
}

// ---------------------------------------------------------------------------
// ⏱️ 스피드런: 60초 동안 뜻 맞히기, 연속 정답이면 배수
// ---------------------------------------------------------------------------
const STARTER = [
  ["postpone", "연기하다"], ["revenue", "수익, 매출"], ["agenda", "안건, 의제"], ["invoice", "청구서"], ["deadline", "마감 기한"],
  ["reimburse", "환급하다"], ["comply", "준수하다"], ["subsidiary", "자회사"], ["inventory", "재고"], ["merger", "합병"],
  ["candidate", "후보자, 지원자"], ["implement", "시행하다"], ["warranty", "품질 보증서"], ["itinerary", "여행 일정표"],
  ["renovation", "개조, 보수"], ["shipment", "배송, 수송품"], ["estimate", "견적, 추정하다"], ["attendee", "참석자"],
  ["expire", "만료되다"], ["qualified", "자격을 갖춘"], ["supervisor", "감독관, 상사"], ["negotiate", "협상하다"],
  ["refund", "환불"], ["conference", "회의, 학회"], ["promote", "승진시키다, 홍보하다"], ["budget", "예산"], ["approve", "승인하다"],
  ["confidential", "기밀의"], ["mandatory", "의무적인"], ["tentative", "잠정적인"], ["accommodate", "수용하다"], ["allocate", "할당하다"],
  ["assess", "평가하다"], ["brochure", "안내 책자"], ["commute", "통근하다"], ["defective", "결함이 있는"], ["enclose", "동봉하다"], ["facility", "시설"],
];
const SPEED_SEC = 60;
const mult = (c) => (c >= 10 ? 4 : c >= 6 ? 3 : c >= 3 ? 2 : 1);
let sr = null;

function stopSpeed() {
  if (sr) clearInterval(sr.timer);
  sr = null;
}

function renderSpeedMenu() {
  if (sr) return;
  const mine = db.words.filter((w) => w.meaning_ko).length;
  $("#speedBox", sec).innerHTML = `<div class="card focus-card center">
    <div class="hero-icon">${icon("zap")}</div>
    <h2>단어 스피드런</h2>
    <p class="hint">60초 동안 뜻을 최대한 많이 맞히세요. 연속으로 맞히면 점수가 최대 4배! 틀리면 3초가 줄어요.<br>
      ${mine >= 8 ? `내 단어장 단어 ${mine}개로 출제돼요.` : "단어장 단어와 토익 빈출 단어로 출제돼요."} 틀린 단어는 바로 복습 목록에 올라가요.</p>
    <div class="stat-row center"><div class="mini-stat"><span>최고 기록</span><b>${esc(db.game.speedBest)}</b></div><div class="mini-stat"><span>최대 콤보</span><b>${esc(db.game.bestCombo)}</b></div></div>
    <button class="primary lg" id="srStart">${icon("play")}시작</button>
    <p class="hint small"><kbd>1</kbd>–<kbd>4</kbd> 키로도 고를 수 있어요</p></div>`;
  $("#srStart", sec).onclick = startSpeed;
}

function startSpeed() {
  const mine = db.words.filter((w) => w.meaning_ko).map((w) => ({ word: w.word, meaning: w.meaning_ko, mine: true }));
  const starter = STARTER.filter(([w]) => !mine.some((m) => m.word.toLowerCase() === w)).map(([word, meaning]) => ({ word, meaning }));
  sr = { questions: mine.length >= 8 ? mine : [...mine, ...starter], all: [...mine, ...starter], score: 0, combo: 0, maxCombo: 0, right: 0, total: 0, missed: [], end: Date.now() + SPEED_SEC * 1000, last: null };
  nextSpeed();
  sr.timer = setInterval(() => {
    if (!sr) return;
    const left = Math.max(0, sr.end - Date.now());
    const bar = $("#srTime", sec), s = $("#srSec", sec);
    if (bar) bar.style.width = `${(left / (SPEED_SEC * 1000)) * 100}%`;
    if (s) s.textContent = Math.ceil(left / 1000);
    if (!left) endSpeed();
  }, 100);
}

function nextSpeed() {
  let q;
  do { q = sr.questions[Math.floor(Math.random() * sr.questions.length)]; } while (sr.questions.length > 1 && q === sr.last);
  sr.last = q;
  sr.choices = shuffle([q.meaning, ...shuffle(sr.all.filter((w) => w.meaning !== q.meaning)).slice(0, 3).map((w) => w.meaning)]);
  const m = mult(sr.combo);
  $("#speedBox", sec).innerHTML = `<div class="card focus-card">
    <div class="speed-head"><span>점수 <b>${sr.score}</b></span><span class="combo ${m > 1 ? "hot" : ""}">${sr.combo} 콤보${m > 1 ? ` · ×${m}` : ""}</span><span>${icon("clock")}<b id="srSec">${Math.ceil((sr.end - Date.now()) / 1000)}</b>초</span></div>
    <div class="meter thin timer"><i id="srTime" style="width:${((sr.end - Date.now()) / (SPEED_SEC * 1000)) * 100}%"></i></div>
    <div class="quiz-prompt">${esc(q.word)}</div>
    <div class="answer-grid">${sr.choices.map((c, i) => `<button class="answer" data-i="${i}"><kbd>${i + 1}</kbd>${esc(c)}</button>`).join("")}</div></div>`;
  $$("#speedBox .answer", sec).forEach((b) => (b.onclick = () => answerSpeed(+b.dataset.i)));
}

function answerSpeed(i) {
  if (!sr || sr.locked) return;
  const q = sr.last;
  const ok = sr.choices[i] === q.meaning;
  sr.total++;
  const btns = $$("#speedBox .answer", sec);
  btns[sr.choices.indexOf(q.meaning)].classList.add("correct");
  if (ok) {
    sr.combo++; sr.right++;
    sr.maxCombo = Math.max(sr.maxCombo, sr.combo);
    sr.score += 10 * mult(sr.combo);
  } else {
    btns[i].classList.add("wrong");
    sr.combo = 0;
    sr.end -= 3000;
    if (!sr.missed.includes(q)) sr.missed.push(q);
  }
  sr.locked = true;
  setTimeout(() => { if (sr) { sr.locked = false; nextSpeed(); } }, ok ? 250 : 700);
}

function endSpeed() {
  const r = sr;
  stopSpeed();
  const best = r.score > db.game.speedBest;
  db.game.speedBest = Math.max(db.game.speedBest, r.score);
  db.game.bestCombo = Math.max(db.game.bestCombo, r.maxCombo);
  r.missed.filter((m) => m.mine).forEach((m) => { const w = db.words.find((x) => x.word === m.word); if (w) w.due = Date.now(); });
  save();
  logActivity("game");
  $("#speedBox", sec).innerHTML = `<div class="card result-card">
    <div class="result-emoji">${best ? "🏆" : "⏱️"}</div>
    <div class="hint">${best ? "최고 기록 경신!" : "타임 오버"}</div>
    <div class="big-num">${r.score}<small>점</small></div>
    <p class="result-sub">${r.total}문제 중 ${r.right}개 정답 · 최대 ${r.maxCombo} 콤보</p>
    ${r.missed.length ? `<div class="missed"><b>틀린 단어</b>${r.missed.map((m) => `<div><b>${esc(m.word)}</b> ${esc(m.meaning)}</div>`).join("")}</div>` : ""}
    <div class="row center"><button id="srMenu">처음으로</button><button class="primary" id="srAgain">${icon("repeat")}다시 하기</button></div></div>`;
  $("#srMenu", sec).onclick = renderSpeedMenu;
  $("#srAgain", sec).onclick = startSpeed;
  gainXP(Math.max(5, Math.round(r.score / 10)), "스피드런");
}

// ---------------------------------------------------------------------------
// 키보드
// ---------------------------------------------------------------------------
document.addEventListener("keydown", (e) => {
  if (currentView() !== "words" || e.target.closest("input, textarea, select") || e.ctrlKey || e.metaKey || e.altKey) return;
  if (isActive("speed") && sr && /^[1-4]$/.test(e.key)) return answerSpeed(+e.key - 1);
  if (isActive("review") && dueWords().length) {
    if (e.key === " " && !flipped) { e.preventDefault(); $("#flipBtn", sec)?.click(); }
    else if (flipped && /^[1-4]$/.test(e.key)) $$("#reviewBox [data-q]", sec)[+e.key - 1]?.click();
    return;
  }
  if (isActive("daily")) {
    const set = dailyToday();
    if (!set || set.done) return;
    if (set.stage === "learn") {
      if (e.key === "ArrowRight") $("#dNext", sec)?.click();
      if (e.key === "ArrowLeft") $("#dPrev", sec)?.click();
      if (e.key === " ") { e.preventDefault(); speak(set.words[set.i].word); }
    } else if (set.stage === "quiz" && /^[1-4]$/.test(e.key)) quizAnswer?.(+e.key - 1);
  }
});
