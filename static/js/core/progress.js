// 동기 부여 장치: XP · 레벨 · 배지 · 오늘의 코스 보상 · 공부 시간 측정
import { db, save, on, today, streak, emit } from "./store.js";
import { $, esc, icon } from "./dom.js";
import { celebrate, floatXP, toast, promptDialog } from "./ui.js";

const XP_BY_ACTIVITY = { word: 5, review: 5, speaking: 10, reading: 15, toeic: 3, toeic_ok: 15, perfect: 30, writing: 25, plan_task: 10, grammar: 15 };
export const QUEST_XP = 30;
const TITLES = [
  [1, "🥚", "알"], [3, "🐣", "병아리"], [5, "🐥", "새싹 학습자"], [8, "🦉", "부엉이 박사"],
  [12, "🦅", "독수리 마스터"], [17, "🐉", "잉글리시 드래곤"], [25, "👑", "영어의 왕"],
];

const xpNeed = (lv) => 100 + (lv - 1) * 50;
export function levelInfo(xp = db.xp) {
  let lv = 1, rest = xp;
  while (rest >= xpNeed(lv)) { rest -= xpNeed(lv); lv++; }
  const [, emoji, title] = [...TITLES].reverse().find(([min]) => lv >= min);
  return { lv, rest, need: xpNeed(lv), emoji, title };
}

export function gainXP(amount, reason = "") {
  if (amount <= 0) return;
  const before = levelInfo().lv;
  db.xp += amount;
  save();
  floatXP(`+${amount} XP${reason ? ` · ${reason}` : ""}`);
  const after = levelInfo();
  if (after.lv > before) celebrate(after.emoji, `${nickname() ? `${nickname()}님, ` : ""}레벨 ${after.lv} 달성!`, after.title);
  renderProfile();
  checkBadges();
}

on("activity", (kind) => gainXP(XP_BY_ACTIVITY[kind] || 0));

/** 오늘의 코스 한 단계 완료 보상 (하루 한 번씩) */
export function claimQuest(id, total) {
  const done = (db.quests[today()] ||= []);
  if (done.includes(id)) return;
  done.push(id);
  gainXP(QUEST_XP, "코스 단계 완료");
  if (done.length === total) {
    gainXP(50, "오늘의 코스 완료");
    celebrate("🎉", "오늘의 학습 완료!", "보너스 +50 XP");
  }
}

// ---------------------------------------------------------------------------
// 배지
// ---------------------------------------------------------------------------
const sumDays = (k) => Object.values(db.days).reduce((a, d) => a + (d[k] || 0), 0);
export const BADGES = [
  ["first_word", "📗", "첫 단어", "단어장에 첫 단어 저장", () => db.words.length >= 1],
  ["words_50", "📚", "단어 수집가", "단어 50개 모으기", () => db.words.length >= 50],
  ["words_300", "🏛️", "걸어 다니는 사전", "단어 300개 모으기", () => db.words.length >= 300],
  ["daily_1", "📅", "첫 단어 세트", "오늘의 단어 처음 완료", () => sumDays("daily") >= 1],
  ["daily_7", "🗓️", "꾸준함의 힘", "오늘의 단어 7일 완료", () => Object.values(db.days).filter((d) => d.daily).length >= 7],
  ["first_chat", "💬", "첫 대화", "회화 연습 시작", () => sumDays("speaking") >= 1],
  ["chat_50", "🗣️", "수다쟁이", "회화 50문장 말하기", () => sumDays("speaking") >= 50],
  ["reader_10", "🔍", "문장 탐정", "지문 해석 10번", () => sumDays("reading") >= 10],
  ["toeic_50", "🎯", "명사수", "토익 50문제 맞히기", () => db.toeic.correct >= 50],
  ["toeic_300", "🏹", "신궁", "토익 300문제 맞히기", () => db.toeic.correct >= 300],
  ["perfect", "💯", "만점", "토익 세트 만점", () => sumDays("perfect") >= 1],
  ["first_test", "🏁", "첫 시험", "레벨 테스트 또는 모의고사 완료", () => db.tests.length >= 1],
  ["combo_10", "⚡", "콤보 마스터", "스피드런 10콤보", () => db.game.bestCombo >= 10],
  ["boss_1", "⚔️", "보스 사냥꾼", "토익 보스 처치", () => db.game.bossWins >= 1],
  ["streak_3", "🔥", "작심삼일 돌파", "3일 연속 학습", () => streak() >= 3],
  ["streak_7", "🌋", "일주일 불꽃", "7일 연속 학습", () => streak() >= 7],
  ["streak_30", "☄️", "한 달의 기적", "30일 연속 학습", () => streak() >= 30],
  ["level_10", "🦉", "박사님", "레벨 10 달성", () => levelInfo().lv >= 10],
];

