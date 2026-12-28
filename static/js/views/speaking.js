// 🗣️ 회화: 상황별 AI 롤플레이 · 자동 교정 · 🎤 말하기 · 오늘의 단어 미션 · 대화 기록 · 표현 노트
import { db, save, logActivity, LEVELS } from "../core/store.js";
import { $, $$, esc, icon, shuffle, h } from "../core/dom.js";
import { api, stream } from "../core/api.js";
import { register, go } from "../core/router.js";
import { pageHead, tabsHtml, showTab, segmented, empty, celebrate, toast } from "../core/ui.js";
import { speak, stopSpeaking, listen, canListen, micAllowed } from "../core/speech.js";
import { gainXP } from "../core/progress.js";
import { todaysWords } from "../core/srs.js";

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
      ${tabsHtml([["talk", "대화하기"], ["logs", "대화 기록"], ["notes", "표현 노트"]])}
      <div data-panel="talk"><div id="talkBox"></div></div>
      <div data-panel="logs"><div id="logsBox"></div></div>
      <div data-panel="notes"><div id="notesBox"></div></div>`;
    $$(".tabs [data-tab]", el).forEach((b) => (b.onclick = () => go("speaking", b.dataset.tab)));
    renderTalk();
  },
  enter(t) {
    tab = t || tab;
    showTab(sec, tab);
    if (tab === "logs") renderLogs();
    if (tab === "notes") renderNotes();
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
  $("#endChat", box).onclick = () => { saveChat(); recog?.stop(); stopSpeaking(); chat = null; renderTalk(); };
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

function saveChat() {
  if (!chat || chat.messages.length < 2) return;
  const rec = { id: chat.id, date: Date.now(), label: `${chat.emoji} ${chat.label}`, messages: chat.messages, fixes: chat.fixes };
  db.chats = [rec, ...db.chats.filter((c) => c.id !== chat.id)].slice(0, 30);
  save();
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
      <summary><b>${esc(c.label)}</b><span class="hint">${new Date(c.date).toLocaleString("ko-KR", { month: "numeric", day: "numeric", hour: "2-digit", minute: "2-digit" })} · ${c.messages.filter((m) => m.role === "user").length}문장 · 교정 ${c.fixes.filter((f) => !f.is_natural).length}개</span>${icon("chevron", "chev")}</summary>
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
  if (!db.expressions.length) { box.innerHTML = `<div class="card">${empty("pen", "표현 노트가 비어 있어요", "회화에서 교정받은 문장이 자동으로 모여요. 틀린 문장 → 고친 문장을 소리 내어 따라 읽어 보세요.")}</div>`; return; }
  box.innerHTML = `<p class="hint">교정받은 표현 ${db.expressions.length}개 · 고친 문장을 소리 내어 따라 읽고, 익혔으면 ‘외웠어요’를 눌러 주세요.</p>
    <div class="notes-grid">${db.expressions.map((x) => `
      <div class="card note">
        <div class="note-wrong">${esc(x.original)}</div>
        <div class="note-right">${esc(x.corrected)}<button class="icon-btn sm" data-say="${esc(x.corrected)}">${icon("volume")}</button></div>
        <p class="hint">${esc(x.explanation_ko)}</p>
        ${x.alternatives?.length ? `<div class="alts">다른 표현 · ${x.alternatives.map(esc).join(" / ")}</div>` : ""}
        <div class="row between"><span class="hint small">${esc(x.scene || "")} · ${new Date(x.date).toLocaleDateString("ko-KR")}</span><button class="sm" data-done="${esc(x.id)}">${icon("check")}외웠어요</button></div>
      </div>`).join("")}</div>`;
  $$("[data-say]", box).forEach((b) => (b.onclick = () => speak(b.dataset.say)));
  $$("[data-done]", box).forEach((b) => (b.onclick = () => {
    db.expressions = db.expressions.filter((x) => x.id !== b.dataset.done);
    save();
    gainXP(3, "표현 정복");
    renderNotes();
  }));
}
