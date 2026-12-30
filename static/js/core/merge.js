// 🔀 두 기기에서 갈라진 학습 기록을 합친다 (부작용 없음).
//
// base: 두 기기가 마지막으로 같았던 기록, mine: 이 기기, theirs: 서버에 있던 다른 기기의 기록.
// - 한쪽만 바꾼 칸은 바꾼 쪽을 쓴다. 지운 것도 바꾼 것으로 본다 (한쪽이 지웠어도 다른 쪽이 고쳤으면 남긴다).
// - 양쪽이 바꾼 숫자 기록(푼 문제 수, 경험치 등)은 늘어난 만큼을 모두 더한다.
// - 단어·오답·대화처럼 목록인 기록은 항목마다 비교한다. 같은 단어를 양쪽에서 복습했으면 나중에 복습한 쪽을 쓴다.
// - 처음 연결할 때는 base가 없다. 백업으로 옮긴 같은 기록일 수 있으므로 더하지 않고 큰 쪽을 쓰고, 설정은 서버 쪽을 따른다.
const DAY = 86_400_000;
const isObj = (v) => v !== null && typeof v === "object" && !Array.isArray(v);
const own = (o, k) => (isObj(o) && Object.hasOwn(o, k) ? o[k] : undefined);

export function same(a, b) {
  if (a === b) return true;
  if (Array.isArray(a) && Array.isArray(b)) return a.length === b.length && a.every((v, i) => same(v, b[i]));
  if (!isObj(a) || !isObj(b)) return false;
  const keys = Object.keys(a);
  return keys.length === Object.keys(b).length && keys.every((k) => Object.hasOwn(b, k) && same(a[k], b[k]));
}

const COUNTS = /^(xp|days\.[^.]+\..+|toeic\.(correct|total)|toeic\.(rc|lc)\.\w+|toeic\.cats\..+\.(correct|total)|pron\..+\.(ok|miss)|game\.(bossWins|bossFights))$/;
const BEST = /^(game\.(speedBest|bestCombo)|settings\.lastBackup|predHist\..+|grammar\..+\.(quiz|last)|pron\..+\.last)$/;
const KEEP_MINE = new Set(["settings.remind"]); // 알림 허락은 기기마다 다르다

const newer = (time) => (a, b) => (time(a) >= time(b) ? a : b);
/** 나누면 앞뒤가 안 맞는 칸: 통째로 한쪽을 고른다 */
const WHOLE = [
  [/^daily\.sets\../, (a, b) => (b?.done && !a?.done ? b : a)],
  [/^goal$/, newer((g) => g?.set || 0)],
  [/^plan$/, newer((p) => p?.created || 0)],
  [/^(starter|writeDraft)$/, (a) => a],
];

const at = (field) => (v) => +v?.[field] || 0;
const reviewed = (w) => (+w.due || 0) - (+w.interval || 0) * DAY; // 마지막으로 복습한 때
/** 목록 기록: key로 같은 항목을 찾고, order 순서로 늘어놓고, max개까지 남긴다 (앱이 저장할 때의 규칙과 같다) */
const LISTS = {
  words: { key: (w) => w.word?.toLowerCase(), pick: newer(reviewed), order: at("added") },
  wrong: { key: (w) => w.id, pick: newer(at("next")), order: at("date"), max: 400 },
  expressions: { key: (e) => e.id, order: at("date"), max: 300 },
  chats: { key: (c) => c.id, pick: newer((c) => c.messages?.length || 0), order: at("date"), max: 30 },
  library: { key: (t) => t.id, order: at("date") },
  writings: { key: (w) => w.id ?? w.date, order: at("date"), max: 30 },
  reported: { key: (r) => r.date, order: at("date"), max: 100 },
  tests: { key: (t) => t.date, order: at("date"), oldFirst: true },
  "toeic.recent": { key: (r) => r.t, order: at("t"), oldFirst: true, max: 300 },
};

function mergeList(rule, base, mine, theirs, first) {
  const index = (list) => new Map((Array.isArray(list) ? list : []).map((v) => [rule.key(v), v]));
  const b = index(base), t = index(theirs), m = index(mine), out = [];
  for (const k of new Set([...m.keys(), ...t.keys()])) {
    const was = b.get(k), a = m.get(k), c = t.get(k);
    if (a && c) out.push(same(a, was) ? c : same(c, was) ? a : first && !rule.pick ? c : (rule.pick || ((x) => x))(a, c));
    else if (!was || !same(a || c, was)) out.push(a || c); // 새로 생겼거나, 한쪽이 지웠지만 다른 쪽이 고쳤다
  }
  const sign = rule.oldFirst ? 1 : -1;
  out.sort((x, y) => sign * (rule.order(x) - rule.order(y)));
  return !rule.max ? out : rule.oldFirst ? out.slice(-rule.max) : out.slice(0, rule.max);
}

function walk(base, mine, theirs, path, first) {
  if (KEEP_MINE.has(path)) return mine;
  if (same(mine, theirs)) return mine;
  if (!first && same(mine, base)) return theirs;
  if (!first && same(theirs, base)) return mine;
  if (theirs === undefined) return mine;
  if (mine === undefined) return theirs;
  if (typeof mine === "number" && typeof theirs === "number") {
    if (COUNTS.test(path)) return first ? Math.max(mine, theirs) : Math.max(0, mine + theirs - (typeof base === "number" ? base : 0));
    if (BEST.test(path)) return Math.max(mine, theirs);
  }
  if (Object.hasOwn(LISTS, path)) return mergeList(LISTS[path], base, mine, theirs, first);
  if (Array.isArray(mine) && Array.isArray(theirs)) {
    if (path === "bankSeen") return [...theirs.filter((x) => !mine.includes(x)), ...mine]; // 최근에 푼 것이 뒤
    if (path.startsWith("quests.")) return [...new Set([...theirs, ...mine])];
  }
  const whole = WHOLE.find(([re]) => re.test(path));
  if (whole) return first && (theirs === null || mine === null) ? mine ?? theirs : whole[1](mine, theirs);
  if (isObj(mine) && isObj(theirs)) {
    const out = {};
    for (const k of new Set([...Object.keys(mine), ...Object.keys(theirs)])) {
      if (k === "__proto__") continue;
      const v = walk(own(base, k), own(mine, k), own(theirs, k), path ? `${path}.${k}` : k, first);
      if (v !== undefined) out[k] = v;
    }
    return out;
  }
  if (first) return theirs ?? mine;
  return mine;
}

/** 합친 기록. base가 null이면 처음 연결하는 것으로 본다. 돌려준 값은 입력과 객체를 함께 쓸 수 있으니 고치지 않는다 */
export const mergeRecords = (base, mine, theirs) => walk(base ?? undefined, mine, theirs, "", !base);
