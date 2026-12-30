// 서버 API 호출
// 🔑 내 AI 키는 aikeys.js가 이 브라우저에만 보관하고, 요청마다 X-AI-Key 헤더로 보낸다. 서버는 저장하지 않는다.
import { activeAi, aiHeaders, headersForKey } from "./aikeys.js";
import { emit } from "./store.js";

// 화면과 AI 서버의 주소가 다르면(GitHub Pages) 배포할 때 <meta>에 적어 둔다. 비어 있으면 이 화면을 보낸 서버를 쓴다
const meta = (name) => globalThis.document?.querySelector(`meta[name="${name}"]`)?.content || "";
const API = meta("api-base");
const MODELS = JSON.parse(meta("ai-models") || "[]");

const headers = (ai = aiHeaders()) => ({ "Content-Type": "application/json", ...ai });

/** 사이트 주소(https)로 열었는지. 아니면 내 컴퓨터에서 start.bat으로 켠 서버다 */
export const hosted = () => location.protocol === "https:";
export const serverHelp = () => (hosted()
  ? "잠시 뒤에 다시 열어 주세요. 한동안 아무도 쓰지 않았으면 서버가 켜지는 데 1분쯤 걸려요."
  : "start.bat으로 서버를 켰는지 확인해 주세요.");

/** fetch 자체가 실패하면(오프라인 · 서버 꺼짐) 이해하기 쉬운 메시지로 바꾼다 */
async function post(path, body, ai, quiet = false) {
  await (quiet ? awake() || knockOnce() : wake());
  let res;
  try {
    res = await fetch(API + path, { method: "POST", headers: headers(ai), body: JSON.stringify(body) });
  } catch {
    throw new Error(navigator.onLine === false
      ? "인터넷 연결이 끊겼어요. 연결되면 다시 시도해 주세요."
      : `서버에 연결할 수 없어요. ${serverHelp()}`);
  }
  awakeAt = Date.now();
  if (!res.ok) throw Object.assign(new Error(await errorText(res)), { status: res.status });
  return res;
}

// 따로 있는 AI 서버는 15분 동안 아무도 안 쓰면 잠들고, 다시 켜지는 데 1분쯤 걸린다. 요청을 보내기 전에 깨워 둔다
const AWAKE_FOR = 10 * 60_000, WAKE_LIMIT = 150_000;
const sleep = (ms) => new Promise((ok) => setTimeout(ok, ms));
let awakeAt = 0, waking = null, waiting = 0;

async function knock() {
  const until = Date.now() + WAKE_LIMIT;
  while (!(await health()).ok) {
    if (navigator.onLine === false) throw new Error("인터넷 연결이 끊겼어요. 연결되면 다시 시도해 주세요.");
    if (Date.now() > until) throw new Error("AI 서버가 켜지지 않았어요. 잠시 뒤에 다시 시도해 주세요.");
    await sleep(2000);
  }
  awakeAt = Date.now();
}
const awake = () => !API || Date.now() - awakeAt < AWAKE_FOR;
const knockOnce = () => (waking ||= knock().finally(() => { waking = null; }));

/** 서버가 켜질 때까지 기다린다. 금방 켜지지 않으면 안내를 띄운다 */
async function wake() {
  if (awake()) return;
  waiting++;
  const timer = setTimeout(() => emit("waking", true), 1500);
  try { await knockOnce(); } finally {
    clearTimeout(timer);
    if (!--waiting) emit("waking", false);
  }
}
/** 내 키가 있는 사람은 곧 AI를 쓸 테니 화면을 열 때 조용히 미리 깨운다 */
export function warmUp() { if (!awake() && activeAi()) knockOnce().catch(() => {}); }

export async function api(path, body) {
  return (await post(path, body)).json();
}

/** 뒤에서 조용히 보내는 요청 (동기화). 서버를 켜는 중이라는 안내를 띄우지 않고, AI 키도 보내지 않는다 */
export const postQuiet = async (path, body) => (await post(path, body, {}, true)).json();

async function errorText(res) {
  try {
    const j = await res.json();
    if (typeof j.detail === "string") return j.detail;
    if (Array.isArray(j.detail)) return "입력값을 확인해 주세요.";
  } catch {}
  return `서버 오류 (${res.status})`;
}

/** 텍스트 스트림을 받으면서 onText(지금까지의 전체 텍스트)를 부른다 */
export async function stream(path, body, onText) {
  const res = await post(path, body);
  const reader = res.body.getReader();
  const dec = new TextDecoder();
  let text = "";
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    text += dec.decode(value, { stream: true });
    onText(text.split("⚠️")[0]);
  }
  if (text.includes("⚠️")) throw new Error(text.split("⚠️").pop().trim());
  return text.trim();
}

export async function health() {
  try { return await (await fetch(`${API}/api/health`, { signal: AbortSignal.timeout(90_000) })).json(); } catch { return { ok: false, ai_ready: false }; }
}

/**
 * AI를 쓸 수 있는지: { server: 서버 연결, serverKey: 서버에 키가 있음, local: 그 서버가 이 컴퓨터의 AI를 씀, mine: 내 키로 쓰는 회사(없으면 ""), ready, providers: 고를 수 있는 모델 }
 * 한 번 확인한 결과를 다시 쓴다. 키를 바꾼 뒤에는 refresh로 부른다.
 * AI 서버가 따로 있으면 자고 있을 수 있으므로 묻지 않고 바로 답한다. 그 서버에는 공용 키가 없어 내 키만 보면 된다.
 */
let status = null;
export async function aiStatus(refresh = false) {
  if (API) { const mine = activeAi(); return { server: true, serverKey: false, mine, ready: !!mine, providers: MODELS }; }
  if (!status || refresh) {
    const h = await health();
    const mine = activeAi();
    status = { server: !!h.ok, serverKey: !!h.ai_ready, local: !!h.local_ai, mine, ready: !!h.ok && (!!h.ai_ready || !!mine), providers: h.providers || [] };
  }
  return status;
}

/** 키가 진짜로 동작하는지 서버를 통해 확인한다 (키를 저장하기 전에) */
export async function checkKey(key) {
  return (await post("/api/key-check", {}, headersForKey(key))).json();
}
