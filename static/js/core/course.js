// 🗓️ 오늘의 코스에서 풀 토익 파트 고르기 (부작용 없음)
// 날마다 다른 파트가 앞에 나오고, 그 파트를 풀고도 목표가 남으면 문제 하나씩 풀 수 있는 기본 파트(Part 5 · Part 2)로 채운다.
const DAYS = { rc: ["5", "7", "6", "5", "7m"], lc: ["lc2", "lc3", "lc4", "lc1"] };
const BASE = { rc: "5", lc: "lc2" };
const DEFAULT = { rc: 5, lc: 3 };
const num = (v, d = 0) => (Number.isFinite(+v) && +v > 0 ? Math.floor(+v) : d);

/** 연습 화면에서 고를 문항 수. Part 3·4는 세트 수(한 세트가 3문제) */
function countFor(part, left) {
  const n = Math.max(1, left);
  if (part === "6" || part === "7m") return 1; // 지문 하나
  if (part === "7") return Math.max(2, Math.min(5, n));
  if (part === "lc3" || part === "lc4") return Math.min(3, Math.ceil(n / 3));
  return Math.min(part === "lc1" ? 5 : 10, n);
}

/** section: "rc" | "lc", stats: 오늘 기록(dayStats), date: YYYY-MM-DD */
export function courseTask(section, plan, stats, date) {
  const target = num(plan?.[section], DEFAULT[section]), solved = num(stats?.[`${section}_total`]);
  const cycle = DAYS[section], first = cycle[Math.floor(Date.parse(date) / 864e5) % cycle.length];
  const done = solved >= target;
  const part = !done && stats?.[`p_${first}`] ? BASE[section] : first;
  return { part, count: countFor(part, done ? target : target - solved), target, solved, done };
}
