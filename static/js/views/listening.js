// 🎧 토익 LC (Part 2 · 3 · 4) + ✍️ 받아쓰기
// 대본은 AI가 만들고, 음성은 브라우저가 화자별 목소리로 읽는다.
import { db, save, today, logActivity } from "../core/store.js";
import { $, $$, esc, icon, shuffle, ABCD } from "../core/dom.js";
import { api } from "../core/api.js";
import { toast, errorBox, loadingCard, segmented, empty } from "../core/ui.js";
import { speak, speakLines, stopSpeaking } from "../core/speech.js";
import { gainXP } from "../core/progress.js";
import { todaysWords } from "../core/srs.js";
import { uid, questionHtml, picked, markQuestion, recordToeic, addReportLink, verifiedBadge, scoreLine, PART_LABEL } from "./questions.js";

const part2Lines = (it) => [
  { speaker: "W", text: it.question },
  ...it.choices.map((c, j) => ({ speaker: "M", text: `${"ABC"[j]}. ${c}` })),
];

/** 재생 버튼. maxPlays를 주면 재생 횟수를 제한한다 (모의고사) */
export function playButton(lines, { label = "듣기", maxPlays = 0, onLine } = {}) {
  const btn = document.createElement("button");
  btn.type = "button";
  btn.className = "play";
  let plays = 0, playing = false;
  const idle = () => {
    btn.innerHTML = `${icon("play")}<span>${label}</span>${maxPlays ? `<small>${maxPlays - plays}회 남음</small>` : ""}`;
    btn.classList.remove("on");
    if (maxPlays && plays >= maxPlays) btn.disabled = true;
  };
  idle();
  btn.onclick = async () => {
    if (playing) { stopSpeaking(); return; }
    if (maxPlays && plays >= maxPlays) return;
    plays++;
    $$(".play.on").forEach((b) => b.dispatchEvent(new Event("stopped")));
    playing = true;
    btn.classList.add("on");
    btn.innerHTML = `${icon("stop")}<span>멈춤</span><span class="eq"><i></i><i></i><i></i></span>`;
    await speakLines(lines, { onLine });
    btn.dispatchEvent(new Event("stopped"));
  };
  btn.addEventListener("stopped", () => { playing = false; idle(); });
  return btn;
}

/** LC 블록. kind: part2 | talk → { el, grade(record), answered(), count, subtitles(on) } */
export function buildLcBlock(kind, data, { startNo = 1, maxPlays = 0, subtitles = false } = {}) {
  const el = document.createElement("div");
  el.className = "block lc";
  const id = uid("lc");
  let qs;
  if (kind === "part2") {
    qs = [{ question: data.question, choices: data.choices, answer_index: data.answer_index, category: data.category, explanation_ko: data.explanation_ko }];
    el.innerHTML = `
      <div class="lc-top"><span class="play-slot"></span><span class="hint">질문을 듣고 가장 알맞은 응답을 고르세요</span></div>
      <div class="script ${subtitles ? "" : "hidden"}"><div class="line"><b>Q</b> ${esc(data.question)}</div>${data.choices.map((c, j) => `<div class="line"><b>${ABCD[j]}</b> ${esc(c)}</div>`).join("")}</div>
      ${questionHtml(startNo, qs[0], `${id}-0`, { title: "가장 알맞은 응답은?", textless: true })}`;
    el.querySelector(".play-slot").appendChild(playButton(part2Lines(data), { maxPlays }));
  } else {
    qs = data.questions;
    el.innerHTML = `
      <div class="lc-top"><span class="play-slot"></span><span class="tag">${esc(data.setting_ko)}</span></div>
      <div class="script ${subtitles ? "" : "hidden"}">${data.lines.map((l, k) => `<div class="line" data-k="${k}"><b>${esc(l.speaker)}</b> ${esc(l.text)}</div>`).join("")}</div>
      ${qs.map((q, i) => questionHtml(startNo + i, q, `${id}-${i}`)).join("")}`;
    const highlight = (k) => $$(".line", el).forEach((x) => x.classList.toggle("now", +x.dataset.k === k));
    el.querySelector(".play-slot").appendChild(playButton(data.lines, { label: kind === "talk" && data.lines.every((l) => l.speaker === data.lines[0].speaker) ? "담화 듣기" : "대화 듣기", maxPlays, onLine: highlight }));
  }

  const answered = () => qs.every((_, i) => picked(el, `${id}-${i}`) >= 0);
  const setSubs = (on) => $(".script", el).classList.toggle("hidden", !on);

  function grade(record = true) {
    const results = qs.map((q, i) => {
      const pick = picked(el, `${id}-${i}`);
      const box = $$(".q", el)[i];
      return { q, box, pick, ok: markQuestion(box, q, pick) };
    });
    // 대본·해석 공개
    const sc = $(".script", el);
    sc.classList.remove("hidden");
    if (kind === "part2") {
      sc.innerHTML = `<div class="line"><b>Q</b> ${esc(data.question)} <span class="ko">${esc(data.question_ko)}</span></div>` +
        data.choices.map((c, j) => `<div class="line ${j === data.answer_index ? "answer" : ""}"><b>${ABCD[j]}</b> ${esc(c)} <span class="ko">${esc(data.choices_ko?.[j] || "")}</span></div>`).join("");
    } else {
      sc.insertAdjacentHTML("beforeend", `<details class="ko-block"><summary>해석 보기</summary><div>${esc(data.script_ko).replace(/\n/g, "<br>")}</div></details>`);
    }
    if (record) {
      const script = kind === "part2" ? "" : data.lines.map((l) => `${l.speaker}: ${l.text}`).join("\n");
      results.forEach((r) => {
        const rec = recordToeic({ ...r.q, question: kind === "part2" ? `[듣기] ${data.question}` : r.q.question }, r.ok, script, "lc");
        addReportLink(r.box, r.q, r.ok, rec);
      });
    }
    return results;
  }
  return { el, grade, answered, count: qs.length, setSubs };
}

