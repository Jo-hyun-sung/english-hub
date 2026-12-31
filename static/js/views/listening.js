// 🎧 토익 LC (Part 1 · 2 · 3 · 4) + ✍️ 받아쓰기
// 문제 은행의 대본은 미리 만든 음성 파일로, AI가 만든 대본은 브라우저가 화자별 목소리로 읽는다.
import { db, save, today, logActivity } from "../core/store.js";
import { $, $$, esc, icon, shuffle, ABCD } from "../core/dom.js";
import { api, aiStatus } from "../core/api.js";
import { pickBank, pickDictation } from "../core/bank.js";
import { toast, showError, loadingCard, segmented, empty } from "../core/ui.js";
import { speak, speakLines, stopSpeaking } from "../core/speech.js";
import { clips } from "../core/lcaudio.js";
import { LC1 } from "../data/listening.js";
import { partOf } from "../core/wrongnote.js";
import { gainXP } from "../core/progress.js";
import { todaysWords } from "../core/srs.js";
import { diffWords } from "../core/textdiff.js";
import { uid, questionHtml, picked, markQuestion, recordToeic, addReportLink, verifiedBadge, bankBadge, scoreLine, PART_LABEL } from "./questions.js";

const choiceLines = (it) => it.choices.map((c, j) => ({ speaker: "M", text: `${ABCD[j]}. ${c}`, audio: clips(it.bank, "M", c, ABCD[j]) }));

const part2Lines = (it) => [
  { speaker: "W", text: it.question, audio: clips(it.bank, "W", it.question) },
  ...choiceLines(it),
];

/** 재생 버튼. maxPlays를 주면 재생 횟수를 제한한다 (모의고사). plays: 이미 들은 횟수, rate: 정해진 속도(없으면 설정한 속도)
 *  btn.start(): 재생하고, 끝까지 들었으면 true. btn.unlock(): 횟수 제한을 푼다 */
export function playButton(lines, { label = "듣기", maxPlays = 0, plays = 0, onPlay, onLine, rate } = {}) {
  const btn = document.createElement("button");
  btn.type = "button";
  btn.className = "play";
  let playing = false;
  const idle = () => {
    btn.innerHTML = `${icon("play")}<span>${label}</span>${maxPlays ? `<small>${maxPlays - plays}회 남음</small>` : ""}`;
    btn.classList.remove("on");
    if (maxPlays && plays >= maxPlays) btn.disabled = true;
  };
  idle();
  btn.used = () => plays;
  btn.unlock = () => { maxPlays = 0; rate = undefined; btn.disabled = false; if (!playing) idle(); };
  btn.start = async () => {
    if (maxPlays && plays >= maxPlays) return false;
    plays++;
    onPlay?.(plays);
    $$(".play.on").forEach((b) => b.dispatchEvent(new Event("stopped")));
    playing = true;
    btn.classList.add("on");
    btn.innerHTML = `${icon("stop")}<span>멈춤</span><span class="eq"><i></i><i></i><i></i></span>`;
    const heard = await speakLines(lines, { onLine, rate });
    btn.dispatchEvent(new Event("stopped"));
    return heard;
  };
  btn.onclick = () => { if (playing) stopSpeaking(); else btn.start(); };
  btn.addEventListener("stopped", () => { playing = false; idle(); });
  return btn;
}

