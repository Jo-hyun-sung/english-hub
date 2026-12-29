// 🔑 AI 연결: 서버 키 상태를 보여 주고, 없으면 사용자가 자기 무료 Gemini 키를 넣게 한다.
// 설정 화면과 첫 방문 안내에서 함께 쓴다.
import { $, esc, icon } from "../core/dom.js";
import { aiStatus, checkKey, setUserKey, clearUserKey, userKey, looksLikeKey } from "../core/api.js";
import { toast, busy } from "../core/ui.js";
import { emit } from "../core/store.js";

const GUIDE = `
  <ol class="key-steps">
    <li><a href="https://aistudio.google.com/apikey" target="_blank" rel="noopener">Google AI Studio 키 페이지${icon("send")}</a>를 열고 Google 계정으로 로그인해요.</li>
    <li><b>API 키 만들기</b>(Create API key)를 눌러요. 카드 등록은 필요 없어요.</li>
    <li>만들어진 키를 <b>복사</b> 버튼으로 통째로 복사해서 아래 칸에 붙여 넣어요.</li>
  </ol>
  <ul class="key-notes hint small">
    <li>키는 <b>이 브라우저에만</b> 저장되고, 학습 기록 백업 파일에도 들어가지 않아요. 서버는 요청을 보낼 때만 쓰고 저장하지 않아요.</li>
    <li>무료 등급은 하루 사용량에 한도가 있어요. 한도에 닿으면 다음 날 다시 쓸 수 있어요.</li>
    <li>무료 등급에서는 입력한 내용이 Google 서비스 개선에 쓰일 수 있으니 개인 정보는 넣지 마세요.</li>
    <li>공용 컴퓨터라면 다 쓰고 나서 [키 지우기]를 눌러 주세요.</li>
  </ul>`;

/** el 안에 AI 연결 카드를 그린다. onChange(status)는 연결 상태가 바뀔 때 */
export async function renderAiConnect(el, { onChange, compact = false } = {}) {
  el.innerHTML = `<div class="hint">확인 중…</div>`;
  const st = await aiStatus(true);
  const mine = userKey();
  const state = !st.server ? ["bad", "alert", "서버에 연결할 수 없어요", "start.bat으로 서버를 켰는지 확인해 주세요."]
    : st.mine ? ["good", "check", "내 키로 연결됨", `키 ${esc(mine.slice(0, 6))}…${esc(mine.slice(-4))} · 이 브라우저에만 저장됨`]
    : st.serverKey ? ["good", "check", "AI 연결됨", "이 컴퓨터의 서버 키를 쓰고 있어요. 다른 사람과 같이 쓴다면 각자 키를 넣는 걸 추천해요."]
    : ["warn", "alert", "AI가 연결되지 않았어요", "지금도 문법 레슨 · 토익 필수 단어 · 단어 복습은 쓸 수 있어요. 무료 키를 넣으면 문제 생성 · 회화 · 첨삭 같은 AI 기능이 열려요."];
  el.innerHTML = `
    <div class="ai-state ai-${state[0]}">${icon(state[1])}<div><b>${state[2]}</b><p class="hint small">${state[3]}</p></div></div>
    ${st.mine ? `<div class="row end"><button class="sm danger ghost" id="keyClear">${icon("trash")}키 지우기</button></div>` : ""}
    ${!st.mine && st.server ? `
      <details class="key-guide" ${!st.serverKey && !compact ? "open" : ""}><summary>${icon("sparkles")}무료 키 받는 법 (2분)</summary>${GUIDE}</details>
      <form class="key-form" id="keyForm">
        <input id="keyInput" type="password" autocomplete="off" spellcheck="false" placeholder="복사한 Gemini API 키를 붙여 넣으세요" aria-label="Gemini API 키">
        <button class="primary" id="keySave">${icon("check")}확인하고 저장</button>
      </form>` : ""}`;

  $("#keyClear", el)?.addEventListener("click", async () => {
    clearUserKey();
    toast("키를 지웠어요");
    emit("ai");
    onChange?.(await aiStatus(true));
    renderAiConnect(el, { onChange, compact });
  });
  $("#keyForm", el)?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const key = $("#keyInput", el).value.trim();
    if (!looksLikeKey(key)) { toast("키 모양이 이상해요. AI Studio에서 키 전체를 복사해 다시 붙여 넣어 주세요. (앞뒤 공백·줄바꿈 없이)", "bad"); return; }
    const btn = $("#keySave", el);
    busy(btn, true, "확인 중…");
    try {
      await checkKey(key);
      setUserKey(key);
      toast("연결됐어요! 이제 AI 기능을 쓸 수 있어요.", "good");
      emit("ai");
      onChange?.(await aiStatus(true));
      renderAiConnect(el, { onChange, compact });
    } catch (err) {
      toast(err.message, "bad");
      busy(btn, false);
    }
  });
}
