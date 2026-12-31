// 📖 영문 해석: 지문 만들기 · 끊어 읽기 구조 분석 · 직독직해 · 내 해석 채점
import { db, logActivity } from "../core/store.js";
import { $, $$, esc, icon, shuffle } from "../core/dom.js";
import { api } from "../core/api.js";
import { register, go } from "../core/router.js";
import { renderWriting } from "./writing.js";
import { renderLibrary } from "./library.js";
import { matchLesson } from "../data/grammar.js";
import { pageHead, tabsHtml, showTab, pickTab, segmented, showError, loadingCard, busy, toast } from "../core/ui.js";
import { addWord, todaysWords } from "../core/srs.js";
import { stopSpeaking } from "../core/speech.js";

const SAMPLES = [
  "The company announced that it would postpone the product launch until the supply chain issues that had affected its overseas factories were fully resolved.",
  "What surprised me most was not the size of the city but how quickly people adapted to the changes brought about by the new transportation system.",
  "Employees who wish to attend the training session must register by Friday, as seating is limited and priority will be given to new hires.",
  "Had the researchers not noticed the unusual pattern in the data, the breakthrough might never have happened.",
];
const ROLES = { subject: "주어", verb: "동사", object: "목적어", complement: "보어", modifier: "수식어", connector: "연결어" };
const KINDS = { article: "기사", email: "이메일", notice: "공지", story: "이야기" };
let sec, kind = "article", tab = "read";

register("reading", {
  title: "읽기 · 쓰기",
  init(el) {
    sec = el;
    el.innerHTML = `
      ${pageHead("읽기 · 쓰기", "영문을 끊어 읽고 직독직해하거나, 내가 보던 기사·자막으로 읽기 연습을 하고, 직접 영어로 써서 AI 첨삭을 받아요.")}
      ${tabsHtml([["read", "해석"], ["library", "내 글 · 자막"], ["write", "영작"]])}
      <div data-panel="read">
      <div class="card">
        <div class="row between wrap">
          <div class="row wrap"><div id="kindSeg"></div><button id="passageBtn">${icon("wand")}오늘의 단어로 지문 만들기</button></div>
          <button class="ghost sm" id="sampleBtn">예문 넣기</button>
        </div>
        <div id="passageTitle" class="passage-title hidden"></div>
        <textarea id="readText" rows="5" placeholder="해석하고 싶은 영어 문장이나 문단을 붙여 넣으세요."></textarea>
        <div class="row between wrap">
          <span class="hint small" id="charCount">0 / 2000자</span>
          <div class="row"><button id="tryBtn">${icon("pen")}내가 먼저 해석하기</button><button class="primary" id="analyzeBtn">${icon("sparkles")}구조 분석</button></div>
        </div>
      </div>
      <div class="card hidden" id="translateBox">
        <div class="card-head"><h3>내 해석</h3><span class="hint">AI가 의미 정확도를 채점해요</span></div>
        <textarea id="myTranslation" rows="3" placeholder="위 영어를 한국어로 해석해 보세요."></textarea>
        <div class="row end"><button class="primary" id="gradeBtn">채점하기</button></div>
        <div id="gradeResult"></div>
      </div>
      <div id="analysis"></div>
      </div>
      <div data-panel="library"><div id="libBox"></div></div>
      <div data-panel="write"><div id="writeBox"></div></div>`;
    $$(".tabs [data-tab]", el).forEach((b) => (b.onclick = () => go("reading", b.dataset.tab)));
    segmented($("#kindSeg", el), Object.entries(KINDS), kind, (v) => (kind = v));
    const text = $("#readText", el);
    text.oninput = () => ($("#charCount", el).textContent = `${text.value.length} / 2000자`);
    $("#sampleBtn", el).onclick = () => { lessonFocus = null; text.value = SAMPLES[Math.floor(Math.random() * SAMPLES.length)]; text.oninput(); $("#passageTitle", el).classList.add("hidden"); };
    $("#passageBtn", el).onclick = makePassage;
    $("#tryBtn", el).onclick = () => { $("#translateBox", el).classList.toggle("hidden"); $("#myTranslation", el).focus(); };
    $("#analyzeBtn", el).onclick = analyze;
    $("#gradeBtn", el).onclick = grade;
  },
  enter(t) {
    tab = pickTab(sec, t, tab);
    stopSpeaking();
    showTab(sec, tab);
    if (tab === "write") renderWriting($("#writeBox", sec));
    if (tab === "library") renderLibrary($("#libBox", sec));
  },
  leave() { stopSpeaking(); },
});

let lessonFocus = null; // 문법 레슨에서 만든 지문이면 그 레슨

/** 문법 레슨 → 그 문법이 들어간 지문을 만들어 해석 화면으로 */
export function grammarPassage(lesson) {
  go("reading", "read");
  return makePassage({ lesson });
}

