// 오답 노트 규칙: 파트 알아내기 · 거르기 · 졸업(서로 다른 날 두 번 연속 정답)
export const WRONG_GOAL = 2;
const PARTS = new Set(["lc1", "lc2", "lc3", "lc4", "5", "6", "7", "7m"]);

/** 파트 id. part가 없거나(예전 기록) 모르는 값이면(손댄 백업 파일) 문제 모양으로 짐작한다 */
export function partOf(w) {
  if (PARTS.has(String(w.part))) return String(w.part);
  const q = w.question || "", p = w.passage || "";
  if (w.section === "lc") {
    if (q.startsWith("[사진]")) return "lc1";
    if (!p) return "lc2";
    return new Set([...p.matchAll(/^([MW]2?):/gm)].map((m) => m[1])).size > 1 ? "lc3" : "lc4";
  }
  if (!p) return "5";
  return /-{3,}/.test(p) ? "6" : "7";
}

/** 같은 문제인지 가리는 값. 문제 은행은 번호로, 나머지는 파트 · 문제 · 지문으로 */
const wrongKey = (w) => JSON.stringify(w.bank != null ? [w.bank, w.question] : [partOf(w), w.question, w.passage || ""]);
const WRONG_MAX = 400;

/** 틀린 문제를 맨 앞에 넣는다. 전에 틀린 같은 문제는 새 기록으로 바꾼다 */
export function addWrong(list, item) {
  const key = wrongKey(item);
  return [item, ...list.filter((w) => wrongKey(w) !== key)].slice(0, WRONG_MAX);
}

/** 예전에 겹쳐 쌓인 문제를 하나씩만 남긴다 (가장 최근 기록) */
export function uniqueWrong(list) {
  const seen = new Set();
  return list.filter((w) => { const k = wrongKey(w); return !seen.has(k) && seen.add(k); });
}

const nextMidnight = (now) => new Date(now).setHours(24, 0, 0, 0);

/** 지금 풀 차례인지 (한 번 맞힌 문제는 다음 날부터 다시 나온다) */
export const isReady = (w, now = Date.now()) => (w.next || 0) <= now;

/** 다시 푼 결과를 기록한다. 졸업해서 노트에서 빼도 되면 true */
export function gradeWrong(w, ok, now = Date.now()) {
  w.hits = ok ? (w.hits || 0) + 1 : 0;
  w.next = ok ? nextMidnight(now) : 0;
  return w.hits >= WRONG_GOAL;
}

export const filterWrong = (list, { part = "", cat = "" } = {}) =>
  list.filter((w) => (!part || partOf(w) === part) && (!cat || w.category === cat));

/** [[값, 개수], ...] 많은 순 */
export function countBy(list, key) {
  const n = new Map();
  for (const w of list) n.set(key(w), (n.get(key(w)) || 0) + 1);
  return [...n].sort((a, b) => b[1] - a[1]);
}
