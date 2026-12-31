// ⚔️ 토익 보스전 — 내 약점 유형으로 만든 Part 5 문제 8개로 싸운다
import { db, save } from "../core/store.js";
import { $, $$, esc, escQ, icon, ABCD } from "../core/dom.js";
import { api, aiStatus } from "../core/api.js";
import { pickPart5 } from "../core/bank.js";
import { errorBox, celebrate } from "../core/ui.js";
import { gainXP } from "../core/progress.js";
import { recordToeic } from "./questions.js";

const FACES = ["🐉", "👹", "🦖", "🧌", "🐙", "🦂", "👾", "🗿"];
const SUFFIX = ["드래곤", "골렘", "마왕", "거인", "크라켄", "기사", "리치", "히드라"];
const BOSS_Q = 8, HIT = 20, CRIT = 30, HEARTS = 3, Q_SEC = 40;
let boss = null;

export function weakestCategory() {
  const cats = Object.entries(db.toeic.cats).filter(([, c]) => c.total >= 2);
  if (!cats.length) return "";
  cats.sort((a, b) => a[1].correct / a[1].total - b[1].correct / b[1].total);
  return cats[0][1].correct / cats[0][1].total < 1 ? cats[0][0] : "";
}

export const bossIntro = () => {
  const w = weakestCategory();
  return `다음 보스: <b>${w ? esc(w) : "랜덤 유형"}</b>${w ? " (내 약점)" : ""} · 전적 ${esc(db.game.bossWins)}승 ${db.game.bossFights - db.game.bossWins}패`;
};

export function stopBoss() {
  if (boss) clearInterval(boss.timer);
  boss = null;
}

/** 다른 화면에 가 있는 동안은 시간을 멈춘다 */
export function pauseBoss() {
  if (boss && !boss.pausedAt) boss.pausedAt = Date.now();
}
export function resumeBoss() {
  if (!boss?.pausedAt) return;
  if (boss.start) boss.start += Date.now() - boss.pausedAt;
  boss.pausedAt = 0;
}

export async function startBoss(area, onExit) {
  stopBoss();
  const focus = weakestCategory();
  const k = Math.floor(Math.random() * FACES.length);
  boss = { name: `${focus || "토익"} ${SUFFIX[k]}`, face: FACES[k], hp: 100, hearts: HEARTS, i: 0, qs: [], level: db.settings.level, area, onExit };
  area.innerHTML = `<div class="card focus-card center"><div class="boss-face shake">${boss.face}</div>
    <h2>${esc(boss.name)}이(가) 다가오고 있다…</h2><div class="loading center"><span class="spin"></span><span>문제를 준비하는 중 (AI가 만들면 10~30초)</span></div></div>`;
  try {
    const { level } = boss;
    const set = (await aiStatus()).ready ? await api("/api/toeic", { part: "5", count: BOSS_Q, focus, level })
      : { questions: pickPart5({ count: BOSS_Q, level, focus, seen: db.bankSeen }) }; // 키가 없으면 문제 은행으로
    if (!boss) return;
    boss.qs = set.questions;
    db.game.bossFights++;
    save();
    renderQ();
  } catch (e) {
    area.innerHTML = `${errorBox(e)}<div class="row"><button id="bossBack">돌아가기</button></div>`;
    $("#bossBack", area).onclick = () => { stopBoss(); onExit(); };
  }
}

const header = () => `
  <div class="boss-head">
    <div class="boss-face ${boss.hit ? "hit" : ""}">${boss.face}</div>
    <div class="grow">
      <div class="row between"><b>${esc(boss.name)}</b><span class="hint">HP ${boss.hp} / 100</span></div>
      <div class="meter hp"><i style="width:${boss.hp}%"></i></div>
      <div class="hint">${"❤️".repeat(boss.hearts)}${"🖤".repeat(HEARTS - boss.hearts)} · ${boss.i + 1} / ${boss.qs.length}번째 공격</div>
    </div>
  </div>`;

