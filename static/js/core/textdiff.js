// 단어 단위 비교 (받아쓰기 · 따라 말하기 채점). DOM을 쓰지 않는 순수 함수라 Node에서도 테스트한다.

const NUM = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten",
  "eleven", "twelve", "thirteen", "fourteen", "fifteen", "sixteen", "seventeen", "eighteen", "nineteen", "twenty"];

/** 소문자 · 문장부호 제거 · 0~20 숫자는 영어 단어로 (음성 인식은 "3", 정답은 "three"인 경우가 많다) */
export const normWords = (s) =>
  String(s).toLowerCase().replace(/[’‘]/g, "'").replace(/[^a-z0-9' ]+/g, " ").split(/\s+/).filter(Boolean)
    .map((w) => (/^\d+$/.test(w) && +w <= 20 ? NUM[+w] : w.replace(/^'+|'+$/g, "")))
    .filter(Boolean);

/** 정답과 입력을 LCS로 맞춰 맞은(ok)/빠진(miss)/잘못 쓴(extra) 단어를 표시한다. score = 맞은 단어 / 정답 단어 */
export function diffWords(target, typed) {
  const a = normWords(target), b = normWords(typed);
  const dp = Array.from({ length: a.length + 1 }, () => new Array(b.length + 1).fill(0));
  for (let i = a.length - 1; i >= 0; i--)
    for (let j = b.length - 1; j >= 0; j--)
      dp[i][j] = a[i] === b[j] ? dp[i + 1][j + 1] + 1 : Math.max(dp[i + 1][j], dp[i][j + 1]);
  const out = [];
  let i = 0, j = 0;
  while (i < a.length || j < b.length) {
    if (i < a.length && j < b.length && a[i] === b[j]) { out.push({ t: "ok", w: a[i] }); i++; j++; }
    else if (j < b.length && (i >= a.length || dp[i][j + 1] >= dp[i + 1][j])) { out.push({ t: "extra", w: b[j] }); j++; }
    else { out.push({ t: "miss", w: a[i] }); i++; }
  }
  return { parts: out, score: a.length ? Math.round((dp[0][0] / a.length) * 100) : 0 };
}
