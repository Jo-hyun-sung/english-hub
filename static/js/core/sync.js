// 🔄 기기 사이의 기록 동기화: 받기 → 합치기 → 올리기. 켠 사람만 쓰고, 끄면 지금처럼 이 브라우저에만 저장된다.
import { db, on, emit, saveFailed, applyRecords } from "./store.js";
import { postQuiet } from "./api.js";
import { backupProblem } from "./backup.js";
import { mergeRecords, same } from "./merge.js";
import { cleanCode, newCode, openCode, seal, unseal, canSync } from "./syncbox.js";

const LINK = "englishHub.sync"; // { code, rev, last }. 학습 기록과 따로 두어 백업 파일에 코드가 들어가지 않는다
const EVERY = 60_000;           // 공부한 뒤 이만큼 모아서 올린다

export function link() {
  try { const l = JSON.parse(localStorage.getItem(LINK)); return l && cleanCode(l.code) ? l : null; } catch { return null; }
}
const setLink = (l) => localStorage.setItem(LINK, JSON.stringify(l));

// 두 기기가 마지막으로 같았던 기록. 커서 localStorage(5MB) 대신 IndexedDB에 둔다
function idb(mode, run) {
  return new Promise((resolve, reject) => {
    const open = indexedDB.open("englishHub.sync", 1);
    open.onupgradeneeded = () => open.result.createObjectStore("base");
    open.onerror = () => reject(open.error);
    open.onsuccess = () => {
      const tx = open.result.transaction("base", mode), req = run(tx.objectStore("base"));
      tx.oncomplete = () => { open.result.close(); resolve(req.result); };
      tx.onerror = tx.onabort = () => { open.result.close(); reject(tx.error); };
    };
  });
}
const loadBase = (code) => idb("readonly", (s) => s.get(code)).then((b) => b ?? null);
const saveBase = (code, data) => idb("readwrite", (s) => s.put(data, code));
const dropBase = () => idb("readwrite", (s) => s.clear());

const copy = () => JSON.parse(JSON.stringify(db)); // 저장되는 모양 그대로 (undefined는 빠진다)

async function round(code) {
  const { id, key } = await openCode(code);
  for (let tries = 0; tries < 4; tries++) {
    let base = await loadBase(code);
    const known = base ? link()?.rev || 0 : 0;
    const got = await postQuiet("/api/sync/pull", { id, rev: known });
    let theirs = got.data ? await unseal(key, got.data) : got.rev ? base : null;
    if (got.data) {
      const problem = backupProblem(theirs);
      if (problem) throw new Error(`서버의 기록이 손상돼서 합치지 않았어요 (${problem}). 이 기기의 기록은 그대로예요.`);
    }
    if (link()?.code !== code) return; // 그사이 껐다
    if (!got.rev && link().rev) { // 다른 기기에서 서버의 기록을 지웠다. 다시 올려서 되살리지 않는다
      await stopSync();
      throw new Error("다른 기기에서 서버의 기록을 지워서 동기화를 껐어요. 이 기기의 기록은 그대로예요.");
    }
    if (saveFailed()) throw new Error("이 기기에 저장 공간이 부족해서 동기화를 멈췄어요.");
    // 여기부터 올릴 내용을 정할 때까지는 기다리는 곳이 없어야 한다 (그사이 공부한 것을 빠뜨리지 않게)
    let next = copy();
    if (theirs) {
      const merged = mergeRecords(base, next, theirs);
      if (!same(merged, next)) { if (!applyRecords(merged)) return; next = copy(); }
    }
    let rev = got.rev;
    if (!theirs || !same(next, theirs)) {
      try { rev = (await postQuiet("/api/sync/push", { id, rev, data: await seal(key, next) })).rev; }
      catch (e) { if (e.status === 409) continue; throw e; }
    }
    if (link()?.code !== code) return;
    await saveBase(code, next);
    setLink({ code, rev, last: Date.now() });
    return;
  }
  throw new Error("다른 기기가 계속 저장하고 있어요. 잠시 뒤에 다시 시도해 주세요.");
}

let state = { busy: false, error: "" };
export const syncState = () => ({ ...state, link: link() });
const tell = (s) => { state = { ...state, ...s }; emit("syncstate"); };

/** 지금 동기화한다. 성공하면 true. 여러 탭이 함께 하지 않게 하나씩 한다 */
export async function syncNow() {
  const l = link();
  if (!l || !canSync()) return false;
  tell({ busy: true });
  try {
    const run = () => round(l.code);
    await (navigator.locks ? navigator.locks.request("englishHub.sync", run) : run());
    tell({ busy: false, error: "" });
    return true;
  } catch (e) {
    tell({ busy: false, error: e.name === "OperationError" ? "서버의 기록을 풀 수 없어요. 동기화 코드를 확인해 주세요." : e.message });
    return false;
  }
}

/** 이 기기에서 처음 켠다. 새 코드를 만들어 지금 기록을 올린다 */
export async function startSync() {
  await dropBase();
  setLink({ code: newCode(), rev: 0, last: 0 });
  if (await syncNow()) return true;
  localStorage.removeItem(LINK);
  return false;
}

/** 다른 기기의 코드로 연결한다. 그 코드로 올린 기록이 없으면 연결하지 않는다. 문제가 있으면 안내 문구 */
export async function joinSync(text) {
  const code = cleanCode(text);
  if (!code) return "코드 모양이 맞지 않아요. 28글자를 모두 넣었는지 확인해 주세요.";
  try {
    const { id } = await openCode(code);
    if (!(await postQuiet("/api/sync/pull", { id })).rev) return "이 코드로 저장한 기록이 없어요. 코드를 다시 확인해 주세요.";
  } catch (e) { return e.message; }
  await dropBase();
  setLink({ code, rev: 0, last: 0 });
  if (await syncNow()) return "";
  localStorage.removeItem(LINK);
  return state.error;
}

/** 이 기기에서 끈다. 기록은 남는다. erase면 서버에 있는 암호문도 지운다 */
export async function stopSync({ erase = false } = {}) {
  const l = link();
  if (erase && l) await postQuiet("/api/sync/delete", { id: (await openCode(l.code)).id });
  localStorage.removeItem(LINK);
  await dropBase().catch(() => {});
  tell({ error: "" });
}

/** 화면을 열 때, 돌아왔을 때, 공부한 뒤에 알아서 동기화한다 */
export function startAutoSync() {
  let timer = null;
  const later = (ms) => { if (link() && !timer) timer = setTimeout(() => { timer = null; syncNow(); }, ms); };
  const now = () => { clearTimeout(timer); timer = null; if (link()) syncNow(); };
  on("activity", () => later(EVERY));
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "hidden") { if (timer) now(); } else if (Date.now() - (link()?.last || 0) > EVERY) now();
  });
  addEventListener("online", now);
  now();
}
