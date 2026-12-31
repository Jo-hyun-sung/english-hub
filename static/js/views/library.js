// 📥 내 글 · 자막 가져오기: 기사나 유튜브 자막을 붙여 넣어 문장별로 듣고 · 분석하고 · 모르는 단어를 모은다
import { db, save, logActivity } from "../core/store.js";
import { $, $$, esc, icon } from "../core/dom.js";
import { api } from "../core/api.js";
import { toast, busy, confirmDialog, spinner, errorBox } from "../core/ui.js";
import { speak, speakLines, stopSpeaking, canSpeak } from "../core/speech.js";
import { addWord, addWords, hasWord } from "../core/srs.js";
import { cleanImported, splitSentences, autoTitle, knownIn, matchMine, wordCount, MAX_IMPORT } from "../core/textimport.js";
import { lookupWord } from "./lookup.js";

const MAX_TEXTS = 20;
const ROLES = { subject: "주어", verb: "동사", object: "목적어", complement: "보어", modifier: "수식어", connector: "연결어" };
let box, openId = null;

db.library ??= [];

export function renderLibrary(el) {
  box = el;
  stopSpeaking();
  const doc = db.library.find((d) => d.id === openId);
  doc ? renderReader(doc) : renderList();
}

// ---------------------------------------------------------------------------
// 목록 + 가져오기
// ---------------------------------------------------------------------------
function renderList() {
  box.innerHTML = `
    <div class="card">
      <div class="card-head"><h3>${icon("import")}글 · 자막 가져오기</h3><span class="hint" id="libCount">0 / ${MAX_IMPORT}자</span></div>
      <p class="hint">평소 보던 영어 기사나 유튜브 영상 자막을 붙여 넣으면 문장별로 듣고, 모르는 단어를 눌러 저장하고, 어려운 문장은 구조 분석을 받을 수 있어요.</p>
      <details class="lib-how"><summary>${icon("play")}유튜브 자막 복사하는 법</summary>
        <ol><li>PC에서 영상 아래 설명란의 <b>…더보기</b> → <b>스크립트 표시</b>를 눌러요.</li>
        <li>오른쪽에 나온 스크립트를 드래그해서 전체 복사(Ctrl+C)해요.</li>
        <li>아래 칸에 붙여 넣어요. <b>시간 표시(0:01)와 [음악] 같은 표시는 자동으로 지워요.</b> 자막 파일(.srt, .vtt) 내용도 돼요.</li></ol>
      </details>
      <input id="libTitle" maxlength="60" placeholder="제목 (비워 두면 첫 문장으로)">
      <textarea id="libText" rows="7" placeholder="영어 글이나 자막을 붙여 넣으세요."></textarea>
      <div class="row end"><button class="primary" id="libAdd">${icon("import")}가져오기</button></div>
    </div>
    <div class="card"><div class="card-head"><h3>${icon("book")}내 글</h3><span class="hint">${esc(db.library.length)} / ${MAX_TEXTS}개 · 이 브라우저에 저장</span></div>
      ${db.library.length ? `<div class="lib-list">${db.library.map((d) => {
        const n = splitSentences(d.text).length;
        const p = Math.round(((d.pos || 0) / Math.max(1, n)) * 100);
        return `<div class="lib-item"><button class="lib-open" data-open="${esc(d.id)}"><b>${esc(d.title)}</b>
          <span class="hint small">${new Date(d.date).toLocaleDateString("ko-KR")} · ${wordCount(d.text)}단어 · ${n}문장${d.picked ? ` · 단어 ${esc(d.picked)}개 저장` : ""}</span>
          <div class="meter"><i style="width:${p}%"></i></div></button>
          <button class="icon-btn sm" data-del="${esc(d.id)}" title="지우기">${icon("trash")}</button></div>`;
      }).join("")}</div>` : `<p class="hint">아직 가져온 글이 없어요. 관심 있는 주제의 기사나 좋아하는 유튜버의 자막으로 시작해 보세요.</p>`}
    </div>`;
  const text = $("#libText", box);
  text.oninput = () => {
    const over = text.value.length > MAX_IMPORT * 1.5;
    $("#libCount", box).textContent = `${Math.min(text.value.length, 99999)} / ${MAX_IMPORT}자${over ? " (넘는 부분은 잘려요)" : ""}`;
  };
  $("#libAdd", box).onclick = () => {
    const clean = cleanImported(text.value);
    if (wordCount(clean) < 15) return toast("영어 문장을 조금 더 넣어 주세요 (15단어 이상)");
    if (db.library.length >= MAX_TEXTS) return toast(`글은 ${MAX_TEXTS}개까지 저장돼요. 다 읽은 글을 지워 주세요.`);
    const doc = { id: `t${Date.now()}`, title: $("#libTitle", box).value.trim() || autoTitle(clean), text: clean, date: Date.now(), pos: 0 };
    db.library.unshift(doc);
    save();
    openId = doc.id;
    renderReader(doc);
  };
  $$("[data-open]", box).forEach((b) => (b.onclick = () => { openId = b.dataset.open; renderLibrary(box); }));
  $$("[data-del]", box).forEach((b) => (b.onclick = async () => {
    const d = db.library.find((x) => x.id === b.dataset.del);
    if (!(await confirmDialog({ title: "이 글을 지울까요?", body: `'${esc(d.title)}' — 단어장에 넣은 단어는 그대로 남아요.`, ok: "지우기", danger: true }))) return;
    db.library = db.library.filter((x) => x !== d);
    save();
    renderList();
  }));
}

