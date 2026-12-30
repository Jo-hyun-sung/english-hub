// 🔑 AI 키 보관함: Gemini · Claude · ChatGPT · OpenRouter 키를 회사별로 하나씩, 이 브라우저에만 저장한다.
//    학습 기록(englishHub.v1)과 따로 두어 백업 파일에 섞여 나가지 않게 한다.
const STORE = { gemini: "englishHub.geminiKey", claude: "englishHub.claudeKey", openai: "englishHub.openaiKey", openrouter: "englishHub.openrouterKey" };
const CHOICE = "englishHub.ai"; // { use: 회사, model: { 회사: 모델 } }
export const AI_IDS = Object.keys(STORE);

const read = (k) => { try { return localStorage.getItem(k) || ""; } catch { return ""; } };
function choice() {
  let c = null;
  try { c = JSON.parse(read(CHOICE)); } catch {}
  const model = c?.model && typeof c.model === "object" ? c.model : {};
  return { use: typeof c?.use === "string" ? c.use : "", model };
}
const setChoice = (c) => localStorage.setItem(CHOICE, JSON.stringify(c));

export const looksLikeKey = (k) => /^[A-Za-z0-9._\-]{20,300}$/.test(k);
/** 키 모양으로 회사를 알아낸다. 서버(llm.provider_of)와 같은 규칙 */
export const providerOf = (key) => (key.startsWith("sk-ant-") ? "claude" : key.startsWith("sk-or-") ? "openrouter" : key.startsWith("sk-") ? "openai" : "gemini");

export const keyOf = (id) => read(STORE[id]);
/** 지금 쓰는 회사. 고른 회사의 키가 없으면 키가 있는 첫 회사, 하나도 없으면 "" */
export function activeAi() {
  const { use } = choice();
  return AI_IDS.includes(use) && keyOf(use) ? use : AI_IDS.find(keyOf) || "";
}
export const useAi = (id) => setChoice({ ...choice(), use: id });
export const modelOf = (id) => { const m = choice().model[id]; return typeof m === "string" ? m : ""; };
export function setModel(id, model) { const c = choice(); setChoice({ ...c, model: { ...c.model, [id]: model } }); }

/** 키를 맞는 회사 칸에 저장하고 바로 그 AI를 쓴다. 저장한 회사를 돌려준다 */
export function saveKey(key) {
  const id = providerOf(key.trim());
  localStorage.setItem(STORE[id], key.trim());
  useAi(id);
  return id;
}
export const removeKey = (id) => localStorage.removeItem(STORE[id]);

const headersFor = (key, model) => (key ? { "X-AI-Key": key, ...(model ? { "X-AI-Model": model } : {}) } : {});
/** 요청에 붙일 헤더: 지금 쓰는 회사의 키와 모델만 */
export const aiHeaders = () => { const id = activeAi(); return id ? headersFor(keyOf(id), modelOf(id)) : {}; };
export const headersForKey = (key) => headersFor(key, modelOf(providerOf(key)));