/** LC 블록. kind: part1 | part2 | talk → { el, play(재생 버튼), grade({ record, exam }), answered(), count, setSubs(on) } */
export function buildLcBlock(kind, data, { startNo = 1, maxPlays = 0, plays = 0, onPlay, subtitles = false, part = "", level, rate } = {}) {
  const el = document.createElement("div");
  el.className = "block lc";
  const id = uid("lc");
  let qs;
  if (kind === "part1") {
    qs = [{ question: `[사진] ${data.scene_ko}`, choices: data.choices, answer_index: data.answer_index, category: data.category,
      explanation_ko: data.explanation_ko, key_word: data.key_word, key_word_ko: data.key_word_ko, bank: data.bank, level: data.level }];
    el.innerHTML = `
      <div class="lc-top"><span class="play-slot"></span><span class="hint">사진을 보고, 들려주는 네 문장 중 사진을 맞게 설명한 것을 고르세요</span></div>
      <img class="p1-photo" src="${esc(data.photoUrl)}" alt="Part 1 문제 사진">
      <div class="script ${subtitles ? "" : "hidden"}">${data.choices.map((c, j) => `<div class="line"><b>${ABCD[j]}</b> ${esc(c)}</div>`).join("")}</div>
      ${questionHtml(startNo, qs[0], `${id}-0`, { title: "사진을 가장 잘 묘사한 문장은?", textless: true })}`;
    el.querySelector(".play-slot").appendChild(playButton(choiceLines(data), { maxPlays, plays, onPlay, rate }));
  } else if (kind === "part2") {
    qs = [{ question: data.question, choices: data.choices, answer_index: data.answer_index, category: data.category, explanation_ko: data.explanation_ko, key_word: data.key_word, key_word_ko: data.key_word_ko, bank: data.bank, level: data.level }];
    el.innerHTML = `
      <div class="lc-top"><span class="play-slot"></span><span class="hint">질문을 듣고 가장 알맞은 응답을 고르세요</span></div>
      <div class="script ${subtitles ? "" : "hidden"}"><div class="line"><b>Q</b> ${esc(data.question)}</div>${data.choices.map((c, j) => `<div class="line"><b>${ABCD[j]}</b> ${esc(c)}</div>`).join("")}</div>
      ${questionHtml(startNo, qs[0], `${id}-0`, { title: "가장 알맞은 응답은?", textless: true })}`;
    el.querySelector(".play-slot").appendChild(playButton(part2Lines(data), { maxPlays, plays, onPlay, rate }));
  } else {
    qs = data.questions;
    el.innerHTML = `
      <div class="lc-top"><span class="play-slot"></span><span class="tag">${esc(data.setting_ko)}</span></div>
      <div class="script ${subtitles ? "" : "hidden"}">${data.lines.map((l, k) => `<div class="line" data-k="${k}"><b>${esc(l.speaker)}</b> ${esc(l.text)}</div>`).join("")}</div>
      ${qs.map((q, i) => questionHtml(startNo + i, q, `${id}-${i}`)).join("")}`;
    const highlight = (k) => $$(".line", el).forEach((x) => x.classList.toggle("now", +x.dataset.k === k));
    el.querySelector(".play-slot").appendChild(playButton(data.lines.map((l) => ({ ...l, audio: clips(data.bank, l.speaker, l.text) })), { label: kind === "talk" && data.lines.every((l) => l.speaker === data.lines[0].speaker) ? "담화 듣기" : "대화 듣기", maxPlays, plays, onPlay, onLine: highlight, rate }));
  }

  const play = $(".play", el);
  const answered = () => qs.every((_, i) => picked(el, `${id}-${i}`) >= 0);
  const setSubs = (on) => $(".script", el).classList.toggle("hidden", !on);

  /** 채점한다. record가 false면 표시만 하고(다시 보기), 답을 고르지 않은 문제는 기록하지 않는다 */
  function grade({ record = true, exam = 0 } = {}) {
    play.unlock(); // 채점한 뒤에는 몇 번이든 다시 듣는다
    const results = qs.map((q, i) => {
      const pick = picked(el, `${id}-${i}`);
      const box = $$(".q", el)[i];
      return { q, box, pick, ok: markQuestion(box, q, pick) };
    });
    // 대본·해석 공개
    const sc = $(".script", el);
    sc.classList.remove("hidden");
    if (kind === "part1") {
      sc.innerHTML = `<div class="hint small">${esc(data.scene_ko)}</div>` +
        data.choices.map((c, j) => `<div class="line ${j === data.answer_index ? "answer" : ""}"><b>${ABCD[j]}</b> ${esc(c)} <span class="ko">${esc(data.choices_ko?.[j] || "")}</span></div>`).join("");
    } else if (kind === "part2") {
      sc.innerHTML = `<div class="line"><b>Q</b> ${esc(data.question)} <span class="ko">${esc(data.question_ko)}</span></div>` +
        data.choices.map((c, j) => `<div class="line ${j === data.answer_index ? "answer" : ""}"><b>${ABCD[j]}</b> ${esc(c)} <span class="ko">${esc(data.choices_ko?.[j] || "")}</span></div>`).join("");
    } else {
      sc.insertAdjacentHTML("beforeend", `<details class="ko-block"><summary>해석 보기</summary><div>${esc(data.script_ko).replace(/\n/g, "<br>")}</div></details>`);
    }
    if (record) {
      const script = kind !== "talk" ? "" : data.lines.map((l) => `${l.speaker}: ${l.text}`).join("\n");
      results.filter((r) => r.pick >= 0).forEach((r) => {
        const rec = recordToeic({ ...r.q, question: kind === "part2" ? `[듣기] ${data.question}` : r.q.question }, r.ok, script, "lc", { part, level: r.q.level || level, exam });
        addReportLink(r.box, r.q, r.ok, rec);
      });
    }
    return results;
  }
  return { el, play, grade, answered, count: qs.length, setSubs };
}

