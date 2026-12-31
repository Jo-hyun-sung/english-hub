// 🗣️ 회화: 상황별 AI 롤플레이 · 자동 교정 · 🎤 말하기 · 오늘의 단어 미션 · 대화 기록 · 표현 노트
import { db, save, logActivity, LEVELS } from "../core/store.js";
import { $, $$, esc, icon, shuffle, h } from "../core/dom.js";
import { api, stream } from "../core/api.js";
import { register, go } from "../core/router.js";
import { pageHead, tabsHtml, showTab, pickTab, segmented, empty, celebrate, toast, loadingCard, showError } from "../core/ui.js";
import { speak, stopSpeaking, listen, canListen, micAllowed } from "../core/speech.js";
import { gainXP } from "../core/progress.js";
import { todaysWords } from "../core/srs.js";
import { mountShadow } from "../core/shadow.js";
import { renderPron } from "./pron.js";

const SCENARIOS = [
  ["cafe", "☕", "카페 주문", "ordering coffee at a cafe (you are the barista)"],
  ["airport", "✈️", "공항 체크인", "checking in at an airport counter (you are the airline staff)"],
  ["hotel", "🏨", "호텔 체크인", "checking into a hotel (you are the front desk clerk)"],
  ["interview", "💼", "영어 면접", "a job interview for an office position (you are the interviewer)"],
  ["meeting", "📊", "회사 회의", "a team meeting about a project schedule at work (you are a coworker)"],
  ["phone", "📞", "전화로 일정 변경", "a phone call to reschedule a business appointment (you are the client's assistant)"],
  ["friend", "😊", "친구와 잡담", "a casual chat with a new friend from abroad (you are the friend)"],
  ["shop", "🛍️", "쇼핑", "shopping for clothes (you are the shop assistant)"],
  ["directions", "🗺️", "길 묻기", "asking for directions in a city (you are a local)"],
  ["custom", "✏️", "직접 정하기", ""],
];
const SPEAK_LEVELS = { beginner: "초급", intermediate: "중급", advanced: "고급" };

let sec, tab = "talk";
let pick = { scenario: "cafe", level: "intermediate", mission: true };
let chat = null; // { id, scenario, label, emoji, level, messages, fixes, target_words, used, missionDone }
let recog = null;

register("speaking", {
  title: "회화",
  init(el) {
    sec = el;
    el.innerHTML = `
      ${pageHead("회화", "상황을 고르면 AI가 상대역을 맡아요. 내가 보낸 문장은 바로 교정돼요.")}
      ${tabsHtml([["talk", "대화하기"], ["logs", "대화 기록"], ["notes", "표현 노트"], ["pron", "발음 연습"]])}
      <div data-panel="talk"><div id="talkBox"></div></div>
      <div data-panel="logs"><div id="logsBox"></div></div>
      <div data-panel="notes"><div id="notesBox"></div></div>
      <div data-panel="pron"><div id="pronBox"></div></div>`;
    $$(".tabs [data-tab]", el).forEach((b) => (b.onclick = () => go("speaking", b.dataset.tab)));
    renderTalk();
  },
  enter(t) {
    tab = pickTab(sec, t, tab);
    showTab(sec, tab);
    if (tab === "logs") renderLogs();
    if (tab === "notes") renderNotes();
    if (tab === "pron") renderPron($("#pronBox", sec));
    if (tab === "talk" && chat) $("#chatInput", sec)?.focus();
  },
  leave() { recog?.stop(); stopSpeaking(); },
});

