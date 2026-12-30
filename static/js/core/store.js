// 학습 데이터 저장소. 모든 기록은 브라우저 localStorage 한 곳(KEY)에 JSON으로 저장된다.
// 키 이름은 v1과 같게 두어, 예전 버전에서 쌓은 기록을 그대로 이어서 쓴다.

export const KEY = "englishHub.v1";
export const DAY = 86_400_000;
export const today = () => new Date().toLocaleDateString("sv-SE"); // YYYY-MM-DD
export const dayKey = (offset) => new Date(Date.now() - offset * DAY).toLocaleDateString("sv-SE");

function load() {
  try { return JSON.parse(localStorage.getItem(KEY) || "{}") || {}; } catch { return {}; }
}

export const db = load();
let lastRaw = null; // 이 탭이 마지막으로 읽거나 쓴 내용
try { lastRaw = localStorage.getItem(KEY); } catch {}

const DEFAULTS = {
  words: [], days: {}, wrong: [], reported: [], chats: [], expressions: [], tests: [], goal: null,
  toeic: { correct: 0, total: 0, cats: {} },
  xp: 0, badges: {}, quests: {},
  game: { speedBest: 0, bestCombo: 0, bossWins: 0, bossFights: 0 },
  daily: { count: 10, level: "intermediate", topic: "toeic", sets: {} },
};
const SETTINGS = { rate: 0.9, autoRead: true, autoSend: false, level: "intermediate", subtitles: false, lastBackup: 0, theme: "system" };
const PLAN = { rc: 5, lc: 3, speaking: 5 };
const fill = (target, defaults) => { for (const [k, v] of Object.entries(defaults)) if (target[k] === undefined) target[k] = structuredClone(v); };
function fillDefaults() {
  fill(db, DEFAULTS);
  db.toeic.cats ??= {};
  fill((db.settings ||= {}), SETTINGS);
  fill((db.settings.plan ||= {}), PLAN);
}
fillDefaults();

let failed = false; // 마지막 저장이 실패했는지 (저장 공간 부족 등)
let locked = false; // 백업을 불러온 뒤 새로고침할 때까지 덮어쓰지 않게 막는다
export const saveFailed = () => failed;

let depth = 0, pending = false; // batch 안인지, 그동안 저장할 것이 생겼는지

/** fn 안의 save()를 모아 끝날 때 한 번만 쓴다. 도중에 오류가 나도 그때까지의 기록은 쓴다 (fn은 동기 함수여야 한다) */
export function batch(fn) {
  depth++;
  try { return fn(); } finally {
    if (!--depth && pending) { pending = false; save(); }
  }
}

/** 저장하고 성공 여부를 돌려준다. 실패·회복은 'savestate' 이벤트로 알린다 */
export function save() {
  if (locked) return true;
  if (depth) { pending = true; return !failed; }
  const before = failed;
  try {
    const raw = JSON.stringify(db);
    localStorage.setItem(KEY, raw);
    lastRaw = raw;
    failed = false;
  } catch (e) {
    console.warn("저장 실패", e);
    failed = true;
  }
  if (failed !== before) emit("savestate", failed);
  return !failed;
}

/** 백업 불러오기: 기록 전체를 바꾸고, 새로고침 전까지 이 탭의 저장을 막는다 */
export function replaceAll(data) {
  localStorage.setItem(KEY, JSON.stringify(data));
  locked = true;
}

// ---------------------------------------------------------------------------
// 여러 탭: 다른 탭이 저장하면 그 내용을 받아 온다 (안 그러면 이 탭의 옛 기록으로 덮어쓴다)
// ---------------------------------------------------------------------------
const isObj = (v) => v !== null && typeof v === "object" && !Array.isArray(v);
const itemKey = (v) => (isObj(v) ? v.id ?? v.word ?? null : null);

/** next의 내용을 old 객체에 그대로 옮긴다. 화면들이 들고 있는 객체 참조가 끊기지 않게 새로 만들지 않는다 */
export function adopt(old, next) {
  if (isObj(old) && isObj(next)) {
    for (const k of Object.keys(old)) if (!(k in next)) delete old[k];
    for (const k of Object.keys(next)) {
      if (k === "__proto__") continue; // 손댄 백업 파일: 여기에 쓰면 모든 객체가 물려받는 자리가 바뀐다
      old[k] = adopt(old[k], next[k]);
    }
    return old;
  }
  if (Array.isArray(old) && Array.isArray(next)) {
    const byKey = new Map(old.filter((v) => itemKey(v) != null).map((v) => [itemKey(v), v]));
    const items = next.map((v) => {
      const k = itemKey(v), prev = byKey.get(k);
      byKey.delete(k); // 같은 키가 또 나오면 새 항목으로 둔다 (한 객체로 합쳐지지 않게)
      return adopt(prev, v);
    });
    old.length = 0;
    for (const v of items) old.push(v);
    return old;
  }
  return next;
}

/** 다른 탭이 저장한 내용이 있으면 받아 온다. 바뀌었으면 true */
export function pull() {
  if (failed || locked) return false; // 저장하지 못한 이 탭의 기록을 잃지 않게
  let raw, next;
  try { raw = localStorage.getItem(KEY); if (!raw || raw === lastRaw) return false; next = JSON.parse(raw); } catch { return false; }
  if (!isObj(next)) return false;
  lastRaw = raw;
  adopt(db, next);
  fillDefaults();
  return true;
}

/** 다른 기기와 합친 기록을 받아 저장한다. 지금 받을 수 없으면 false */
export function applyRecords(next) {
  if (failed || locked) return false;
  adopt(db, next);
  fillDefaults();
  if (!save()) return false;
  emit("sync");
  return true;
}

if (typeof window !== "undefined") {
  let stale = false;
  const refresh = () => {
    if (pull()) stale = true;
    if (stale && document.visibilityState === "visible") { stale = false; emit("sync"); }
  };
  window.addEventListener("storage", (e) => {
    if (e.key !== KEY && e.key !== null) return;
    if (e.newValue === null) { locked = true; location.reload(); return; } // 다른 탭에서 모든 기록을 지웠다
    refresh();
  });
  document.addEventListener("visibilitychange", refresh);
  window.addEventListener("focus", refresh);
}

// 간단한 이벤트 버스 — 모듈끼리 서로를 직접 부르지 않고 알린다
const handlers = {};
export const on = (evt, fn) => (handlers[evt] ||= []).push(fn);
export const emit = (evt, data) => (handlers[evt] || []).forEach((fn) => fn(data));

export const dayStats = (key = today()) => db.days[key] || {};

/** 오늘 기록에 활동을 하나 더한다 (XP·배지는 progress.js가 'activity' 이벤트로 처리) */
export function logActivity(kind, n = 1) {
  const d = (db.days[today()] ||= {});
  d[kind] = (d[kind] || 0) + n;
  save();
  emit("activity", kind);
}

/** 공부 시간(sec)만 있는 날은 공부한 날로 치지 않는다 */
export const studied = (key) => Object.keys(db.days[key] || {}).some((k) => k !== "sec");

export function streak() {
  let n = 0;
  const d = new Date();
  if (!studied(today())) d.setDate(d.getDate() - 1); // 오늘 아직이면 어제부터 센다
  while (studied(d.toLocaleDateString("sv-SE"))) { n++; d.setDate(d.getDate() - 1); }
  return n;
}

export const LEVELS = { basic: "기초", intermediate: "중급", advanced: "고급" };
