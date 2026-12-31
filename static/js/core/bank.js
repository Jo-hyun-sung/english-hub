// 📝 내장 문제 은행에서 문제 고르기 (AI 없이 바로 푸는 문제). 돌려주는 모양은 같은 파트의 API 응답과 같다
import { PART5 } from "../data/part5.js";
import { PART6 } from "../data/part6.js";
import { PART7 } from "../data/part7.js";
import { PART7M, DOC_BREAK } from "../data/part7multi.js";
import { LC1, LC2, LC3, LC4 } from "../data/listening.js";
import { matchLesson } from "../data/grammar.js";
import { ALL_WORDS } from "../data/words.js";
import { shuffle } from "./dom.js";

/** 집중 유형과 같은 유형인지: 같은 문법 레슨으로 이어지면 같은 유형. 레슨이 없는 유형(어휘 등)만 이름으로 비교한다
 *  (이름만 보면 '관계대명사'가 '대명사'와도 겹친다) */
function sameType(category, focus) {
  if (!focus) return true;
  const lesson = matchLesson(focus);
  return lesson ? matchLesson(category)?.id === lesson.id : focus.includes(category) || category.includes(focus);
}

/** 세 수준을 번갈아 늘어놓는다. 안 푼 문제가 먼저, 그다음은 오래전에 푼 순서 */
function evenly(list, last) {
  const turn = {}, ago = (x) => (last.has(x.bank) ? last.get(x.bank) : -1);
  return shuffle(list).sort((a, b) => ago(a) - ago(b))
    .map((x) => [last.has(x.bank) ? 1 : 0, (turn[x.level] = (turn[x.level] || 0) + 1), x])
    .sort((a, b) => a[0] - b[0] || a[1] - b[1]).map(([, , x]) => x);
}

const LEVEL_NO = { basic: 0, intermediate: 1, advanced: 2 };

/** 집중 유형 → 고른 수준 → 안 푼 문제 → 오래전에 푼 문제 순서로 count개. seen은 푼 문제 번호(최근에 푼 것이 뒤)
 *  wide(오늘의 코스): 고른 수준을 다 풀었으면 같은 문제를 또 내지 않고, 가까운 수준의 안 푼 문제로 넘어간다 */
function choose(list, { count, level, focus = "", seen = [], wide = false }) {
  const last = new Map((Array.isArray(seen) ? seen : []).map((n, i) => [n, i]));
  const hasType = (x) => (x.questions || [x]).some((q) => sameType(q.category, focus));
  const far = (x) => Math.abs(LEVEL_NO[x.level] - LEVEL_NO[level]) || 0;
  const rank = (x) => [hasType(x) ? 0 : 1, wide ? (last.has(x.bank) ? 9 : far(x)) : x.level === level ? 0 : 1, last.has(x.bank) ? last.get(x.bank) : -1];
  if (level === "mixed") return shuffle(evenly(list, last).slice(0, count));
  const ranked = shuffle(list).map((x) => [rank(x), x]).sort(([a], [b]) => a[0] - b[0] || a[1] - b[1] || a[2] - b[2]);
  return shuffle(ranked.slice(0, count)).map(([, x]) => x);
}

/** 보기를 섞는다. 해석(choices_ko)이 있으면 같은 순서로 따라간다 */
function mix(q) {
  if (q.fixed) return { ...q }; // 문장 위치 문제: 보기가 자리 번호 순서다
  const order = shuffle(q.choices.map((_, j) => j));
  const out = { ...q, choices: order.map((j) => q.choices[j]), answer_index: order.indexOf(q.answer_index) };
  if (q.choices_ko) out.choices_ko = order.map((j) => q.choices_ko[j]);
  return out;
}

/** 세트의 문제마다 세트 번호와 수준을 붙인다 (채점할 때 푼 기록에 남긴다) */
const SPOT_MARK = / — \[\d\] —/g; // 지문의 자리 표시. 문장 위치 문제를 내지 않으면 지운다
const mixSet = (s, qs = s.questions) => ({ ...s, ...(s.passage && !qs.some((q) => q.fixed) && { passage: s.passage.replace(SPOT_MARK, "") }), questions: qs.map((q) => mix({ ...q, bank: s.bank, level: s.level })) });

export const pickPart5 = (opts) => choose(PART5, opts).map(mix);

