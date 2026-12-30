// 🔑 AI 연결: Gemini · Claude · ChatGPT · OpenRouter 가운데 원하는 AI의 키를 넣고, 여러 개면 골라 쓴다.
// 설정 화면과 첫 방문 안내에서 함께 쓴다.
import { $, esc, icon } from "../core/dom.js";
import { serverHelp, aiStatus, checkKey } from "../core/api.js";
import { AI_IDS, activeAi, keyOf, looksLikeKey, modelOf, providerOf, removeKey, saveKey, setModel, useAi } from "../core/aikeys.js";
import { toast, busy, segmented } from "../core/ui.js";
import { emit } from "../core/store.js";

const link = (url, text) => `<a href="${url}" target="_blank" rel="noopener">${text}${icon("send")}</a>`;
const paidNotes = (plan) => [
  `<b>쓴 만큼 요금</b>이 나와요. ${plan} 구독과는 별개라서, 구독 중이어도 API 크레딧을 따로 충전해야 해요.`,
  "키 만드는 곳에서 월 사용 한도를 정해 두면 안심하고 쓸 수 있어요.",
];
const AI = {
  gemini: {
    name: "Gemini", guide: "무료 키 받는 법 (2분)", hint: "복사한 Gemini API 키를 붙여 넣으세요",
    steps: [`${link("https://aistudio.google.com/apikey", "Google AI Studio 키 페이지")}를 열고 Google 계정으로 로그인해요.`,
      "<b>API 키 만들기</b>(Create API key)를 눌러요. 카드 등록은 필요 없어요."],
    notes: ["무료 등급은 하루 사용량에 한도가 있어요. 한도에 닿으면 다음 날 다시 쓸 수 있어요.",
      "무료 등급에서는 입력한 내용이 Google 서비스 개선에 쓰일 수 있으니 개인 정보는 넣지 마세요."],
  },
  claude: {
    name: "Claude", guide: "Claude 키 받는 법 (유료)", hint: "sk-ant-로 시작하는 키를 붙여 넣으세요",
    steps: [`${link("https://platform.claude.com/settings/keys", "Claude Console 키 페이지")}를 열고 로그인해요.`,
      "결제(Billing)에서 크레딧을 충전하고 <b>Create Key</b>를 눌러요."],
    notes: [...paidNotes("Claude Pro · Max"), "Opus 5.6은 입력한 내용을 Anthropic이 30일 동안 보관해요."],
  },
  openai: {
    name: "ChatGPT", guide: "ChatGPT(OpenAI) 키 받는 법 (유료)", hint: "sk-로 시작하는 키를 붙여 넣으세요",
    steps: [`${link("https://platform.openai.com/api-keys", "OpenAI 키 페이지")}를 열고 로그인해요.`,
      "결제(Billing)에서 크레딧을 충전하고 <b>Create new secret key</b>를 눌러요."],
    notes: paidNotes("ChatGPT Plus · Pro"),
  },
  openrouter: {
    name: "OpenRouter", guide: "OpenRouter 키 받는 법 (무료 모델 있음)", hint: "sk-or-로 시작하는 키를 붙여 넣으세요",
    steps: [`${link("https://openrouter.ai/settings/keys", "OpenRouter 키 페이지")}를 열고 로그인해요.`,
      "<b>Create Key</b>를 눌러요. 무료 모델만 쓸 거면 충전하지 않아도 돼요."],
    notes: ["키 하나로 <b>무료 모델</b>과 DeepSeek · Mistral · Grok을 골라 쓸 수 있어요. 처음에는 무료 모델로 연결돼요.",
      "무료 모델은 하루 50번까지예요. 문제 만들기는 정답 확인까지 한 번에 두 번 넘게 쓸 수 있어요. 유료 모델은 충전한 크레딧에서 쓴 만큼 빠져요.",
      "모델에 따라 입력한 내용이 저장되거나 AI 학습에 쓰일 수 있으니 개인 정보는 넣지 마세요."],
  },
};

const guideHtml = (ai) => `
  <ol class="key-steps">${ai.steps.map((s) => `<li>${s}</li>`).join("")}
    <li>만들어진 키를 <b>복사</b> 버튼으로 통째로 복사해서 아래 칸에 붙여 넣어요.</li></ol>
  <ul class="key-notes hint small">
    <li>키는 <b>이 브라우저에만</b> 저장되고, 학습 기록 백업 파일에도 들어가지 않아요. 서버는 요청을 보낼 때만 쓰고 저장하지 않아요.</li>
    ${ai.notes.map((n) => `<li>${n}</li>`).join("")}
    <li>공용 컴퓨터라면 다 쓰고 나서 [키 지우기]를 눌러 주세요.</li></ul>`;

const mask = (key) => `${esc(key.slice(0, 6))}…${esc(key.slice(-4))}`;

