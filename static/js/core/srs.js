// 단어장과 간격 반복(SM-2를 단순화한 방식)
import { db, save, emit, logActivity, saveFailed, DAY } from "./store.js";
import { toast } from "./ui.js";

const DAY_OPENS = 4; // 하루 뒤로 잡힌 복습은 외운 시각이 아니라 그날 새벽 4시부터 연다 (밤에 외운 단어를 다음 날 저녁까지 기다리지 않게)

/** 복습할 수 있게 되는 때. 몇 분 뒤에 다시 볼 단어(간격 0)는 그 시각 그대로 */
export function opensAt(w) {
  return w.interval >= 1 ? Math.min(w.due, new Date(w.due).setHours(DAY_OPENS, 0, 0, 0)) : w.due;
}
export const isDue = (w, now = Date.now()) => opensAt(w) <= now;
export const dueWords = () => db.words.filter((w) => isDue(w));

export function hasWord(word) {
  const key = word.trim().toLowerCase();
  return db.words.some((w) => w.word.toLowerCase() === key);
}

export function addWord(info) {
  if (hasWord(info.word)) { toast("이미 단어장에 있어요"); return false; }
  db.words.unshift({ ...info, ease: 2.5, interval: 0, reps: 0, due: Date.now(), added: Date.now() });
  logActivity("word");
  emit("words");
  if (saveFailed()) toast("저장 공간이 부족해서 저장하지 못했어요", "bad");
  else toast(`'${info.word}' 저장했어요`, "good");
  return true;
}

/** 여러 단어를 조용히 한꺼번에 넣는다 (바로 복습 대상). 넣은 개수를 돌려준다 */
export function addWords(list) {
  let n = 0;
  for (const info of list) {
    if (hasWord(info.word)) continue;
    db.words.unshift({ ...info, ease: 2.5, interval: 0, reps: 0, due: Date.now(), added: Date.now() });
    n++;
  }
  if (n) { logActivity("word", n); emit("words"); }
  return n;
}

/** 단어를 지우고, 되돌리는 함수를 돌려준다 (복습 기록까지 그대로 살아난다) */
export function removeWord(word) {
  const index = db.words.findIndex((w) => w.word === word);
  if (index < 0) return () => false;
  const [removed] = db.words.splice(index, 1);
  save();
  emit("words");
  return () => {
    if (hasWord(removed.word)) return false;
    db.words.splice(Math.min(index, db.words.length), 0, removed);
    save();
    emit("words");
    return true;
  };
}

const EDITABLE = ["word", "part_of_speech", "meaning_ko", "example_en", "example_ko"];

/** 단어 내용만 고친다 (복습 일정은 그대로). 문제가 있으면 안내 문구, 잘 되면 "" */
export function updateWord(w, values) {
  const next = Object.fromEntries(EDITABLE.map((k) => [k, String(values[k] ?? w[k] ?? "").trim()]));
  if (!next.word || !next.meaning_ko) return "단어와 뜻은 비워 둘 수 없어요";
  if (db.words.some((x) => x !== w && x.word.toLowerCase() === next.word.toLowerCase())) return `'${next.word}'은(는) 이미 단어장에 있어요`;
  Object.assign(w, next);
  const ok = save();
  emit("words");
  return ok ? "" : "저장 공간이 부족해서 저장하지 못했어요";
}

/** 평가(q)에 따른 다음 일정 계산 — 부작용 없음. q: 0=다시, 3=어려움, 4=알맞음, 5=쉬움 */
export function schedule(w, q) {
  if (q < 3) return { reps: 0, interval: 0, ease: w.ease, due: Date.now() + 60_000 };
  // 처음 보는 단어가 어려웠으면 내일로 넘기지 않고 오늘 조금 뒤에 한 번 더
  if (q === 3 && w.reps === 0) return { reps: 0, interval: 0, ease: w.ease, due: Date.now() + 10 * 60_000 };
  const reps = w.reps + 1;
  const hard = Math.max(w.interval + 1, Math.round(w.interval * 1.2)); // "어려움"은 조금만 늘린다
  let interval = reps === 1 ? 1 : reps === 2 ? 3 : Math.max(hard + 1, Math.round(w.interval * w.ease));
  if (q === 3) interval = Math.min(hard, interval - 1);
  if (q === 5) interval = Math.max(interval + 1, Math.round(interval * 1.3)); // "쉬움"은 항상 "알아요"보다 길게
  const ease = Math.max(1.3, w.ease + (0.1 - (5 - q) * (0.08 + (5 - q) * 0.02)));
  return { reps, interval, ease, due: Date.now() + interval * DAY };
}