export function checkBadges() {
  for (const [id, emoji, name, , test] of BADGES) {
    if (!db.badges[id] && test()) {
      db.badges[id] = Date.now();
      save();
      setTimeout(() => toast(`${emoji} 배지 획득 · ${name}`, "good"), 700);
    }
  }
}

// ---------------------------------------------------------------------------
// 사이드바 프로필
// ---------------------------------------------------------------------------
// ---------------------------------------------------------------------------
// 닉네임: 레벨 칭호(알·병아리…)와 별개로 내가 정하는 이름
// ---------------------------------------------------------------------------
export const NICK_MAX = 12;
export const nickname = () => (db.settings.nickname || "").trim();

/** 닉네임을 묻고 저장한다. 빈칸으로 저장하면 닉네임을 지운다. 바뀌면 true */
export async function editNickname() {
  const v = await promptDialog({
    title: nickname() ? "닉네임 바꾸기" : "닉네임 정하기",
    body: `홈 인사와 프로필에 이 이름으로 불러 드려요. 레벨 칭호는 그대로 함께 보여요. (최대 ${NICK_MAX}자, 비우면 삭제)`,
    value: nickname(), placeholder: "예: 토익왕", maxLength: NICK_MAX,
  });
  if (v === null || v === nickname()) return false;
  db.settings.nickname = v.slice(0, NICK_MAX);
  save();
  renderProfile();
  emit("profile");
  toast(v ? `반가워요, ${v}님!` : "닉네임을 지웠어요", "good");
  return true;
}

export function renderProfile() {
  const L = levelInfo();
  const s = streak();
  const nick = nickname();
  const box = $("#profile");
  if (box) {
    box.innerHTML = `
    <div class="pf-top">
      <span class="pf-avatar" aria-hidden="true">${L.emoji}</span>
      <div class="pf-name">
        <button type="button" class="pf-nick ${nick ? "" : "empty"}" id="pfNick" title="닉네임 ${nick ? "바꾸기" : "정하기"}">${nick ? esc(nick) : "닉네임 정하기"}${icon("pen")}</button>
        <span class="pf-level"><b>Lv.${L.lv}</b> ${esc(L.title)} · <span class="nowrap">${esc(L.rest)}/${L.need} XP</span></span>
      </div>
      <span class="pf-streak ${s ? "on" : ""}" title="연속 학습">${icon("flame")}${s}</span>
    </div>
    <div class="meter"><i style="width:${(L.rest / L.need) * 100}%"></i></div>`;
    $("#pfNick", box).onclick = editNickname;
  }
  const m = $("#mStreak");
  if (m) m.innerHTML = `${icon("flame")}${s}`;
}

// ---------------------------------------------------------------------------
// 공부 시간: 화면이 보이고 최근 90초 안에 조작이 있었을 때만 15초씩 쌓는다
// ---------------------------------------------------------------------------
let lastInteract = Date.now();
for (const ev of ["keydown", "pointerdown", "wheel", "touchstart"]) {
  document.addEventListener(ev, () => (lastInteract = Date.now()), { passive: true });
}
let lastMove = 0;
document.addEventListener("pointermove", () => {
  const n = Date.now();
  if (n - lastMove > 5000) { lastMove = n; lastInteract = n; }
}, { passive: true });

setInterval(() => {
  const listening = "speechSynthesis" in window && speechSynthesis.speaking; // 듣는 중엔 조작이 없어도 공부 중
  if (document.visibilityState !== "visible" || (Date.now() - lastInteract > 90_000 && !listening)) return;
  const d = (db.days[today()] ||= {});
  d.sec = (d.sec || 0) + 15;
  save();
  emit("tick");
}, 15_000);
