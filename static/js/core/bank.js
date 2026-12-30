// 📝 내장 Part 5 문제 은행에서 문제 고르기
import { PART5 } from "../data/part5.js";
import { matchLesson } from "../data/grammar.js";

function shuffle(list) {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/** 집중 유형과 같은 유형인지: 같은 문법 레슨으로 이어지면 같은 유형. 레슨이 없는 유형(어휘 등)만 이름으로 비교한다
 *  (이름만 보면 '관계대명사'가 '대명사'와도 겹친다) */
function sameType(category, focus) {
  if (!focus) return true;
  const lesson = matchLesson(focus);
  return lesson ? matchLesson(category)?.id === lesson.id : focus.includes(category) || category.includes(focus);
}

/**
 * count문제를 고른다: 집중 유형 → 고른 수준 → 안 푼 문제 → 오래전에 푼 문제 순서.
 * seen은 푼 문제 번호(최근에 푼 것이 뒤). 보기는 섞어서 돌려준다.
 */
export function pickPart5({ count, level, focus = "", seen = [] }) {
  const last = new Map((Array.isArray(seen) ? seen : []).map((n, i) => [n, i]));
  const rank = (q) => [sameType(q.category, focus) ? 0 : 1, q.level === level ? 0 : 1, last.has(q.bank) ? last.get(q.bank) : -1];
  const ranked = shuffle(PART5).map((q) => [rank(q), q]).sort(([a], [b]) => a[0] - b[0] || a[1] - b[1] || a[2] - b[2]);
  return shuffle(ranked.slice(0, count)).map(([, q]) => {
    const choices = shuffle(q.choices);
    return { ...q, choices, answer_index: choices.indexOf(q.choices[q.answer_index]) };
  });
}

/** 방금 푼 문제 번호를 기록 맨 뒤로 옮긴다 */
export const markSeen = (seen, ids) => [...(Array.isArray(seen) ? seen : []).filter((n) => !ids.includes(n)), ...ids];
