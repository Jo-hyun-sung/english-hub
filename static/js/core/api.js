// 서버 API 호출
export async function api(path, body) {
  const res = await fetch(path, {
    method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body),
  });
  if (!res.ok) throw new Error(await errorText(res));
  return res.json();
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
  const res = await fetch(path, {
    method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body),
  });
  if (!res.ok) throw new Error(await errorText(res));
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