export const intervalLabel = (s) => (s.interval ? `${s.interval}일` : `${Math.max(1, Math.round((s.due - Date.now()) / 60_000))}분`);

export function gradeWord(w, q) {
  Object.assign(w, schedule(w, q));
  logActivity("review");
  emit("words");
}

export function nextDueText() {
  if (!db.words.length) return "";
  const next = Math.min(...db.words.map(opensAt)), left = next - Date.now();
  if (left < 60 * 60_000) return `${Math.max(1, Math.ceil(left / 60_000))}분 후`;
  const days = daysUntil(next);
  return days <= 0 ? `${Math.ceil(left / 3_600_000)}시간 후` : days === 1 ? "내일" : `${days}일 후`;
}

/** 오늘부터 그날까지 며칠 남았는지 (시각이 아니라 날짜로 센다) */
export const daysUntil = (t) => Math.round((new Date(t).setHours(0, 0, 0, 0) - new Date().setHours(0, 0, 0, 0)) / DAY);

/** 오늘의 단어 세트에서 단어장으로 (첫 복습은 내일) */
export function addLearnedWords(words) {
  const have = new Set(db.words.map((w) => w.word.toLowerCase()));
  for (const w of words) {
    if (have.has(w.word.toLowerCase())) continue;
    db.words.unshift({ ...w, ease: 2.5, interval: 1, reps: 1, due: Date.now() + DAY, added: Date.now() });
  }
  save();
  emit("words");
}

/** 오늘 외운 단어(없으면 최근 단어장 단어) */
export function todaysWords(n = 10) {
  const set = Object.entries(db.daily.sets).filter(([k]) => k.startsWith(new Date().toLocaleDateString("sv-SE"))).flatMap(([, s]) => s.words);
  return (set.length ? set : db.words.slice(0, n)).map((w) => w.word);
}

// ---------------------------------------------------------------------------
// 틀린 토익 문제의 핵심 어휘를 단어장으로 (내일부터 복습)
// ---------------------------------------------------------------------------
let mistakeQueue = [], mistakeTimer = null;

/** 문제의 빈칸에 정답을 넣어 예문을 만든다 (빈칸이 없으면 문제 그대로) */
export function exampleFromQuestion(q) {
  const answer = q.choices?.[q.answer_index] || "";
  const text = String(q.question || "").replace(/^\[[^\]]+\]\s*/, "");
  const filled = /-{3,}/.test(text) && answer ? text.replace(/(\(\d+\)\s*)?-{3,}/, answer) : text;
  return filled.length > 220 ? filled.slice(0, 217) + "…" : filled;
}

const MISTAKE_LIMIT = 20; // 하루에 넣는 오답 단어 수. 모의고사 한 번에 단어 백여 개가 몰려 들어오지 않게

/** 오답의 key_word를 단어장에 넣는다. 이미 있거나 설정에서 껐거나 오늘 넣을 만큼 넣었으면 넣지 않는다. 넣었으면 true */
export function addMistakeWord(q) {
  const word = String(q.key_word || "").trim();
  const midnight = new Date().setHours(0, 0, 0, 0);
  if (db.words.filter((w) => w.source === "토익 오답" && w.added >= midnight).length >= MISTAKE_LIMIT) return false;
  if (!word || word.length > 60 || db.settings.mistakeWords === false || hasWord(word)) return false;
  db.words.unshift({
    word, part_of_speech: "", meaning_ko: q.key_word_ko || "", example_en: exampleFromQuestion(q), example_ko: "",
    source: "토익 오답", ease: 2.5, interval: 0, reps: 0, due: opensAt({ interval: 1, due: Date.now() + DAY }), added: Date.now(),
  });
  save();
  emit("words");
  // 한 세트에서 여러 개가 들어오면 알림 하나로 묶는다
  mistakeQueue.push(word);
  clearTimeout(mistakeTimer);
  mistakeTimer = setTimeout(() => {
    const list = mistakeQueue.slice(0, 3).map((w) => `'${w}'`).join(", ") + (mistakeQueue.length > 3 ? " 등" : "");
    toast(`틀린 문제 단어 ${mistakeQueue.length}개를 단어장에 넣었어요: ${list}`, "good");
    mistakeQueue = [];
  }, 700);
  return true;
}