// ---------------------------------------------------------------------------
// 상황 고르기
// ---------------------------------------------------------------------------
function renderTalk() {
  if (chat) return renderChat();
  const box = $("#talkBox", sec);
  const words = todaysWords(5);
  box.innerHTML = `<div class="card">
    <div class="card-head"><h3>어떤 상황에서 대화할까요?</h3></div>
    <div class="scene-grid">${SCENARIOS.map(([id, emoji, label]) => `
      <button type="button" class="scene ${pick.scenario === id ? "on" : ""}" data-s="${id}"><span class="scene-emoji">${emoji}</span>${label}</button>`).join("")}</div>
    <input id="customScene" class="${pick.scenario === "custom" ? "" : "hidden"}" placeholder="예: 병원 접수처에서 진료 예약하기" maxlength="120">
    <div class="setup-row">
      <div class="field"><span class="field-label">수준</span><div id="sLevel"></div></div>
      <label class="switch ${words.length ? "" : "disabled"}"><input type="checkbox" id="sMission" ${pick.mission && words.length ? "checked" : ""} ${words.length ? "" : "disabled"}><span></span>오늘의 단어 미션</label>
      <label class="switch"><input type="checkbox" id="sAutoRead" ${db.settings.autoRead ? "checked" : ""}><span></span>답변 읽어 주기</label>
      <span class="grow"></span>
      <button class="primary lg" id="startChat">${icon("message")}대화 시작</button>
    </div>
    <p class="hint small">${words.length ? `미션을 켜면 오늘 외운 단어 중 5개를 대화에서 써 보는 도전이 생겨요.` : "오늘의 단어를 외우면 그 단어를 대화에서 써 보는 미션을 할 수 있어요."}
      ${canListen() ? (micAllowed() ? "🎤 버튼으로 말해서 입력할 수도 있어요." : "이 주소(http)에서는 브라우저 보안 때문에 🎤 음성 입력이 막혀요.") : "🎤 음성 입력은 Chrome·Edge에서 돼요."}</p>
  </div>`;
  $$(".scene", box).forEach((b) => (b.onclick = () => {
    pick.scenario = b.dataset.s;
    $$(".scene", box).forEach((x) => x.classList.toggle("on", x === b));
    $("#customScene", box).classList.toggle("hidden", pick.scenario !== "custom");
    if (pick.scenario === "custom") $("#customScene", box).focus();
  }));
  segmented($("#sLevel", box), Object.entries(SPEAK_LEVELS), pick.level, (v) => (pick.level = v));
  $("#sMission", box).onchange = (e) => (pick.mission = e.target.checked);
  $("#sAutoRead", box).onchange = (e) => { db.settings.autoRead = e.target.checked; save(); };
  $("#startChat", box).onclick = () => startChat(words);
}

function startChat(words) {
  const sc = SCENARIOS.find((s) => s[0] === pick.scenario);
  const custom = $("#customScene", sec).value.trim();
  if (sc[0] === "custom" && !custom) { toast("상황을 입력해 주세요"); $("#customScene", sec).focus(); return; }
  chat = {
    id: Date.now().toString(36), scenario: custom || sc[3], label: custom || sc[2], emoji: sc[1], level: pick.level,
    messages: [], fixes: [], used: [], missionDone: false,
    target_words: pick.mission ? shuffle(words).slice(0, 5) : [],
  };
  logActivity("chat_start");
  renderChat();
  reply();
}

// ---------------------------------------------------------------------------
// 대화
// ---------------------------------------------------------------------------
function renderChat() {
  const box = $("#talkBox", sec);
  box.innerHTML = `<div class="card chat-panel">
    <div class="chat-head">
      <span class="scene-emoji">${chat.emoji}</span>
      <div class="grow"><b>${esc(chat.label)}</b><div class="hint small">${SPEAK_LEVELS[chat.level]} · 문장을 보내면 바로 교정돼요</div></div>
      <button class="sm ghost" id="endChat">${icon("x")}대화 끝내기</button>
    </div>
    <div class="mission hidden" id="mission"></div>
    <div class="chat-log" id="chatLog" aria-live="polite"></div>
    <form class="composer" id="chatForm">
      <button type="button" class="icon-btn mic" id="micBtn" title="말하기">${icon("mic")}</button>
      <input id="chatInput" placeholder="영어로 답해 보세요 (막히면 한국어도 OK)" autocomplete="off">
      <button class="primary icon-btn" id="sendBtn" title="보내기">${icon("send")}</button>
    </form>
  </div>`;
  for (const m of chat.messages) {
    const b = bubble(m.role === "user" ? "me" : "ai", m.content);
    if (m.role === "user") { const f = chat.fixes.find((x) => x.original === m.content); if (f) fixNote(b, f); }
  }
  renderMission();
  $("#endChat", box).onclick = endChat;
  $("#chatForm", box).onsubmit = (e) => { e.preventDefault(); send($("#chatInput", box).value); };
  $("#micBtn", box).onclick = toggleMic;
  if (!canListen() || !micAllowed()) $("#micBtn", box).classList.add("hidden");
}