/** 오답 노트의 듣기 문제: 대본 대신 재생 버튼을 붙이고, 대본은 채점한 뒤에 보여 준다 (renderQuestionSet이 그린다) */
export function wrongListening(w) {
  const part = partOf(w);
  const script = (rows) => `<div class="script">${rows.map(([who, text, on]) => `<div class="line ${on ? "answer" : ""}"><b>${esc(who)}</b> ${esc(text)}</div>`).join("")}</div>`;
  const choices = () => w.choices.map((c, j) => [ABCD[j], c, j === w.answer_index]);
  if (part === "lc1") {
    const photo = LC1.find((x) => x.bank === w.bank)?.photoUrl;
    if (!photo) return { ...w, audio: () => playButton(choiceLines(w)) }; // AI가 만든 문제는 사진을 남기지 않아서 장면 설명과 글로 푼다
    return { ...w, question: "사진을 가장 잘 묘사한 문장은?", photo, textless: true, audio: () => playButton(choiceLines(w)), reveal: () => script(choices()) };
  }
  if (part === "lc2") {
    const question = String(w.question).replace(/^\[듣기\]\s*/, "");
    return { ...w, question: "가장 알맞은 응답은?", textless: true, audio: () => playButton(part2Lines({ ...w, question })), reveal: () => script([["Q", question], ...choices()]) };
  }
  const lines = String(w.passage).split(/\n(?=[MW]2?: )/).map((l) => { const [, speaker = "W", text = l] = /^([MW]2?): ([^]*)$/.exec(l) || []; return { speaker, text }; });
  return { ...w, audio: () => playButton(lines.map((l) => ({ ...l, audio: clips(w.bank, l.speaker, l.text) })), { label: part === "lc3" ? "대화 듣기" : "담화 듣기" }), reveal: () => script(lines.map((l) => [l.speaker, l.text])) };
}