/** 홈 코스에서 바로 지문을 만들 때 */
export async function makePassage({ lesson = null } = {}) {
  const btn = $("#passageBtn", sec);
  busy(btn, true, "만드는 중…");
  if (lesson) $("#analysis", sec).innerHTML = loadingCard(`'${lesson.title}' 문법이 들어간 지문을 만드는 중…`, "보통 3~8초 걸려요");
  try {
    const words = lesson ? [] : shuffle(todaysWords(8)).slice(0, 6);
    const grammar = lesson ? `${lesson.title} — ${lesson.summary}` : "";
    const p = await api("/api/reading-passage", { words, level: db.settings.level, kind, grammar });
    lessonFocus = lesson;
    $("#readText", sec).value = p.passage;
    $("#readText", sec).oninput();
    const t = $("#passageTitle", sec);
    t.innerHTML = `${icon("book")}${esc(p.title)}${words.length ? `<span class="hint small">오늘의 단어 ${words.length}개 포함</span>` : ""}`
      + (lesson ? `<a class="badge badge-accent" href="#/grammar/${lesson.id}">문법 레슨 ${lesson.no} · ${esc(lesson.title)}</a>` : "");
    t.classList.remove("hidden");
    if (lesson) {
      $("#analysis", sec).innerHTML = `<div class="alert alert-info g-callout">${icon("sparkles")}<div>
        <b>이 지문에서 '${esc(lesson.title)}'을(를) 찾아보세요.</b> ${esc(lesson.read.tip)}
        <div class="hint small">먼저 [내가 먼저 해석하기]로 직접 해석해 보고, [구조 분석]으로 끊어 읽기와 핵심 문법을 확인하세요.</div></div></div>`;
      $("#gradeResult", sec).innerHTML = "";
      $("#myTranslation", sec).value = "";
      return;
    }
    $("#analysis", sec).innerHTML = "";
    $("#gradeResult", sec).innerHTML = "";
    $("#myTranslation", sec).value = "";
  } catch (e) {
    toast(e.message, "bad");
    if (lesson) $("#analysis", sec).innerHTML = "";
  } finally { busy(btn, false); }
}

async function analyze() {
  const text = $("#readText", sec).value.trim();
  if (!text) { toast("영어 문장을 입력해 주세요"); return $("#readText", sec).focus(); }
  if (text.length > 2000) return toast("2000자 이하로 입력해 주세요");
  const out = $("#analysis", sec);
  const btn = $("#analyzeBtn", sec);
  busy(btn, true, "분석 중…");
  out.innerHTML = loadingCard("문장 구조를 분석하는 중…", "보통 5~10초 걸려요");
  try {
    const a = await api("/api/analyze", { text });
    logActivity("reading");
    out.innerHTML = `
      <div class="card">
        <div class="card-head"><h3>끊어 읽기 · 문장 성분</h3><span class="hint">단어를 더블클릭하면 단어장에 저장할 수 있어요</span></div>
        <div class="chunks">${a.chunks.map((c) => `<span class="chunk r-${esc(c.role)}" title="${esc(ROLES[c.role] || c.role)}">${esc(c.text)}<small>${esc(c.meaning_ko)}</small></span>`).join("")}</div>
        <div class="legend">${Object.entries(ROLES).map(([k, v]) => `<span class="r-${k}">${v}</span>`).join("")}</div>
      </div>
      <div class="grid-2">
        <div class="card"><h3>직독직해</h3><p class="reading-line">${esc(a.direct_reading)}</p></div>
        <div class="card"><h3>자연스러운 해석</h3><p class="reveal" tabindex="0" title="눌러서 보기">${esc(a.natural_translation)}</p><p class="hint small">먼저 스스로 해석해 본 뒤 눌러서 확인하세요</p></div>
      </div>
      <div class="grid-2">
        <div class="card"><h3>핵심 문법</h3>${a.grammar_points.map((g) => {
          const l = matchLesson(`${g.point} ${g.explanation_ko}`);
          return `<div class="gp"><b>${esc(g.point)}</b><p>${esc(g.explanation_ko)}</p>${l ? `<a class="link small" href="#/grammar/${l.id}">${icon("book")}레슨 ${l.no} · ${esc(l.title)} 배우기</a>` : ""}</div>`;
        }).join("")}${lessonFocus ? `<a class="btn sm g-back" href="#/grammar/${lessonFocus.id}">${icon("left")}'${esc(lessonFocus.title)}' 레슨으로 돌아가기</a>` : ""}</div>
        <div class="card"><h3>외울 단어</h3><div class="kw-list">${a.key_words.map((k, i) => `<div class="kw"><div><b>${esc(k.word)}</b><span>${esc(k.meaning_ko)}</span></div><button class="icon-btn sm" data-kw="${i}" title="단어장에 추가">${icon("plus")}</button></div>`).join("")}</div></div>
      </div>`;
    $(".reveal", out).onclick = (e) => e.currentTarget.classList.add("shown");
    $$("[data-kw]", out).forEach((b) => (b.onclick = () => {
      const k = a.key_words[+b.dataset.kw];
      addWord({ word: k.word, part_of_speech: "", meaning_ko: k.meaning_ko, example_en: text.slice(0, 200), example_ko: "" });
      b.disabled = true;
      b.innerHTML = icon("check");
    }));
  } catch (e) { showError(out, e, analyze); }
  finally { busy(btn, false); }
}

async function grade() {
  const text = $("#readText", sec).value.trim();
  const mine = $("#myTranslation", sec).value.trim();
  if (!text || !mine) return toast("영어 문장과 내 해석을 모두 입력해 주세요");
  const out = $("#gradeResult", sec);
  const btn = $("#gradeBtn", sec);
  busy(btn, true, "채점 중…");
  try {
    const g = await api("/api/grade", { text, user_translation: mine });
    logActivity("reading");
    out.innerHTML = `<div class="grade-box">
      <div class="score-ring" style="--p:${g.score}"><b>${g.score}</b><small>점</small></div>
      <div class="grow"><p>${esc(g.feedback_ko)}</p>
        ${g.mistakes.length ? `<ul class="mistakes">${g.mistakes.map((m) => `<li>${esc(m)}</li>`).join("")}</ul>` : ""}
        <div class="explain"><b>모범 해석</b><div>${esc(g.model_translation)}</div></div></div></div>`;
  } catch (e) { showError(out, e, grade); }
  finally { busy(btn, false); }
}