function bubble(who, text) {
  const log = $("#chatLog", sec);
  const el = h(`<div class="msg ${who}"><div class="bubble"></div></div>`);
  $(".bubble", el).textContent = text;
  if (who === "ai" && text) addSpeak(el, text);
  log.appendChild(el);
  log.scrollTop = log.scrollHeight;
  return el;
}

function addSpeak(el, text) {
  const b = h(`<button class="icon-btn sm speak" title="다시 듣기">${icon("volume")}</button>`);
  b.onclick = () => speak(text, { speaker: "W" });
  el.appendChild(b);
}

function fixNote(msgEl, c) {
  const note = h(`<div class="fix ${c.is_natural ? "ok" : ""}"></div>`);
  note.innerHTML = c.is_natural
    ? `${icon("check")}<div><b>자연스러워요!</b> ${esc(c.explanation_ko)}${alts(c)}</div>`
    : `${icon("pen")}<div><b>${esc(c.corrected)}</b><button class="icon-btn sm" title="듣기">${icon("volume")}</button><div>${esc(c.explanation_ko)}</div>${alts(c)}</div>`;
  note.querySelector("button")?.addEventListener("click", () => speak(c.corrected));
  msgEl.appendChild(note);
}
const alts = (c) => (c.alternatives?.length ? `<div class="alts">다른 표현 · ${c.alternatives.map(esc).join(" / ")}</div>` : "");

function setBusy(busy) {
  const input = $("#chatInput", sec);
  if (!input) return;
  input.disabled = $("#sendBtn", sec).disabled = $("#micBtn", sec).disabled = busy;
  if (!busy) input.focus();
}

async function reply() {
  const el = bubble("ai", "");
  const b = $(".bubble", el);
  b.innerHTML = `<span class="typing"><i></i><i></i><i></i></span>`;
  setBusy(true);
  try {
    const text = await stream("/api/chat", { scenario: chat.scenario, level: chat.level, messages: chat.messages, target_words: chat.target_words }, (t) => {
      b.textContent = t;
      $("#chatLog", sec).scrollTop = 1e9;
    });
    b.textContent = text;
    chat.messages.push({ role: "assistant", content: text });
    addSpeak(el, text);
    saveChat();
    if (db.settings.autoRead) speak(text, { speaker: "W" });
  } catch (e) {
    el.className = "msg error";
    b.innerHTML = `${icon("alert")}${esc(e.message)}`;
  } finally {
    setBusy(false);
  }
}

async function send(text) {
  text = text.trim();
  if (!text || !chat) return;
  $("#chatInput", sec).value = "";
  const lastAi = [...chat.messages].reverse().find((m) => m.role === "assistant")?.content || "";
  chat.messages.push({ role: "user", content: text });
  const el = bubble("me", text);
  checkMission(text);
  logActivity("speaking");
  const pending = h(`<div class="fix pending"><span class="spin"></span>교정 중…</div>`);
  el.appendChild(pending);
  // 교정과 다음 대사를 동시에 요청한다
  api("/api/correct", { sentence: text, context: lastAi })
    .then((c) => {
      pending.remove();
      fixNote(el, c);
      chat?.fixes.push({ original: text, ...c });
      if (!c.is_natural) {
        db.expressions.unshift({ id: Date.now().toString(36), original: text, corrected: c.corrected, explanation_ko: c.explanation_ko, alternatives: c.alternatives, date: Date.now(), scene: chat?.label || "" });
        db.expressions = db.expressions.slice(0, 300);
      }
      saveChat();
    })
    .catch(() => pending.remove());
  reply();
}