/** 저장한 키가 있는 회사: 고르기 · 모델 · 지우기 */
function savedHtml(id, models) {
  const on = activeAi() === id;
  return `<div class="key-saved">
    <div class="row wrap"><span class="grow">${on ? `<b class="key-on">${icon("check")}지금 쓰는 AI</b>` : "키가 저장되어 있어요"} <span class="hint small">키 ${mask(keyOf(id))}</span></span>
      ${on ? "" : `<button class="sm primary" id="aiUse">${AI[id].name} 쓰기</button>`}
      <button class="sm danger ghost" id="keyClear">${icon("trash")}키 지우기</button></div>
    ${models.length ? `<label class="field"><span class="field-label">모델 <small>똑똑할수록 요금이 비싸요</small></span>
      <select id="aiModel">${models.map((m) => `<option value="${esc(m.id)}" ${m.id === modelOf(id) ? "selected" : ""}>${esc(m.label)}</option>`).join("")}</select></label>` : ""}
  </div>`;
}

/** el 안에 AI 연결 카드를 그린다. onChange(status)는 연결 상태가 바뀔 때. view는 펼쳐 볼 회사 */
export async function renderAiConnect(el, { onChange, compact = false, view } = {}) {
  if (!el.childElementCount) el.innerHTML = `<div class="hint">확인 중…</div>`;
  const st = await aiStatus(true);
  const id = view || st.mine || "gemini", ai = AI[id];
  const models = st.providers.find((p) => p.id === id)?.models || [];
  const state = !st.server ? ["bad", "alert", "서버에 연결할 수 없어요", serverHelp()]
    : st.mine ? ["good", "check", `${AI[st.mine].name}로 연결됨`, `내 키 ${mask(keyOf(st.mine))} · 이 브라우저에만 저장됨`]
    : st.local ? ["good", "check", "내 AI 연결됨", "이 컴퓨터에서 돌아가는 AI예요. 요금과 하루 한도가 없고, 쓴 글이 밖으로 나가지 않아요. 문장 교정과 회화에 알맞아요. 새 문제나 단어 뜻은 틀릴 때가 많으니 그때는 Gemini 키를 넣어 쓰세요. 사진은 볼 수 없어요."]
    : st.serverKey ? ["good", "check", "AI 연결됨", "이 컴퓨터의 서버 키(Gemini)를 쓰고 있어요. 다른 사람과 같이 쓴다면 각자 키를 넣는 걸 추천해요."]
    : ["warn", "alert", "AI가 연결되지 않았어요", "지금도 토익 문제 은행(전 파트) · 모의고사 · 문법 레슨 · 필수 단어 · 단어 복습은 쓸 수 있어요. 키를 넣으면 문제 생성 · 회화 · 첨삭 같은 AI 기능이 열려요."];
  const open = !st.mine && !st.serverKey && !compact;
  el.innerHTML = `
    <div class="ai-state ai-${state[0]}">${icon(state[1])}<div><b>${state[2]}</b><p class="hint small">${state[3]}</p></div></div>
    ${st.server ? `<div id="aiPick" role="group" aria-label="AI 회사"></div>
      ${keyOf(id) ? savedHtml(id, models) : `
      <details class="key-guide" ${open || view ? "open" : ""}><summary>${icon("sparkles")}${ai.guide}</summary>${guideHtml(ai)}</details>
      <form class="key-form" id="keyForm">
        <input id="keyInput" type="password" autocomplete="off" spellcheck="false" placeholder="${ai.hint}" aria-label="${ai.name} API 키">
        <button class="primary" id="keySave">${icon("check")}확인하고 저장</button>
      </form>`}` : ""}`;

  const redraw = (v) => renderAiConnect(el, { onChange, compact, view: v });
  const changed = async (msg, v) => {
    if (msg) toast(msg, "good");
    onChange?.(await aiStatus(true));
    emit("ai");
    await redraw(v);
  };
  if (!st.server) return;
  segmented($("#aiPick", el), AI_IDS.map((x) => [x, `${keyOf(x) ? icon("check") : ""}${AI[x].name}${x === "gemini" ? " <small>무료</small>" : x === "openrouter" ? " <small>일부 무료</small>" : ""}`]), id, redraw);
  $("#aiUse", el)?.addEventListener("click", () => { useAi(id); changed(`이제 ${ai.name}를 써요`, id); });
  $("#aiModel", el)?.addEventListener("change", (e) => { setModel(id, e.target.value); toast("모델을 바꿨어요", "good"); });
  $("#keyClear", el)?.addEventListener("click", () => { removeKey(id); changed("키를 지웠어요", id); });
  $("#keyForm", el)?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const key = $("#keyInput", el).value.trim(), found = providerOf(key);
    // Gemini가 아닌 칸에 다른 모양의 키를 넣으면 엉뚱한 회사로 보내게 되므로 막는다
    if (!looksLikeKey(key) || (id !== "gemini" && found === "gemini")) {
      toast(`${ai.name} 키 모양이 아니에요. 키 전체를 복사해 다시 붙여 넣어 주세요. (앞뒤 공백·줄바꿈 없이)`, "bad");
      return;
    }
    const btn = $("#keySave", el);
    busy(btn, true, "확인 중…");
    try {
      await checkKey(key);
      const saved = saveKey(key);
      await changed(`${AI[saved].name}에 연결됐어요! 이제 AI 기능을 쓸 수 있어요.`);
    } catch (err) {
      toast(err.message, "bad");
      busy(btn, false);
    }
  });
}
