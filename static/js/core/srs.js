// 단어장과 간격 반복(SM-2를 단순화한 방식)
import { db, save, emit, logActivity, DAY } from "./store.js";
import { toast } from "./ui.js";

export const dueWords = () => db.words.filter((w) => w.due <= Date.now());

export function hasWord(word) {
  const key = word.trim().toLowerCase();
  return db.words.some((w) => w.word.toLowerCase() === key);
}

export function addWord(info) {
  if (hasWord(info.word)) { toast("이미 단어장에 있어요"); return false; }
  db.words.unshift({ ...info, ease: 2.5, interval: 0, reps: 0, due: Date.now(), added: Date.now() });
  logActivity("word");
  emit("words");
  toast(`'${info.word}' 저장했어요`, "good");
  return true;
}

export function removeWord(word) {
  db.words = db.words.filter((w) => w.word !== word);
  save();
  emit("words");
}

/** 평가(q)에 따른 다음 일정 계산 — 부작용 없음. q: 0=다시, 3=어려움, 4=알맞음, 5=쉬움 */
export function schedule(w, q) {
  if (q < 3) return { reps: 0, interval: 0, ease: w.ease, due: Date.now() + 60_000 };
  const reps = w.reps + 1;
  let interval = reps === 1 ? 1 : reps === 2 ? 3 : Math.round(w.interval * w.ease);
  if (q === 5) interval = Math.max(interval + 1, Math.round(interval * 1.3)); // "쉬움"은 항상 "알아요"보다 길게
  const ease = Math.max(1.3, w.ease + (0.1 - (5 - q) * (0.08 + (5 - q) * 0.02)));
  return { reps, interval, ease, due: Date.now() + interval * DAY };
}

export const intervalLabel = (s) => (s.interval ? `${s.interval}일` : "1분");

export function gradeWord(w, q) {
  Object.assign(w, schedule(w, q));
  logActivity("review");
  emit("words");
}

export function nextDueText() {
  if (!db.words.length) return "";
  const days = Math.ceil((Math.min(...db.words.map((w) => w.due)) - Date.now()) / DAY);
  return days <= 1 ? "내일" : `${days}일 후`;
}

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