function renderQ() {
  const q = boss.qs[boss.i];
  boss.start = Date.now();
  if (boss.pausedAt) boss.pausedAt = boss.start; // 문제를 준비하는 사이에 다른 화면으로 갔다
  boss.hit = false;
  boss.area.innerHTML = `<div class="card focus-card">
    ${header()}
    <div class="meter thin timer"><i id="bossTime" style="width:100%"></i></div>
    <div class="q-text big">${escQ(q.question)}</div>
    <div class="answer-grid">${q.choices.map((c, j) => `<button class="answer" data-j="${j}"><kbd>${ABCD[j]}</kbd>${esc(c)}</button>`).join("")}</div>
    <p class="hint center">${icon("zap")}10초 안에 맞히면 크리티컬 (${CRIT} 데미지)</p>
    <div id="bossExplain"></div></div>`;
  $$(".answer", boss.area).forEach((b) => (b.onclick = () => answer(+b.dataset.j)));
  clearInterval(boss.timer);
  boss.timer = setInterval(() => {
    if (boss.pausedAt) return;
    const left = Math.max(0, Q_SEC * 1000 - (Date.now() - boss.start));
    const bar = $("#bossTime");
    if (bar) bar.style.width = `${(left / (Q_SEC * 1000)) * 100}%`;
    if (!left) answer(-1);
  }, 100);
}

function answer(j) {
  if (!boss || boss.answered === boss.i) return;
  boss.answered = boss.i;
  clearInterval(boss.timer);
  const q = boss.qs[boss.i];
  const ok = j === q.answer_index;
  const fast = Date.now() - boss.start < 10_000;
  recordToeic(q, ok, "", "rc", { part: "5", level: q.level || boss.level });
  const btns = $$(".answer", boss.area);
  btns.forEach((b) => (b.disabled = true));
  btns[q.answer_index].classList.add("correct");
  let msg;
  if (ok) {
    const dmg = fast ? CRIT : HIT;
    boss.hp = Math.max(0, boss.hp - dmg);
    boss.hit = true;
    msg = fast ? `⚡ 크리티컬! ${dmg} 데미지` : `⚔️ 공격 성공! ${dmg} 데미지`;
  } else {
    if (j >= 0) btns[j].classList.add("wrong");
    boss.hearts--;
    msg = j < 0 ? "⏰ 시간 초과! 보스의 반격 (하트 -1)" : "💥 보스의 반격! (하트 -1)";
  }
  const done = boss.hp === 0 || boss.hearts === 0 || boss.i === boss.qs.length - 1;
  $("#bossExplain", boss.area).innerHTML = `
    <div class="battle-msg ${ok ? "good" : "bad"}">${msg}</div>
    <div class="explain"><div><b>정답 ${ABCD[q.answer_index]}</b> · ${esc(q.category)}</div><div>${esc(q.explanation_ko)}</div></div>
    <div class="row end"><button class="primary" id="bossNext">${done ? "결과 보기" : "다음 공격"}${icon("arrow")}</button></div>`;
  $(".boss-head", boss.area).outerHTML = header();
  $("#bossNext", boss.area).onclick = () => (done ? finish() : (boss.i++, renderQ()));
  $("#bossNext", boss.area).focus();
}

function finish() {
  const b = boss;
  boss = null;
  const win = b.hp === 0;
  if (win) db.game.bossWins++;
  save();
  b.area.innerHTML = `<div class="card result-card">
    <div class="result-emoji">${win ? "🏆" : "💀"}</div>
    <h2>${win ? `${esc(b.name)} 처치!` : "보스가 도망쳤다…"}</h2>
    <p class="hint">${win ? "약점 유형을 정복하고 있어요!" : `보스 HP ${b.hp} 남음. 틀린 문제는 오답 노트에 저장됐어요.`}</p>
    <div class="row center"><button id="bExit">연습으로</button><button class="primary" id="bAgain">${win ? "다음 보스" : "재도전"}</button></div></div>`;
  $("#bExit", b.area).onclick = b.onExit;
  $("#bAgain", b.area).onclick = () => startBoss(b.area, b.onExit);
  gainXP(win ? 100 : 20, win ? "보스 처치" : "보스전 참가");
  if (win) celebrate(b.face, "보스 처치!", "+100 XP");
}
