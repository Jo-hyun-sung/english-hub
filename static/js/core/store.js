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

const DEFAULTS = {
  words: [], days: {}, wrong: [], reported: [], chats: [], expressions: [], tests: [], goal: null,
  toeic: { correct: 0, total: 0, cats: {} },
  xp: 0, badges: {}, quests: {},
  game: { speedBest: 0, bestCombo: 0, bossWins: 0, bossFights: 0 },
  daily: { count: 10, level: "intermediate", topic: "toeic", sets: {} },
};
for (const [k, v] of Object.entries(DEFAULTS)) if (db[k] === undefined) db[k] = structuredClone(v);
db.toeic.cats ??= {};
db.settings = {
  rate: 0.9, autoRead: true, autoSend: false, level: "intermediate", subtitles: false,
  lastBackup: 0, theme: "system", ...db.settings,
};
db.settings.plan = { rc: 5, lc: 3, speaking: 5, ...db.settings.plan };

export function save() {
  try { localStorage.setItem(KEY, JSON.stringify(db)); }
  catch (e) { console.warn("저장 실패", e); }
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