function saveChat(c = chat) {
  if (!c || c.messages.length < 2) return null;
  const old = db.chats.find((x) => x.id === c.id);
  const rec = { id: c.id, date: Date.now(), label: `${c.emoji} ${c.label}`, messages: c.messages, fixes: c.fixes, review: old?.review };
  db.chats = [rec, ...db.chats.filter((x) => x.id !== c.id)].slice(0, 30);
  save();
  return rec;
}

// ---------------------------------------------------------------------------
// 대화 리포트: 대화를 끝내면 AI가 전체 대화를 돌아본다
// ---------------------------------------------------------------------------
async function endChat() {
  recog?.stop();
  stopSpeaking();
  const c = chat;
  chat = null;
  const lines = c.messages.filter((m) => m.role === "user").length;
  const rec = saveChat(c);
  if (!rec || !lines) return renderTalk();
  const box = $("#talkBox", sec);
  box.innerHTML = `<div class="card">${loadingCard("대화를 돌아보는 중…", `내가 말한 ${lines}문장을 분석하고 있어요`)}</div>`;
  try {
    const review = await api("/api/chat-review", {
      scenario: c.scenario, level: c.level, messages: c.messages.slice(-60), target_words: c.target_words,
    });
    rec.review = review;
    save();
    gainXP(5 + Math.round(review.score / 10), "대화 리포트");
    renderReport(box, c, review);
  } catch (e) {
    showError(box, e, () => { chat = c; endChat(); }, renderTalk);
  }
}

function addExpression(text, scene) {
  if (db.expressions.some((x) => x.corrected === text)) return false;
  db.expressions.unshift({ id: Date.now().toString(36) + Math.random().toString(36).slice(2, 5), original: "", corrected: text,
    explanation_ko: "대화 리포트에서 추천받은 표현", alternatives: [], scene, date: Date.now() });
  save();
  return true;
}

