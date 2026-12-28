// 화면의 영어 단어를 더블클릭하면 AI 사전으로 뜻을 찾아 단어장에 저장할 수 있다
import { $, esc, icon } from "../core/dom.js";
import { api } from "../core/api.js";
import { spinner, errorBox } from "../core/ui.js";
import { addWord, hasWord } from "../core/srs.js";
import { speak } from "../core/speech.js";

const pop = () => $("#wordPopup");

document.addEventListener("dblclick", async (e) => {
  if (e.target.closest("input, textarea, button, .popover, .sidebar, .dlg")) return;
  const sel = window.getSelection().toString().trim();
  if (!/^[A-Za-z][A-Za-z'\- ]{0,40}$/.test(sel)) return;
  const p = pop();
  p.style.left = `${Math.max(8, Math.min(e.pageX - 20, window.scrollX + window.innerWidth - 330))}px`;
  p.style.top = `${e.pageY + 16}px`;
  p.classList.remove("hidden");
  p.innerHTML = spinner(`'${sel}' 찾는 중…`);
  const context = e.target.closest(".msg, .chunks, .passage, .q, .card")?.innerText.slice(0, 400) || "";
  try {
    const info = await api("/api/word", { word: sel, context });
    const have = hasWord(info.word);
    p.innerHTML = `
      <div class="pop-word">${esc(info.word)}<button class="icon-btn sm" id="popSay">${icon("volume")}</button><span class="tag">${esc(info.part_of_speech)}</span></div>
      <div class="pop-mean">${esc(info.meaning_ko)}</div>
      <div class="pop-ex">${esc(info.example_en)}<span>${esc(info.example_ko)}</span></div>
      <div class="row end"><button class="sm ghost" id="popClose">닫기</button><button class="sm primary" id="popSave" ${have ? "disabled" : ""}>${have ? "이미 저장됨" : `${icon("plus")}단어장에 저장`}</button></div>`;
    $("#popSay").onclick = () => speak(info.word);
    $("#popSave").onclick = () => { addWord(info); p.classList.add("hidden"); };
    $("#popClose").onclick = () => p.classList.add("hidden");
  } catch (err) { p.innerHTML = errorBox(err); }
});

document.addEventListener("click", (e) => { if (!e.target.closest(".popover")) pop().classList.add("hidden"); });
document.addEventListener("keydown", (e) => { if (e.key === "Escape") pop().classList.add("hidden"); });