/** LC 연습 문제 만들기 (토익 > 연습). bank면 문제 은행에서 바로 꺼낸다 */
export async function generateLC(area, part, count, { again, home, photos, bank = false, wide = false, tag = "" } = {}) {
  stopSpeaking();
  if (part === "lc1" && !photos && !bank) return part1Picker(area, count, { again, home, tag });
  if (!bank) area.innerHTML = loadingCard(part === "lc1" ? "사진을 보고 문제를 만들고, 다른 AI가 사진을 보며 정답을 검증하는 중…" : "듣기 대본과 문제를 만들고 정답을 검증하는 중…",
    part === "lc1" ? "사진 한 장에 5~10초쯤 걸려요" : "보통 5~15초 걸려요");
  let blocks, verified;
  const level = db.settings.level; // 푸는 동안 설정을 바꿔도 만든 난이도로 기록한다
  const opts = { subtitles: db.settings.subtitles, part, level };
  const ready = bank && pickBank(part, { count, level, seen: db.bankSeen, wide });
  try {
    if (part === "lc1") {
      const items = ready?.items || await part1Items(photos, area);
      verified = true;
      blocks = items.map((it, i) => buildLcBlock("part1", it, { ...opts, startNo: i + 1 }));
    } else if (part === "lc2") {
      const res = ready || await api("/api/lc/part2", { count, level });
      verified = res.verified;
      blocks = res.items.map((it, i) => buildLcBlock("part2", it, { ...opts, startNo: i + 1 }));
    } else {
      const res = ready || await api("/api/lc/talk", { part: part.slice(2), sets: Math.min(count, 3), level });
      verified = res.verified;
      let no = 1;
      blocks = res.sets.map((t) => { const b = buildLcBlock("talk", t, { ...opts, startNo: no }); no += b.count; return b; });
    }
  } catch (e) { showError(area, e, () => generateLC(area, part, count, { again, home, photos, bank, wide, tag }), home); return; }

  area.innerHTML = `<div class="card qset">
    <div class="qset-head">${bank ? bankBadge() : verifiedBadge(verified)}<span class="tag">${PART_LABEL[part]}</span>${tag ? `<span class="tag">${tag}</span>` : ""}<span class="grow"></span>
      <label class="switch"><input type="checkbox" id="subToggle" ${db.settings.subtitles ? "checked" : ""}><span></span>자막</label>
      <div id="rateSeg" aria-label="읽기 속도"></div></div>
    <div class="blocks"></div>
    <div class="qset-foot"><span class="hint answered"></span><span class="grow"></span><button class="primary submit">채점하기</button></div></div>`;
  const root = area.firstElementChild;
  blocks.forEach((b) => $(".blocks", root).appendChild(b.el));
  const total = blocks.reduce((a, b) => a + b.count, 0);
  const count_ = () => ($(".answered", root).textContent = `${$$("input:checked", root).length} / ${total} 답함`);
  count_();
  root.addEventListener("change", count_);
  $("#subToggle", root).onchange = (e) => { db.settings.subtitles = e.target.checked; save(); blocks.forEach((b) => b.setSubs(e.target.checked)); };
  segmented($("#rateSeg", root), [["0.8", "0.8×"], ["0.9", "0.9×"], ["1", "1.0×"], ["1.1", "1.1×"], ["1.2", "1.2×"]], String(Math.round(db.settings.rate * 10) / 10), (v) => { db.settings.rate = +v; db.lcRecent = []; save(); });
  $(".submit", root).onclick = () => {
    if (!blocks.every((b) => b.answered())) return toast("모든 문제에 답해 주세요");
    stopSpeaking();
    const results = blocks.flatMap((b) => b.grade());
    const ok = results.filter((r) => r.ok).length;
    const foot = $(".qset-foot", root);
    foot.innerHTML = `${scoreLine(ok, results.length)}<span class="grow"></span>${home ? `<button id="lcHome">${icon("left")}파트 선택</button>` : ""}${again ? `<button class="primary" id="lcAgain">${icon("repeat")}새 문제</button>` : ""}`;
    $("#lcAgain", foot)?.addEventListener("click", again);
    $("#lcHome", foot)?.addEventListener("click", home);
    if (ok === results.length && ok >= 3) logActivity("perfect");
  };
}

// ---------------------------------------------------------------------------
// 📷 Part 1 사진 묘사: 샘플 사진(무료 사진 서비스) 또는 내 사진으로 문제를 만든다
// ---------------------------------------------------------------------------
const SAMPLE_URL = (seed) => `https://picsum.photos/seed/${seed}/960/640`;

/** 이미지를 긴 변 1024px JPEG로 줄인다 (전송량 · 무료 한도 절약) */
async function toJpeg(blob) {
  const bmp = await createImageBitmap(blob);
  const k = Math.min(1, 1024 / Math.max(bmp.width, bmp.height));
  const canvas = Object.assign(document.createElement("canvas"), { width: Math.round(bmp.width * k), height: Math.round(bmp.height * k) });
  canvas.getContext("2d").drawImage(bmp, 0, 0, canvas.width, canvas.height);
  const url = canvas.toDataURL("image/jpeg", 0.85);
  return { url, b64: url.split(",")[1], mime: "image/jpeg" };
}

