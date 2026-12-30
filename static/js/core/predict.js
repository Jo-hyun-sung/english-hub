// 📈 예상 점수: 평소에 푼 문제 기록으로 토익 점수를 계속 추정한다 (공식 환산표가 아닌 대략적인 값)
//
// - 최근 문제일수록 크게 반영 (20문제마다 반영 비율이 절반)
// - AI 연습 문제는 실제 시험보다 쉬운 편이라 난이도별로 정답률을 조금 깎는다
// - 마지막 모의고사/레벨 테스트 결과를 '기본값'처럼 섞고, 기록이 적을 땐 그쪽에 더 기댄다
// - 기록이 적을수록 범위(±)가 넓어진다

export const MIN_ANSWERS = 5;           // 섹션별로 이만큼은 풀어야 추정한다 (시험 기록이 있으면 바로)
const WINDOW = 60;                      // 섹션별 최근 문제 수
const HALF_LIFE = 20;                   // 이 문제 수만큼 지나면 반영 비율 절반
const LEVEL_PENALTY = { basic: 0.15, intermediate: 0.05, advanced: 0, mixed: 0.07 };
const TEST_WEIGHT = 8, TEST_STALE_DAYS = 30, PRIOR = 0.45, PRIOR_WEIGHT = 3;

/** 정답률 → 섹션 점수(5~495, 5점 단위) */
export const sectionScore = (acc) => Math.max(5, Math.min(495, Math.round((5 + Math.max(0, Math.min(1, acc)) * 490) / 5) * 5));
/** 쉬운 난이도로 푼 정답률은 실제 시험보다 높게 나오므로 난이도만큼 깎는다 */
export const adjustAcc = (acc, level) => acc - (LEVEL_PENALTY[level] ?? LEVEL_PENALTY.intermediate);
/** 시험 정답률 → 섹션 점수(5~495) */
export const estSection = (acc, level) => sectionScore(adjustAcc(acc, level));
const accOf = (score) => (score - 5) / 490;

/**
 * recent: [{ s: "lc"|"rc", ok: 0|1, lv, t }] (오래된 것 → 최근)
 * test: 마지막 시험 { lc, rc, date } 또는 null
 */
export function predictSection(recent, section, test, now = Date.now()) {
  const items = recent.filter((r) => r.s === section).slice(-WINDOW);
  const n = items.length;
  let sw = 0, sw2 = 0, sum = 0;
  items.forEach((r, i) => {
    const w = 0.5 ** ((n - 1 - i) / HALF_LIFE);
    sw += w; sw2 += w * w;
    sum += w * adjustAcc(r.ok ? 1 : 0, r.lv);
  });
  const hasTest = test && Number.isFinite(test[section]);
  if (n < MIN_ANSWERS && !hasTest) return { score: null, n, need: MIN_ANSWERS - n };
  const stale = hasTest && now - test.date > TEST_STALE_DAYS * 864e5;
  const pw = hasTest ? (stale ? TEST_WEIGHT / 2 : TEST_WEIGHT) : PRIOR_WEIGHT;
  const pacc = hasTest ? accOf(test[section]) : PRIOR;
  const acc = Math.max(0, Math.min(1, (sum + pw * pacc) / (sw + pw)));
  const nEff = (sw2 ? (sw * sw) / sw2 : 0) + pw;
  const se = Math.sqrt(Math.max(acc * (1 - acc), 0.04) / nEff);
  return { score: sectionScore(acc), lo: sectionScore(acc - se), hi: sectionScore(acc + se), n };
}

export function predictScore(recent, test, now = Date.now()) {
  const lc = predictSection(recent, "lc", test, now);
  const rc = predictSection(recent, "rc", test, now);
  const ready = lc.score != null && rc.score != null;
  return { lc, rc, ready, total: ready ? lc.score + rc.score : null, lo: ready ? lc.lo + rc.lo : null, hi: ready ? lc.hi + rc.hi : null };
}

/** 하루 기록(day → 점수)에서 7일 전쯤과 비교한 변화 */
export function weeklyChange(hist, todayKey, total) {
  const days = Object.keys(hist).filter((d) => d < todayKey).sort();
  if (!days.length || total == null) return null;
  const weekAgo = new Date(new Date(todayKey).getTime() - 7 * 864e5).toISOString().slice(0, 10);
  const base = days.filter((d) => d <= weekAgo).pop() || days[0];
  return total - hist[base];
}