// ---------------------------------------------------------------------------
// 읽기 화면
// ---------------------------------------------------------------------------
const wordsHtml = (s) => esc(s).replace(/[A-Za-z][A-Za-z'’-]*/g, (w) => `<span class="lib-w">${w}</span>`);

function renderReader(doc) {
  const sents = splitSentences(doc.text);
  const mine = knownIn(doc.text, db.words.map((w) => w.word));
  const mineSet = new Set(db.words.map((w) => w.word.toLowerCase().trim()));
  box.innerHTML = `
    <div class="card lib-head">
      <div class="row between wrap">
        <button class="ghost sm" id="libBack">${icon("left")}목록</button>
        <div class="row wrap">
          ${canSpeak() ? `<button class="sm" id="libPlay"></button>` : ""}
          <button class="sm primary" id="libPick">${icon("sparkles")}외울 단어 뽑기</button>
        </div>
      </div>
      <h2>${esc(doc.title)}</h2>
      <p class="hint">${wordCount(doc.text)}단어 · ${sents.length}문장 · 내 단어장 단어 <b>${mine.length}</b>개가 나와요${mine.length ? ` <span class="lib-mine-sample">(${mine.slice(0, 6).map(esc).join(", ")}${mine.length > 6 ? " …" : ""})</span>` : ""}</p>
      <p class="hint small">단어를 누르면 뜻이 나와요 · 문장 옆 버튼으로 듣기, 구조 분석 · <span class="lib-w mine">노란 단어</span>는 단어장에 있는 단어</p>
      <div id="libWords"></div>
    </div>
    <div class="card lib-text">${sents.map((s, i) => `
      <div class="lib-sent ${i < (doc.pos || 0) ? "read" : ""}" data-i="${i}">
        <p>${wordsHtml(s)}</p>
        <div class="lib-acts">
          ${canSpeak() ? `<button class="icon-btn sm" data-say="${i}" title="듣기">${icon("volume")}</button>` : ""}
          <button class="icon-btn sm" data-an="${i}" title="구조 분석 · 해석">${icon("sparkles")}</button>
        </div>
        <div class="lib-an hidden"></div>
      </div>`).join("")}
      <div class="row center"><button class="primary" id="libDone">${icon("check")}다 읽었어요</button></div>
    </div>`;
  const playLabel = () => `${icon("volume")}${doc.pos > 0 && doc.pos < sents.length ? "이어서" : "처음부터"} 듣기`;
  $$(".lib-w", box).forEach((w) => { if (matchMine(w.textContent, mineSet)) w.classList.add("mine"); });

  const mark = (i) => {
    if (i + 1 > (doc.pos || 0)) { doc.pos = i + 1; save(); }
    $$(".lib-sent", box).forEach((el) => el.classList.toggle("read", +el.dataset.i < doc.pos));
  };
  $("#libBack", box).onclick = () => { openId = null; renderLibrary(box); };
  $(".lib-text", box).addEventListener("click", (e) => {
    const w = e.target.closest(".lib-w");
    if (w && !e.target.closest(".lib-an")) {
      const sent = w.closest(".lib-sent");
      lookupWord(w.textContent.replace(/[’']s$/, ""), sent.querySelector("p").innerText, e.pageX, e.pageY);
      mark(+sent.dataset.i);
    }
  });
  $$("[data-say]", box).forEach((b) => (b.onclick = () => { speak(sents[+b.dataset.say]); mark(+b.dataset.say); }));
  $$("[data-an]", box).forEach((b) => (b.onclick = () => analyzeSentence(b, sents[+b.dataset.an], () => mark(+b.dataset.an))));
  const playBtn = $("#libPlay", box);
  if (playBtn) playBtn.innerHTML = playLabel();
  playBtn?.addEventListener("click", async (e) => {
    const btn = e.currentTarget;
    if (btn.dataset.on) { stopSpeaking(); return; }
    btn.dataset.on = "1";
    btn.innerHTML = `${icon("stop")}멈추기`;
    const start = (doc.pos || 0) < sents.length ? doc.pos || 0 : 0;
    await speakLines(sents.slice(start).map((text) => ({ text })), {
      gap: 250,
      onLine: (k) => {
        $$(".lib-sent", box).forEach((el) => el.classList.toggle("now", +el.dataset.i === start + k));
        if (k >= 0) { $(`.lib-sent[data-i="${start + k}"]`, box)?.scrollIntoView({ block: "center", behavior: "smooth" }); mark(start + k); }
      },
    });
    delete btn.dataset.on;
    btn.innerHTML = playLabel();
    $$(".lib-sent.now", box).forEach((el) => el.classList.remove("now"));
  });
  $("#libPick", box).onclick = () => pickWords(doc);
  $("#libDone", box).onclick = () => {
    const first = !doc.done; // 끝까지 듣기만 한 글도 처음 마칠 때 기록한다
    doc.pos = sents.length;
    doc.done = Date.now();
    save();
    if (first) { logActivity("reading"); toast("다 읽었어요! 잘했어요 👏", "good"); }
    openId = null;
    renderLibrary(box);
  };
  if (doc.pos > 0 && doc.pos < sents.length) setTimeout(() => $(`.lib-sent[data-i="${doc.pos}"]`, box)?.scrollIntoView({ block: "center" }), 50);
}

async function analyzeSentence(btn, sentence, onDone) {
  const out = btn.closest(".lib-sent").querySelector(".lib-an");
  if (!out.classList.contains("hidden") && out.dataset.done) { out.classList.add("hidden"); return; }
  out.classList.remove("hidden");
  out.innerHTML = spinner("문장을 분석하는 중…");
  busy(btn, true);
  try {
    const a = await api("/api/analyze", { text: sentence });
    out.dataset.done = "1";
    out.innerHTML = `
      <div class="chunks">${a.chunks.map((c) => `<span class="chunk r-${esc(c.role)}" title="${esc(ROLES[c.role] || c.role)}">${esc(c.text)}<small>${esc(c.meaning_ko)}</small></span>`).join("")}</div>
      <p class="lib-ko"><b>해석</b> ${esc(a.natural_translation)}</p>
      ${a.grammar_points.slice(0, 2).map((g) => `<p class="hint small"><b>${esc(g.point)}</b> ${esc(g.explanation_ko)}</p>`).join("")}`;
    onDone();
  } catch (e) { out.innerHTML = errorBox(e); }
  finally { busy(btn, false); }
}

async function pickWords(doc) {
  const out = $("#libWords", box);
  const btn = $("#libPick", box);
  out.innerHTML = spinner("이 글에서 외울 만한 단어를 고르는 중…");
  busy(btn, true, "고르는 중…");
  try {
    const r = await api("/api/text-words", { text: doc.text, level: db.settings.level, count: 10, exclude: db.words.map((w) => w.word).slice(0, 400) });
    const words = r.words.map((w) => ({ ...w, source: `가져온 글 · ${doc.title}`.slice(0, 60) }));
    out.innerHTML = `<div class="lib-picks">
      <div class="row between"><b>이 글의 외울 단어 ${words.length}개</b><button class="sm primary" id="libAddAll">${icon("plus")}모두 단어장에</button></div>
      ${words.map((w, i) => `<div class="kw"><div><b>${esc(w.word)}</b> <span class="tag">${esc(w.part_of_speech)}</span><span>${esc(w.meaning_ko)}</span><small class="hint">${esc(w.example_en)}</small></div>
        <button class="icon-btn sm" data-add="${i}" ${hasWord(w.word) ? "disabled" : ""} title="단어장에 추가">${icon(hasWord(w.word) ? "check" : "plus")}</button></div>`).join("")}
    </div>`;
    const count = (n) => { doc.picked = (doc.picked || 0) + n; save(); };
    $$("[data-add]", out).forEach((b) => (b.onclick = () => {
      if (addWord(words[+b.dataset.add])) count(1);
      b.disabled = true;
      b.innerHTML = icon("check");
    }));
    $("#libAddAll", out).onclick = (e) => {
      const n = addWords(words);
      count(n);
      $$("[data-add]", out).forEach((b) => { b.disabled = true; b.innerHTML = icon("check"); });
      e.currentTarget.disabled = true;
      toast(n ? `${n}개를 단어장에 넣었어요. 단어 › 복습에서 바로 외울 수 있어요.` : "이미 모두 단어장에 있어요", "good");
    };
  } catch (e) { out.innerHTML = errorBox(e); }
  finally { busy(btn, false); }
}