function renderReport(box, c, r) {
  const lines = c.messages.filter((m) => m.role === "user").length;
  const fixed = c.fixes.filter((f) => !f.is_natural).length;
  box.innerHTML = `<div class="card report">
    <div class="report-head">
      <div class="score-ring" style="--p:${r.score}"><b>${r.score}</b><small>점</small></div>
      <div class="grow"><p class="eyebrow">${esc(c.emoji)} ${esc(c.label)} · ${lines}문장 · 교정 ${fixed}개</p><h2>대화 리포트</h2><p class="report-sum">${esc(r.summary_ko)}</p></div>
    </div>
    <div class="grid-2 report-grid">
      <section><h3>${icon("sparkles")}잘한 점</h3><ul class="tips">${r.strengths_ko.map((t) => `<li>${esc(t)}</li>`).join("")}</ul></section>
      <section><h3>${icon("target")}미션 단어</h3>${c.target_words.length
        ? `<div class="chips">${c.target_words.map((w) => `<span class="mchip ${r.words_used.includes(w) ? "ok" : ""}">${r.words_used.includes(w) ? icon("check") : ""}${esc(w)}</span>`).join("")}</div>
           <p class="hint small">${r.words_used.length} / ${c.target_words.length}개를 대화에서 썼어요</p>`
        : `<p class="hint">이번 대화는 미션 없이 진행했어요.</p>`}</section>
    </div>
    ${r.fixes.length ? `<h3 class="rv-h">${icon("pen")}고쳐 말해 보기</h3>
      <div class="rv-list">${r.fixes.map((f, i) => `<div class="rv-item">
        <div class="note-wrong">${esc(f.original)}</div>
        <div class="note-right">${esc(f.better)}</div>
        <span class="tag">${esc(f.point_ko)}</span>
        <div data-rshadow="f${i}"></div></div>`).join("")}</div>` : ""}
    <h3 class="rv-h">${icon("message")}다음에 써 볼 표현</h3>
    <div class="rv-list">${r.next_expressions.map((x, i) => `<div class="rv-item">
      <div class="row between"><b class="rv-expr">${esc(x)}</b><button class="sm ghost" data-addx="${i}">${icon("plus")}노트에 추가</button></div>
      <div data-rshadow="x${i}"></div></div>`).join("")}</div>
    <div class="row between wrap mt">
      <button id="rvLogs">${icon("list")}대화 기록 보기</button>
      <button class="primary" id="rvNew">${icon("repeat")}새 대화 시작</button>
    </div>
  </div>`;
  r.fixes.forEach((f, i) => mountShadow($(`[data-rshadow="f${i}"]`, box), f.better));
  r.next_expressions.forEach((x, i) => mountShadow($(`[data-rshadow="x${i}"]`, box), x));
  $$("[data-addx]", box).forEach((b) => (b.onclick = () => {
    const ok = addExpression(r.next_expressions[+b.dataset.addx], c.label);
    b.disabled = true;
    b.innerHTML = `${icon("check")}${ok ? "추가됨" : "이미 있어요"}`;
  }));
  $("#rvLogs", box).onclick = () => go("speaking", "logs");
  $("#rvNew", box).onclick = renderTalk;
  if (r.score >= 80) celebrate("🗣️", `대화 ${r.score}점!`, "자연스럽게 잘 이어 갔어요");
}

// 🎯 미션: 오늘의 단어를 대화에서 써 보기
const wordRegex = (w) => new RegExp(`\\b${w.toLowerCase().replace(/[.*+?^${}()|[\]\\]/g, "\\$&").replace(/e$/, "e?")}(s|es|d|ed|ing|ly)?\\b`, "i");

function renderMission() {
  const box = $("#mission", sec);
  if (!chat.target_words.length) return;
  box.classList.remove("hidden");
  box.innerHTML = `<span class="mission-label">${icon("target")}미션</span>${chat.target_words.map((w) =>
    `<span class="mchip ${chat.used.includes(w) ? "ok" : ""}">${chat.used.includes(w) ? icon("check") : ""}${esc(w)}</span>`).join("")}
    <span class="hint small">${chat.used.length} / ${chat.target_words.length}</span>`;
}

function checkMission(text) {
  for (const w of chat.target_words) {
    if (!chat.used.includes(w) && wordRegex(w).test(text)) { chat.used.push(w); gainXP(5, `미션 단어 '${w}'`); }
  }
  renderMission();
  if (chat.target_words.length && chat.used.length === chat.target_words.length && !chat.missionDone) {
    chat.missionDone = true;
    gainXP(20, "미션 완료");
    celebrate("🎯", "미션 완료!", "오늘의 단어를 모두 대화에서 썼어요");
  }
}

function toggleMic() {
  if (recog) { recog.stop(); return; }
  const btn = $("#micBtn", sec), input = $("#chatInput", sec);
  btn.classList.add("listening");
  input.placeholder = "듣고 있어요… 영어로 말해 보세요";
  recog = listen({
    onInterim: (t) => (input.value = t),
    onFinal: (t) => { input.value = t; if (db.settings.autoSend) send(t); },
    onEnd: () => { recog = null; btn.classList.remove("listening"); input.placeholder = "영어로 답해 보세요 (막히면 한국어도 OK)"; },
  });
}