/** 지문의 문제 중 count개: 집중 유형을 먼저 넣고, 순서는 원래대로 둔다 */
function someQuestions(qs, count, focus) {
  const picked = shuffle(qs).sort((a, b) => sameType(b.category, focus) - sameType(a.category, focus)).slice(0, count);
  return qs.filter((q) => picked.includes(q));
}

/** part: 5 · 6 · 7 · 7m(다중 지문) · lc1~lc4. level이 "mixed"면 세 수준을 고르게 섞는다. RC는 { passage, questions }, LC Part 1·2는 { items }, Part 3·4는 { sets } */
export function pickBank(part, opts) {
  const { count, focus } = opts;
  switch (part) {
    case "5": return { passage: "", questions: pickPart5(opts) };
    case "6": return mixSet(choose(PART6, { ...opts, count: 1 })[0]);
    case "7": {
      const s = choose(PART7, { ...opts, count: 1 })[0];
      return mixSet(s, someQuestions(s.questions, count, focus));
    }
    case "7m": return mixSet(choose(PART7M, { ...opts, count: 1 })[0]);
    case "lc1": return { items: choose(LC1, opts).map(mix) };
    case "lc2": return { items: choose(LC2, opts).map(mix) };
    case "lc3": return { sets: choose(LC3, opts).map((s) => mixSet(s)) };
    case "lc4": return { sets: choose(LC4, opts).map((s) => mixSet(s)) };
  }
  throw new Error(`문제 은행에 없는 파트: ${part}`);
}

// ---------------------------------------------------------------------------
// 실전 모의고사: 실제 토익과 같은 200문제 (LC 6·25·39·30, RC 30·16·54)
// ---------------------------------------------------------------------------
const SINGLES = [2, 2, 2, 2, 3, 3, 3, 4, 4, 4]; // 단일 지문 10개, 29문제
const MULTI = [2, 2, 3, 3, 3];                  // 이중 지문 2개, 삼중 지문 3개, 25문제
const rep = (part, n) => Array(n).fill(part);
/** 화면에 나오는 순서대로 적은 파트. fullMock의 결과와 하나씩 짝이 맞는다 */
export const FULL_PARTS = ["lc1", "lc2", "lc3", "lc4", "5", ...rep("6", 4), ...rep("7", SINGLES.length), ...rep("7m", MULTI.length)];

export function fullMock(seen = []) {
  const take = (list, count) => choose(list, { count, level: "mixed", seen });
  const docs = (s) => s.passage.split(DOC_BREAK).length;
  const multi = (n) => take(PART7M.filter((s) => docs(s) === n), MULTI.filter((x) => x === n).length);
  const results = [
    ...[["lc1", 6], ["lc2", 25], ["lc3", 13], ["lc4", 10], ["5", 30]].map(([part, count]) => pickBank(part, { count, level: "mixed", seen })),
    ...take(PART6, 4).map((s) => mixSet(s)),
    ...take(PART7, SINGLES.length).map((s, i) => mixSet(s, someQuestions(s.questions, SINGLES[i], ""))),
    ...[...multi(2), ...multi(3)].map((s) => mixSet(s)),
  ];
  return results.map((result, i) => ({ part: FULL_PARTS[i], result }));
}

/** 받아쓰기 문장: 필수 단어의 예문. 오늘의 단어가 들어간 문장 → 고른 수준 순서로 */
export function pickDictation({ count, level, words = [] }) {
  const target = { basic: 1, intermediate: 2, advanced: 3 }[level] || 2;
  const today = new Set(words.map((w) => String(w).toLowerCase()));
  const rank = (w) => (today.has(w.word.toLowerCase()) ? 0 : 1 + Math.abs(w.level - target));
  const out = new Map();
  for (const w of shuffle(ALL_WORDS).sort((a, b) => rank(a) - rank(b))) {
    if (out.size >= count) break;
    if (!out.has(w.example_en)) out.set(w.example_en, { en: w.example_en, ko: w.example_ko });
  }
  return shuffle([...out.values()]);
}

const inSets = (list) => list.reduce((n, s) => n + s.questions.length, 0);
/** 문제 은행의 문제 수 (화면 안내용) */
export const BANK_SIZE = { rc: PART5.length + inSets(PART6) + inSets(PART7) + inSets(PART7M), lc: LC1.length + LC2.length + inSets(LC3) + inSets(LC4) };

/** 방금 푼 문제 번호를 기록 맨 뒤로 옮긴다 */
export const markSeen = (seen, ids) => [...(Array.isArray(seen) ? seen : []).filter((n) => !ids.includes(n)), ...ids];
