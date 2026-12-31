// 🧭 AI 없이 만드는 주간 플랜: 모든 파트를 한 번씩 돌고, 많이 틀린 유형을 하루 더 넣는다 (부작용 없음)
import { PART5 } from "../data/part5.js";

const TYPES = new Set(PART5.map((q) => q.category)); // Part 5에서 집중해서 풀 수 있는 유형

/** stats: planStats()의 결과. 돌려주는 모양은 /api/weekly-plan 응답과 같다 */
export function basicPlan(stats) {
  const weak = stats.weak.filter((w) => TYPES.has(w.name) && w.accuracy < 80).slice(0, 2);
  const words = { kind: "words", label_ko: "오늘의 단어 외우기" }, review = { kind: "review", label_ko: "복습할 단어 끝내기" };
  const grammar = { kind: "grammar", label_ko: "문법 레슨 1개" }, dictation = { kind: "dictation", label_ko: "받아쓰기 5문장", count: 5 };
  const part5 = (i) => (weak[i] ? { kind: "rc", part: "5", count: 5, focus: weak[i].name, label_ko: `Part 5 · ${weak[i].name} 5문제` }
    : { kind: "rc", part: "5", count: 5, label_ko: "Part 5 단문 빈칸 5문제" });
  const lc = (part, count, label) => ({ kind: "lc", part, count, label_ko: `듣기 Part ${part} · ${label}` });
  const rc = (part, count, label) => ({ kind: "rc", part, count, label_ko: label });
  const days = [
    [words, part5(0), lc("2", 5, "5문제")],
    [words, review, lc("3", 1, "대화 1세트"), grammar],
    [words, rc("7", 5, "Part 7 지문 1개"), dictation],
    [words, review, part5(1), lc("4", 1, "담화 1세트")],
    [words, rc("6", 4, "Part 6 지문 1개"), grammar],
    [words, review, rc("7m", 5, "Part 7 다중 지문 1세트"), lc("1", 3, "사진 3문제")],
    [review, part5(0), dictation, lc("2", 5, "5문제")],
  ];
  const focus = weak.map((w) => ({ title_ko: w.name, why_ko: `지금까지 정답률이 ${w.accuracy}%예요. 이번 주에 이 유형을 집중해서 풀어요.` }));
  const { rc_accuracy: r, lc_accuracy: l } = stats;
  if (r != null && l != null && Math.abs(r - l) >= 10) focus.push({ title_ko: l < r ? "듣기" : "읽기", why_ko: `지난 7일 정답률이 ${l < r ? `듣기 ${l}%, 읽기 ${r}%` : `읽기 ${r}%, 듣기 ${l}%`}예요.` });
  if (!focus.length) focus.push({ title_ko: "모든 파트 골고루", why_ko: "아직 두드러진 약점이 없어요. 일곱 날 동안 모든 파트를 한 번씩 풀어요." });
  return {
    headline_ko: weak.length ? `'${weak[0].name}' 유형을 잡으면서 모든 파트를 한 번씩 도는 일주일` : "모든 파트를 한 번씩 돌아보는 일주일",
    focus, days: days.map((tasks, i) => ({ day_ko: `${i + 1}일차`, tasks })),
  };
}
