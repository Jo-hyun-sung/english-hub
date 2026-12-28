// 서버 API 호출

/** fetch 자체가 실패하면(오프라인 · 서버 꺼짐) 이해하기 쉬운 메시지로 바꾼다 */
async function post(path, body) {
  let res;
  try {
    res = await fetch(path, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
  } catch {
    throw new Error(navigator.onLine === false
      ? "인터넷 연결이 끊겼어요. 연결되면 다시 시도해 주세요."
      : "서버에 연결할 수 없어요. start.bat 창이 켜져 있는지 확인해 주세요.");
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
