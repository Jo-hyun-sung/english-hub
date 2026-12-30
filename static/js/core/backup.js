// 백업 검사: 불러오면 앱이 열리지 않거나 멈출 기록을 미리 찾는다 (망가졌거나 손댄 파일)
//
// - 화면이 읽다가 멈추는 칸만 본다. 모르는 칸은 그냥 둔다 (더 새 버전에서 만든 백업도 불러올 수 있게).
// - 없는 칸은 앱이 기본값으로 채운다. null은 계산할 수 없던 숫자나 빈 글자로 보고 넘어간다.
// - 화면에 스크립트가 들어가는 것은 여기가 아니라 화면마다 esc()로 막는다.
const isObj = (v) => v !== null && typeof v === "object" && !Array.isArray(v);

const num = (v) => v == null || (typeof v === "number" && Math.abs(v) <= 1e15);
const count = (v) => num(v) && !(v < 0);
const xp = (v) => count(v) && !(v > 1e9); // 레벨을 하나씩 올리며 계산하므로 너무 크면 앱이 멈춘다
const text = (v) => v == null || typeof v === "string";
const any = () => true;
const filled = (v) => typeof v === "string";
const oneOf = (...names) => (v) => names.includes(v);
const list = (item) => (v) => Array.isArray(v) && v.every(item);
const map = (item) => (v) => isObj(v) && Object.values(v).every(item);
const rec = (fields) => (v) => isObj(v) && Object.entries(fields).every(([k, ok]) => ok(v[k]));
const missing = (ok) => (v) => v === undefined || ok(v); // 없으면 기본값으로 채우는 칸
const empty = (ok) => (v) => v == null || ok(v);         // 비어 있어도 되는 칸

const planKind = oneOf("words", "review", "grammar", "rc", "lc", "dictation", "speaking", "reading", "writing", "pronunciation");
const score = { correct: num, total: num };
const word = { word: filled, meaning_ko: text, part_of_speech: text, example_en: text, example_ko: text, source: text, ease: num, interval: num, reps: num, due: num, added: num };
const task = empty(rec({ title_ko: text, prompt_en: text, prompt_ko: text, min_words: num, max_words: num, tips_ko: list(text) }));

/** 외우는 중인 세트는 지금 보는 단어(i)와 남은 퀴즈(queue)가 실제로 있어야 한다 */
function dailySet(s) {
  if (!rec({ words: list(rec(word)), stage: text, queue: empty(list(num)) })(s)) return false;
  if (s.done) return true;
  const has = (i) => Number.isInteger(i) && i >= 0 && i < s.words.length;
  return s.stage === "quiz" ? Array.isArray(s.queue) && s.queue.every(has) : has(s.i);
}

const PARTS = {
  words: ["단어장", list(rec(word))],
  days: ["학습 기록", map(map(num))],
  xp: ["경험치", missing(xp)],
  badges: ["배지", missing(map(any))],
  quests: ["오늘의 코스", missing(map(list(any)))],
  game: ["게임 기록", missing(rec({ speedBest: num, bestCombo: num, bossWins: num, bossFights: num }))],
  goal: ["목표", empty(rec({ target: num, date: text }))],
  tests: ["시험 기록", missing(list(rec({ date: num, type: text, level: text, lc: num, rc: num, total: num })))],
  toeic: ["토익 기록", missing(rec({ ...score, cats: empty(map(rec(score))), rc: empty(rec(score)), lc: empty(rec(score)), recent: empty(list(rec({ t: num }))) }))],
  wrong: ["오답 노트", missing(list(rec({ question: text, choices: list(text), answer_index: num, category: text, passage: text, explanation_ko: text })))],
  reported: ["신고한 문제", missing(list(any))],
  daily: ["오늘의 단어", missing(rec({ count, level: text, topic: text, theme: text, sets: map(dailySet) }))],
  settings: ["설정", empty(rec({ nickname: text, goalType: empty(oneOf("toeic", "speaking", "grammar", "all", "")), rate: num, theme: text, plan: empty(rec({ rc: num, lc: num, speaking: num })), remind: empty(rec({ time: filled })) }))],
  chats: ["대화 기록", missing(list(rec({ label: text, date: num, messages: list(rec({ content: text })), fixes: list(isObj), review: empty(rec({ score: num, summary_ko: text })) })))],
  expressions: ["표현 노트", missing(list(rec({ id: filled, original: text, corrected: text, explanation_ko: text, alternatives: empty(list(text)), date: num })))],
  pron: ["발음 기록", empty(map(rec({ ok: num, miss: num, last: num })))],
  library: ["내 글", empty(list(rec({ id: filled, title: text, text: filled, date: num, pos: num })))],
  writings: ["영작 기록", empty(list(rec({ date: num, text: filled, task, review: rec({ score: num, corrected: text, model_answer: text, issues: list(isObj), upgrades: list(isObj) }) })))],
  writeDraft: ["쓰던 글", empty(rec({ text: filled, task }))],
  grammar: ["문법 기록", empty(map(rec({ quiz: num, last: num })))],
  plan: ["주간 플랜", empty(rec({ start: filled, done: isObj, focus: list(isObj), days: list(rec({ tasks: list(rec({ kind: planKind })) })) }))],
  starter: ["시작 가이드", empty(rec({ steps: list(text) }))],
  predHist: ["예상 점수 기록", empty(map(num))],
  lcRecent: ["듣기 속도 기록", empty(list(num))],
};

/** 앱이 읽을 수 없는 부분의 이름. 문제가 없으면 "" */
export function backupProblem(data) {
  for (const [key, [name, ok]] of Object.entries(PARTS)) if (!ok(data[key])) return name;
  return "";
}
