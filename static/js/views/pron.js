// 🎯 발음 집중 연습: 따라 말하기에서 인식이 잘 안 된 단어를 모아 다시 연습하고, 자주 틀리는 소리를 알려 준다
import { db, on } from "../core/store.js";
import { $, esc, icon } from "../core/dom.js";
import { empty } from "../core/ui.js";
import { mountShadow, weakPron, canShadow } from "../core/shadow.js";
import { todaysWords } from "../core/srs.js";

// 한국어 화자가 자주 어려워하는 소리
const SOUNDS = [
  { id: "rl", test: (w) => /r/.test(w) && /l/.test(w) || /^r|[^aeiou]r/.test(w), title: "R / L",
    tip: "R은 혀를 뒤로 말아 어디에도 닿지 않게, L은 혀끝을 윗니 뒤 잇몸에 붙여요. 'right'와 'light'를 번갈아 말해 보세요." },
  { id: "th", test: (w) => /th/.test(w), title: "TH",
    tip: "혀끝을 윗니와 아랫니 사이로 살짝 내밀고 바람을 내보내요. 'ㄷ'이나 'ㅆ'로 바꾸지 않아요." },
  { id: "v", test: (w) => /v/.test(w), title: "V (B와 구별)",
    tip: "윗니로 아랫입술을 가볍게 물고 목을 울려요. 입술을 붙였다 떼는 B와 달라요." },
  { id: "f", test: (w) => /f|ph/.test(w), title: "F (P와 구별)",
    tip: "윗니로 아랫입술을 가볍게 물고 바람만 내보내요. 'ㅍ'처럼 터뜨리지 않아요." },
  { id: "z", test: (w) => /z|[aeiou]s[aeiou]/.test(w), title: "Z",
    tip: "'ㅈ'이 아니라 벌이 '즈~' 하고 떠는 소리예요. 혀끝을 윗잇몸 가까이 두고 목을 울려요." },
  { id: "end", test: (w) => /(ed|ts|ks|ps|st|ct|pt)$/.test(w), title: "끝 자음",
    tip: "끝소리에 '으'를 붙이지 말고 짧고 또렷하게 끊어요. (worked → '웍트', 웍크드 ✗)" },
  { id: "stress", test: (w) => w.replace(/[^aeiouy]+/g, " ").trim().split(" ").length >= 3, title: "강세",
    tip: "긴 단어는 강세가 들어가는 음절 하나만 크고 길게 말해요. 듣기 버튼으로 강세 위치를 따라 해 보세요." },
];

let box;
on("pron", () => box?.isConnected && box.closest(".view.active") && renderList());

export function renderPron(el) {
  box = el;
  if (!canShadow()) {
    box.innerHTML = `<div class="card">${empty("mic", "이 환경에서는 음성 인식을 쓸 수 없어요",
      "발음 연습은 Chrome·Edge에서 <b>localhost</b>(이 컴퓨터) 또는 https 주소로 열었을 때 쓸 수 있어요. 휴대폰에서 IP 주소로 접속하면 브라우저가 마이크를 막아요.")}</div>`;
    return;
  }
  box.innerHTML = `<div id="pronTips"></div><div id="pronList"></div>`;
  renderList();
}

function renderList() {
  const weak = weakPron(20);
  const tips = SOUNDS.map((s) => ({ ...s, words: weak.filter((w) => s.test(w.word)).map((w) => w.word) }))
    .filter((s) => s.words.length).sort((a, b) => b.words.length - a.words.length).slice(0, 3);

  $("#pronTips", box).innerHTML = tips.length ? `<div class="card">
    <div class="card-head"><h3>${icon("target")}자주 막히는 소리</h3><span class="hint">따라 말하기 기록 분석</span></div>
    <div class="sound-tips">${tips.map((s) => `<div class="sound-tip"><b>${esc(s.title)}</b><p>${esc(s.tip)}</p>
      <div class="chips">${s.words.slice(0, 5).map((w) => `<span class="chip">${esc(w)}</span>`).join("")}</div></div>`).join("")}</div></div>` : "";

  const list = $("#pronList", box);
  if (!weak.length) {
    const words = todaysWords(6);
    list.innerHTML = `<div class="card">
      ${empty("mic", Object.keys(db.pron || {}).length ? "막히는 단어가 없어요! 👏" : "아직 발음 기록이 없어요",
        "단어 카드 · 대화 리포트 · 표현 노트에서 🎤 따라 말하기를 하면, 잘 인식되지 않은 단어가 여기에 모여요.")}
      ${words.length ? `<h3 class="rv-h">오늘의 단어로 연습해 보기</h3><div class="rv-list">${words.map((w, i) => `<div class="rv-item">
        <b class="rv-expr">${esc(w)}</b><div data-pw="${i}"></div></div>`).join("")}</div>` : ""}</div>`;
    words.forEach((w, i) => mountShadow($(`[data-pw="${i}"]`, list), w));
    return;
  }
  list.innerHTML = `<div class="card">
    <div class="card-head"><h3>${icon("mic")}다시 연습할 단어</h3><span class="hint">${weak.length}개 · 맞히면 목록에서 빠져요</span></div>
    <div class="rv-list">${weak.map((w, i) => {
      const saved = db.words.find((x) => x.word.toLowerCase() === w.word);
      return `<div class="rv-item">
        <div class="row between"><b class="rv-expr">${esc(w.word)}</b><span class="hint small">${esc(w.ok + w.miss)}번 중 ${esc(w.miss)}번 인식 안 됨</span></div>
        ${saved ? `<div class="hint small">${esc(saved.meaning_ko)}</div>` : ""}
        <div data-pw="${i}"></div>
        ${saved?.example_en ? `<details class="ko-block"><summary>예문으로 연습</summary><div class="pron-ex">${esc(saved.example_en)}</div><div data-pe="${i}"></div></details>` : ""}
      </div>`;
    }).join("")}</div></div>`;
  weak.forEach((w, i) => {
    mountShadow($(`[data-pw="${i}"]`, list), w.word);
    const saved = db.words.find((x) => x.word.toLowerCase() === w.word);
    const ex = $(`[data-pe="${i}"]`, list);
    if (ex && saved) mountShadow(ex, saved.example_en);
  });
}