async function samplePhoto() {
  const res = await fetch(SAMPLE_URL(Math.random().toString(36).slice(2, 10)));
  if (!res.ok) throw new Error("샘플 사진을 불러오지 못했어요. 인터넷 연결을 확인하세요.");
  return toJpeg(await res.blob());
}

/** photos: [{ file } | { sample: true }] → 검증된 문제 목록. 샘플은 애매하면 다른 사진으로 최대 2번 바꾼다 */
async function part1Items(photos, area) {
  let done = 0;
  const label = () => { const h = $(".loading-card .hint", area); if (h) h.textContent = `${done} / ${photos.length}장 완료`; };
  const one = async (p) => {
    for (let attempt = 0; attempt < (p.sample ? 3 : 1); attempt++) {
      const img = p.sample ? await samplePhoto() : await toJpeg(p.file);
      try {
        const item = await api("/api/lc/part1", { image: img.b64, mime: img.mime, level: db.settings.level });
        done++; label();
        return { ...item, photoUrl: img.url };
      } catch (e) {
        if (!p.sample || attempt === 2 || !/애매|502|혼잡/.test(e.message)) throw e;
      }
    }
  };
  // 무료 한도를 생각해 두 장씩 동시에 만든다
  const out = [];
  for (let i = 0; i < photos.length; i += 2) {
    const batch = await Promise.allSettled(photos.slice(i, i + 2).map(one));
    batch.forEach((r) => r.status === "fulfilled" && out.push(r.value));
    if (!out.length && i + 2 >= photos.length) throw batch.find((r) => r.status === "rejected").reason;
  }
  if (!out.length) throw new Error("문제를 만들지 못했어요. 다시 시도하세요.");
  if (out.length < photos.length) toast(`${photos.length - out.length}장은 정답이 애매해서 뺐어요`);
  return out;
}

function part1Picker(area, count, opts) {
  area.innerHTML = `<div class="card p1-pick">
    <div class="p1-hero">${icon("camera")}</div>
    <h3>Part 1 · 사진 묘사</h3>
    <p class="hint">사진을 보고 네 문장을 들은 뒤, 사진을 맞게 설명한 문장을 골라요. AI가 사진을 직접 보고 문제를 만들고, 다른 AI 호출이 같은 사진으로 정답을 한 번 더 확인해요.</p>
    <div class="row center wrap">
      <button class="primary" id="p1Sample">${icon("sparkles")}샘플 사진으로 ${count}문제</button>
      <label class="btn" for="p1File">${icon("upload")}내 사진으로 만들기</label>
      <input type="file" id="p1File" accept="image/*" multiple class="hidden">
    </div>
    <p class="hint small">샘플 사진은 무료 사진 서비스(picsum.photos)에서 무작위로 가져와요. 내 사진은 문제를 만들 때만 연결한 AI로 보내고 저장하지 않아요. 얼굴·개인 정보가 보이는 사진은 피하세요.</p>
  </div>`;
  $("#p1Sample", area).onclick = () => generateLC(area, "lc1", count, { ...opts, photos: Array.from({ length: count }, () => ({ sample: true })) });
  $("#p1File", area).onchange = (e) => {
    const files = [...e.target.files].filter((f) => f.type.startsWith("image/")).slice(0, 5);
    if (!files.length) return toast("사진 파일을 골라 주세요");
    generateLC(area, "lc1", files.length, { ...opts, photos: files.map((file) => ({ file })) });
  };
}

// ---------------------------------------------------------------------------
// ✍️ 받아쓰기
// ---------------------------------------------------------------------------
let dict = null;

export function renderDictationIntro(box) {
  stopSpeaking();
  dict = null;
  box.innerHTML = `<div class="card intro-card">
    ${empty("pen", "받아쓰기", "문장을 듣고 그대로 받아 적어요. 오늘 외운 단어가 들어간 문장이 나오고, 틀린 단어를 색으로 보여 줘요.<br>귀가 트이는 가장 확실한 연습이에요.",
      `<div class="row center"><div id="dictCount"></div><button class="primary" id="dictStart">${icon("play")}시작하기</button></div>`)}
  </div>`;
  let count = 5;
  segmented($("#dictCount", box), [["3", "3문장"], ["5", "5문장"], ["10", "10문장"]], "5", (v) => (count = +v));
  $("#dictStart", box).onclick = () => startDictation(box, count);
}

