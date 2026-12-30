// 🔐 동기화 코드와 암호화. 코드에서 서버 자리 번호(id)와 암호 열쇠를 따로 만들고, 서버에는 id와 암호문만 보낸다.
const ABC = "0123456789ABCDEFGHJKMNPQRSTVWXYZ"; // 헷갈리는 I L O U를 뺀 32글자
const LEN = 28;                                  // 140비트
const enc = new TextEncoder();

/** 새 동기화 코드 (예: 7K2M-… 네 글자씩 일곱 묶음) */
export function newCode() {
  const raw = crypto.getRandomValues(new Uint8Array(LEN));
  return [...raw].map((b) => ABC[b & 31]).join("").match(/.{4}/g).join("-");
}

/** 손으로 적은 코드를 정리한다. 코드 모양이 아니면 "" */
export function cleanCode(text) {
  const s = String(text).toUpperCase().replace(/[\s-]/g, "").replace(/O/g, "0").replace(/[IL]/g, "1");
  return s.length === LEN && [...s].every((c) => ABC.includes(c)) ? s.match(/.{4}/g).join("-") : "";
}

/** 코드 → { id, key }. 코드 자체가 충분히 길고 무작위라서 느린 해시는 필요 없다 */
export async function openCode(code) {
  const root = await crypto.subtle.importKey("raw", enc.encode(code.replaceAll("-", "")), "HKDF", false, ["deriveBits", "deriveKey"]);
  const use = (info) => ({ name: "HKDF", hash: "SHA-256", salt: enc.encode("english-hub-sync-v1"), info: enc.encode(info) });
  const id = new Uint8Array(await crypto.subtle.deriveBits(use("id"), root, 256));
  const key = await crypto.subtle.deriveKey(use("key"), root, { name: "AES-GCM", length: 256 }, false, ["encrypt", "decrypt"]);
  return { id: [...id].map((b) => b.toString(16).padStart(2, "0")).join(""), key };
}

const through = async (bytes, stream) => new Uint8Array(await new Response(new Blob([bytes]).stream().pipeThrough(stream)).arrayBuffer());

function toBase64(bytes) {
  let s = "";
  for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(s);
}

/** 기록 → 압축 → 암호화 → base64 */
export async function seal(key, data) {
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const packed = await through(enc.encode(JSON.stringify(data)), new CompressionStream("gzip"));
  const body = new Uint8Array(await crypto.subtle.encrypt({ name: "AES-GCM", iv }, key, packed));
  const all = new Uint8Array(12 + body.length);
  all.set(iv); all.set(body, 12);
  return toBase64(all);
}

/** seal의 반대. 코드가 다르거나 내용이 바뀌었으면 오류 */
export async function unseal(key, text) {
  const all = Uint8Array.from(atob(text), (c) => c.charCodeAt(0));
  const packed = await crypto.subtle.decrypt({ name: "AES-GCM", iv: all.subarray(0, 12) }, key, all.subarray(12));
  return JSON.parse(new TextDecoder().decode(await through(packed, new DecompressionStream("gzip"))));
}

export const canSync = () => !!globalThis.crypto?.subtle && "CompressionStream" in globalThis && !!globalThis.indexedDB;
