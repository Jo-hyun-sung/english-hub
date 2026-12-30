// 서버 API 호출
//
// 🔑 내 Gemini 키: 사용자가 설정에 넣은 키는 학습 기록(englishHub.v1)과 따로, 이 브라우저에만 저장한다.
//    (백업 파일에 섞여 나가지 않게) 요청마다 X-Gemini-Key 헤더로 보내고, 서버는 저장하지 않는다.
const KEY_STORE = "englishHub.geminiKey";
export const userKey = () => { try { return localStorage.getItem(KEY_STORE) || ""; } catch { return ""; } };
export const looksLikeKey = (k) => /^[A-Za-z0-9._\-]{20,200}$/.test(k);
export function setUserKey(k) { localStorage.setItem(KEY_STORE, k.trim()); status = null; }
export function clearUserKey() { localStorage.removeItem(KEY_STORE); status = null; }
const headers = () => ({ "Content-Type": "application/json", ...(userKey() ? { "X-Gemini-Key": userKey() } : {}) });

/** 사이트 주소(https)로 열었는지. 아니면 내 컴퓨터에서 start.bat으로 켠 서버다 */
export const hosted = () => location.protocol === "https:";
export const serverHelp = () => (hosted()
  ? "잠시 뒤에 다시 열어 주세요. 한동안 아무도 쓰지 않았으면 서버가 켜지는 데 1분쯤 걸려요."
  : "start.bat으로 서버를 켰는지 확인해 주세요.");

/** fetch 자체가 실패하면(오프라인 · 서버 꺼짐) 이해하기 쉬운 메시지로 바꾼다 */
async function post(path, body) {
  let res;
  try {
    res = await fetch(path, { method: "POST", headers: headers(), body: JSON.stringify(body) });
  } catch {
    throw new Error(navigator.onLine === false
      ? "인터넷 연결이 끊겼어요. 연결되면 다시 시도해 주세요."
      : `서버에 연결할 수 없어요. ${serverHelp()}`);
  }
  if (!res.ok) throw new Error(await errorText(res));
  return res;
}

export async function api(path, body) {
  return (await post(path, body)).json();
}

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
  try { return await (await fetch("/api/health")).json(); } catch { return { ok: false, ai_ready: false }; }
}

/**
 * AI를 쓸 수 있는지: { server: 서버 연결, serverKey: 서버에 키가 있음, mine: 내 키가 있음, ready }
 * 한 번 확인한 결과는 키를 바꾸기 전까지 다시 쓴다.
 */
let status = null;
export async function aiStatus(refresh = false) {
  if (!status || refresh) {
    const h = await health();
    const mine = !!userKey();
    status = { server: !!h.ok, serverKey: !!h.ai_ready, mine, ready: !!h.ok && (h.ai_ready || mine) };
  }
  return status;
}

/** 키가 진짜로 동작하는지 서버를 통해 확인한다 (키를 저장하기 전에) */
export async function checkKey(key) {
  let res;
  try {
    res = await fetch("/api/key-check", { method: "POST", headers: { "Content-Type": "application/json", "X-Gemini-Key": key.trim() }, body: "{}" });
  } catch { throw new Error("서버에 연결할 수 없어요."); }
  if (!res.ok) throw new Error(await errorText(res));
  return res.json();
}