async function startDictation(box, count) {
  box.innerHTML = loadingCard("받아쓰기 문장을 만드는 중…");
  try {
    const opts = { count, level: db.settings.level, words: shuffle(todaysWords()).slice(0, 5) };
    const items = (await aiStatus()).ready ? (await api("/api/dictation", opts)).sentences : pickDictation(opts); // 키가 없으면 필수 단어의 예문으로
    dict = { items, i: 0, scores: [], count };
    renderDictation(box);
  } catch (e) {
    showError(box, e, () => startDictation(box, count), () => renderDictationIntro(box));
  }
}

function renderDictation(box) {
  if (dict.i >= dict.items.length) return finishDictation(box);
  const it = dict.items[dict.i];
  box.innerHTML = `<div class="card focus-card">
    <div class="focus-top"><span class="hint">${dict.i + 1} / ${dict.items.length}</span>
      <div class="meter thin grow"><i style="width:${(dict.i / dict.items.length) * 100}%"></i></div></div>
    <div class="row center">
      <button class="play" id="dPlay">${icon("play")}<span>듣기</span></button>
      <button class="play soft" id="dSlow">${icon("play")}<span>천천히</span></button>
    </div>
    <input id="dictInput" class="dict-input" placeholder="들은 문장을 그대로 입력하세요" autocomplete="off" spellcheck="false">
    <div id="dictResult"></div>
    <div class="row"><span class="hint grow"><kbd>Enter</kbd> 확인 · <kbd>Ctrl</kbd>+<kbd>Space</kbd> 다시 듣기</span><button class="primary" id="dictCheck">확인</button></div>
  </div>`;
  const play = (rate) => speak(it.en, { speaker: "W", rate });
  $("#dPlay", box).onclick = () => play();
  $("#dSlow", box).onclick = () => play(0.65);
  const input = $("#dictInput", box);
  const check = $("#dictCheck", box);
  input.onkeydown = (e) => {
    if (e.key === "Enter" && !e.isComposing) { e.preventDefault(); check.click(); } // 막지 않으면 같은 Enter가 옮겨 간 '다음' 버튼까지 누른다
    if (e.key === " " && e.ctrlKey) { e.preventDefault(); play(); }
  };
  check.onclick = () => {
    if (check.dataset.next) { dict.i++; renderDictation(box); return; }
    const { parts, score } = diffWords(it.en, input.value);
    dict.scores.push(score);
    input.disabled = true;
    $("#dictResult", box).innerHTML = `
      <div class="diff">${parts.map((p) => `<span class="w-${p.t}">${esc(p.w)}</span>`).join(" ")}</div>
      <div class="explain"><div><b>${score}점</b> · ${esc(it.en)}</div><div class="hint">${esc(it.ko)}</div></div>
      <div class="legend"><span class="lg-ok">맞음</span><span class="lg-miss">못 들은 단어</span><span class="lg-extra">잘못 쓴 단어</span></div>`;
    check.textContent = dict.i === dict.items.length - 1 ? "결과 보기" : "다음";
    check.dataset.next = "1";
    check.focus();
  };
  play();
  input.focus();
}

function finishDictation(box) {
  const avg = Math.round(dict.scores.reduce((a, b) => a + b, 0) / dict.scores.length);
  gainXP(Math.round(avg / 10) + dict.items.length * 2, "받아쓰기");
  logActivity("dictation");
  box.innerHTML = `<div class="card result-card">
    <div class="result-emoji">${avg >= 90 ? "🏆" : avg >= 70 ? "👏" : "💪"}</div>
    <div class="hint">받아쓰기 평균</div><div class="big-num">${avg}<small>점</small></div>
    <div class="row center"><button id="dictBack">처음으로</button><button class="primary" id="dictAgain">${icon("repeat")}새 문장으로 다시</button></div></div>`;
  $("#dictAgain", box).onclick = () => startDictation(box, dict.count);
  $("#dictBack", box).onclick = () => renderDictationIntro(box);
}