// ---------------------------------------------------------------------------
// 대화 기록 · 표현 노트
// ---------------------------------------------------------------------------
function renderLogs() {
  const box = $("#logsBox", sec);
  if (!db.chats.length) { box.innerHTML = `<div class="card">${empty("message", "아직 저장된 대화가 없어요", "대화를 하면 자동으로 저장돼요 (최근 30개).")}</div>`; return; }
  box.innerHTML = db.chats.map((c, i) => `
    <details class="card log">
      <summary><b>${esc(c.label)}</b>${c.review ? `<span class="badge badge-accent">${esc(c.review.score)}점</span>` : ""}<span class="hint">${new Date(c.date).toLocaleString("ko-KR", { month: "numeric", day: "numeric", hour: "2-digit", minute: "2-digit" })} · ${c.messages.filter((m) => m.role === "user").length}문장 · 교정 ${c.fixes.filter((f) => !f.is_natural).length}개</span>${icon("chevron", "chev")}</summary>
      ${c.review ? `<div class="log-review"><span class="score-pct ${c.review.score >= 80 ? "good" : c.review.score < 60 ? "bad" : ""}">${esc(c.review.score)}점</span><span>${esc(c.review.summary_ko)}</span></div>` : ""}
      <div class="chat-log static">${c.messages.map((m) => {
        const f = m.role === "user" ? c.fixes.find((x) => x.original === m.content) : null;
        return `<div class="msg ${m.role === "user" ? "me" : "ai"}"><div class="bubble">${esc(m.content)}</div>${f && !f.is_natural ? `<div class="fix">${icon("pen")}<div><b>${esc(f.corrected)}</b><div>${esc(f.explanation_ko)}</div></div></div>` : ""}</div>`;
      }).join("")}</div>
      <div class="row end"><button class="sm ghost" data-del="${i}">${icon("trash")}기록 삭제</button></div>
    </details>`).join("");
  $$("[data-del]", box).forEach((b) => (b.onclick = () => { db.chats.splice(+b.dataset.del, 1); save(); renderLogs(); }));
}

function renderNotes() {
  const box = $("#notesBox", sec);
  if (!db.expressions.length) { box.innerHTML = `<div class="card">${empty("pen", "표현 노트가 비어 있어요", "회화에서 교정받은 문장이 자동으로 모여요. 🎤 따라 말하기로 고친 문장을 입에 붙여 보세요.")}</div>`; return; }
  box.innerHTML = `<p class="hint">교정받은 표현 ${esc(db.expressions.length)}개 · 고친 문장을 🎤 따라 말하기로 연습하고, 익혔으면 ‘외웠어요’를 눌러 주세요.</p>
    <div class="notes-grid">${db.expressions.map((x) => `
      <div class="card note">
        ${x.original ? `<div class="note-wrong">${esc(x.original)}</div>` : ""}
        <div class="note-right">${esc(x.corrected)}</div>
        <p class="hint">${esc(x.explanation_ko)}</p>
        <div data-nshadow="${esc(x.id)}"></div>
        ${x.alternatives?.length ? `<div class="alts">다른 표현 · ${x.alternatives.map(esc).join(" / ")}</div>` : ""}
        <div class="row between"><span class="hint small">${esc(x.scene || "")} · ${new Date(x.date).toLocaleDateString("ko-KR")}</span><button class="sm" data-done="${esc(x.id)}">${icon("check")}외웠어요</button></div>
      </div>`).join("")}</div>`;
  for (const x of db.expressions) {
    let rewarded = false;
    mountShadow($(`[data-nshadow="${CSS.escape(x.id)}"]`, box), x.corrected, {
      onScore: (sc) => { if (sc >= 90 && !rewarded) { rewarded = true; gainXP(2, "따라 말하기"); } },
    });
  }
  $$("[data-done]", box).forEach((b) => (b.onclick = () => {
    db.expressions = db.expressions.filter((x) => x.id !== b.dataset.done);
    save();
    gainXP(3, "표현 정복");
    renderNotes();
  }));
}