/** LC 연습 문제 만들기 (토익 > 연습) */
export async function generateLC(area, part, count, { again } = {}) {
  stopSpeaking();
  area.innerHTML = loadingCard("듣기 대본과 문제를 만들고 정답을 검증하는 중…", "보통 5~15초 걸려요");
  let blocks, verified;
  try {
    if (part === "lc2") {
      const res = await api("/api/lc/part2", { count, level: db.settings.level });
      verified = res.verified;
      blocks = res.items.map((it, i) => buildLcBlock("part2", it, { startNo: i + 1, subtitles: db.settings.subtitles }));
    } else {
      const res = await api("/api/lc/talk", { part: part.slice(2), sets: Math.min(count, 3), level: db.settings.level });
      verified = res.verified;
      let no = 1;
      blocks = res.sets.map((t) => { const b = buildLcBlock("talk", t, { startNo: no, subtitles: db.settings.subtitles }); no += b.count; return b; });
    }
  } catch (e) { area.innerHTML = errorBox(e); return; }

  area.innerHTML = `<div class="card qset">
    <div class="qset-head">${verifiedBadge(verified)}<span class="tag">${PART_LABEL[part]}</span><span class="grow"></span>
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
  segmented($("#rateSeg", root), [["0.8", "0.8×"], ["0.9", "0.9×"], ["1", "1.0×"], ["1.1", "1.1×"]], String(db.settings.rate), (v) => { db.settings.rate = +v; save(); });
  $(".submit", root).onclick = () => {
    if (!blocks.every((b) => b.answered())) return toast("모든 문제에 답해 주세요");
    stopSpeaking();
    const results = blocks.flatMap((b) => b.grade());
    const ok = results.filter((r) => r.ok).length;
    const foot = $(".qset-foot", root);
    foot.innerHTML = `${scoreLine(ok, results.length)}<span class="grow"></span>${again ? `<button class="primary" id="lcAgain">${icon("repeat")}새 문제</button>` : ""}`;
    $("#lcAgain", foot)?.addEventListener("click", again);
    if (ok === results.length && ok >= 3) logActivity("perfect");
  };
}

// ---------------------------------------------------------------------------
// ✍️ 받아쓰기
// ---------------------------------------------------------------------------
const normWords = (s) => s.toLowerCase().replace(/[’']/g, "'").replace(/[^a-z0-9' ]+/g, " ").split(/\s+/).filter(Boolean);

/** 정답과 입력을 LCS로 맞춰 맞은/빠진/잘못 쓴 단어를 표시한다 */
export function diffWords(target, typed) {
  const a = normWords(target), b = normWords(typed);
  const dp = Array.from({ length: a.length + 1 }, () => new Array(b.length + 1).fill(0));
  for (let i = a.length - 1; i >= 0; i--)
    for (let j = b.length - 1; j >= 0; j--)
      dp[i][j] = a[i] === b[j] ? dp[i + 1][j + 1] + 1 : Math.max(dp[i + 1][j], dp[i][j + 1]);
  const out = [];
  let i = 0, j = 0;
  while (i < a.length || j < b.length) {
    if (i < a.length && j < b.length && a[i] === b[j]) { out.push({ t: "ok", w: a[i] }); i++; j++; }
    else if (j < b.length && (i >= a.length || dp[i][j + 1] >= dp[i + 1][j])) { out.push({ t: "extra", w: b[j] }); j++; }
    else { out.push({ t: "miss", w: a[i] }); i++; }
  }
  return { parts: out, score: a.length ? Math.round((dp[0][0] / a.length) * 100) : 0 };
}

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
    const res = await api("/api/dictation", { count, level: db.settings.level, words: shuffle(todaysWords()).slice(0, 5) });
    dict = { items: res.sentences, i: 0, scores: [], count };
    renderDictation(box);
  } catch (e) {
    box.innerHTML = errorBox(e);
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
    if (e.key === "Enter") check.click();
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
