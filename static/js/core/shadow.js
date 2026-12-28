// 🎤 따라 말하기(쉐도잉): 문장을 말하면 음성 인식 결과를 단어 단위로 비교해 보여 준다
import { esc, icon } from "./dom.js";
import { listen, canListen, micAllowed, speak } from "./speech.js";
import { diffWords } from "./textdiff.js";

export const canShadow = () => canListen() && micAllowed();

let active = null; // 한 번에 하나만 듣는다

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
