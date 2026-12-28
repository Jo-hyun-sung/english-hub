// 🎤 따라 말하기(쉐도잉): 문장을 말하면 음성 인식 결과를 단어 단위로 비교해 보여 준다
import { esc, icon } from "./dom.js";
import { db, save, emit } from "./store.js";
import { listen, canListen, micAllowed, speak } from "./speech.js";
import { diffWords } from "./textdiff.js";

export const canShadow = () => canListen() && micAllowed();

let active = null; // 한 번에 하나만 듣는다

// 발음 기록: 따라 말하기에서 단어마다 맞힌 횟수(ok)와 인식되지 않은 횟수(miss)를 모은다
const SKIP = new Set("a an the to of in on at for and or but is are was were be been it its i you he she we they me my your our their this that with as by from do did does have has had will would can could not no yes so if".split(" "));

export function recordPron(parts) {
  const pron = (db.pron ||= {});
  for (const p of parts) {
    if (p.t === "extra" || p.w.length < 3 || SKIP.has(p.w) || /\d/.test(p.w)) continue;
    const e = (pron[p.w] ||= { ok: 0, miss: 0, last: 0 });
    e[p.t === "ok" ? "ok" : "miss"]++;
    e.last = Date.now();
  }
  // 오래되고 잘하는 단어부터 정리해서 300개까지만 둔다
  const keys = Object.keys(pron);
  if (keys.length > 300) keys.sort((a, b) => (pron[a].miss - pron[a].ok) - (pron[b].miss - pron[b].ok) || pron[a].last - pron[b].last)
    .slice(0, keys.length - 300).forEach((k) => delete pron[k]);
  save();
  emit("pron");
}

/** 잘 안 되는 단어: 인식 실패가 맞힌 것 이상인 단어, 많이 틀린 순 */
export function weakPron(limit = 20) {
  return Object.entries(db.pron || {})
    .filter(([, e]) => e.miss > 0 && e.miss >= e.ok)
    .sort((a, b) => (b[1].miss - b[1].ok) - (a[1].miss - a[1].ok) || b[1].last - a[1].last)
    .slice(0, limit).map(([word, e]) => ({ word, ...e }));
}

/**
 * slot 요소 안에 [듣기][따라 말하기] 버튼과 결과 영역을 만든다.
 * onScore(score)는 채점될 때마다 불린다. 마이크를 못 쓰면 듣기 버튼만 남고, say:false면 아무것도 그리지 않는다.
 */
export function mountShadow(slot, text, { onScore, say = true } = {}) {
  if (!say && !canShadow()) return;
  slot.classList.add("shadow");
  slot.innerHTML = `
    <div class="shadow-btns">
      ${say ? `<button type="button" class="sm ghost" data-sh="say">${icon("volume")}듣기</button>` : ""}
      ${canShadow() ? `<button type="button" class="sm" data-sh="rec">${icon("mic")}따라 말하기</button>` : ""}
    </div>
    <div class="shadow-res" aria-live="polite"></div>`;
  const res = slot.querySelector(".shadow-res");
  const rec = slot.querySelector('[data-sh="rec"]');
  const sayBtn = slot.querySelector('[data-sh="say"]');
  if (sayBtn) sayBtn.onclick = () => speak(text);
  if (!rec) return;
  rec.onclick = () => {
    if (active) { active.stop(); return; }
    rec.classList.add("listening");
    rec.innerHTML = `${icon("mic")}듣고 있어요…`;
    res.innerHTML = `<span class="hint small">문장을 끝까지 말해 보세요</span>`;
    let heard = "";
    active = listen({
      onInterim: (t) => { heard = t; res.innerHTML = `<span class="hint small">${esc(t)}</span>`; },
      onFinal: (t) => { heard = t; },
      onEnd: () => {
        active = null;
        rec.classList.remove("listening");
        rec.innerHTML = `${icon("mic")}다시 말하기`;
        if (!heard.trim()) { res.innerHTML = ""; return; }
        const { parts, score } = diffWords(text, heard);
        recordPron(parts);
        const grade = score >= 90 ? ["good", "완벽해요"] : score >= 70 ? ["mid", "거의 다 왔어요"] : ["low", "한 번 더"];
        res.innerHTML = `<div class="shadow-score ${grade[0]}"><b>${score}점</b> ${grade[1]}</div>
          <div class="diff small">${parts.filter((p) => p.t !== "extra").map((p) => `<span class="w-${p.t}">${esc(p.w)}</span>`).join(" ")}</div>
          ${score < 100 ? `<div class="hint small">들린 문장: ${esc(heard)}</div>` : ""}`;
        onScore?.(score);
      },
    });
    if (!active) { rec.classList.remove("listening"); rec.innerHTML = `${icon("mic")}따라 말하기`; }
  };
}
