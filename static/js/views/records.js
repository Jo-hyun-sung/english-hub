// 📈 기록: 이번 주 요약 · 공부 시간 · 학습 잔디 · 토익 유형별 정답률 · 점수 추이 · 배지
import { db, dayKey, studied, streak, on } from "../core/store.js";
import { $, $$, esc, icon, pct } from "../core/dom.js";
import { register, currentView } from "../core/router.js";
import { pageHead, empty } from "../core/ui.js";
import { barChart, heatmap } from "../core/charts.js";
import { BADGES, levelInfo } from "../core/progress.js";
import { scoreChart } from "./exam.js";
import { startPractice } from "./toeic.js";
import { renderWeekPlan } from "./plan.js";

let sec;
register("records", {
  title: "기록",
  init(el) { sec = el; },
  enter: render,
});

on("sync", () => currentView() === "records" && render());

const WD = ["일", "월", "화", "수", "목", "금", "토"];

function aggregate(from, to) { // offset 0 = 오늘
  const a = { sec: 0, days: 0, rc: 0, rcOk: 0, lc: 0, lcOk: 0, speaking: 0, reading: 0, words: 0 };
  for (let o = from; o <= to; o++) {
    const k = dayKey(o), d = db.days[k] || {};
    a.sec += d.sec || 0;
    if (studied(k)) a.days++;
    a.rc += d.rc_total || 0; a.rcOk += d.rc_ok || 0;
    a.lc += d.lc_total || 0; a.lcOk += d.lc_ok || 0;
    a.speaking += d.speaking || 0; a.reading += d.reading || 0;
  }
  const start = new Date(dayKey(to)).setHours(0, 0, 0, 0), end = new Date(dayKey(from)).setHours(24, 0, 0, 0);
  a.words = db.words.filter((w) => w.added >= start && w.added < end).length;
  return a;
}

const delta = (now, before, unit = "") => {
  if (now == null || before == null) return `<span class="hint">지난주 기록 없음</span>`;
  const d = now - before;
  if (!d) return `<span class="hint">지난주와 같음</span>`;
  return `<span class="${d > 0 ? "up" : "down"}">${d > 0 ? "▲" : "▼"} ${Math.abs(d)}${unit}</span><span class="hint">지난주 대비</span>`;
};

function render() {
  const scored = db.tests.filter((t) => !t.partial); // 조금만 풀고 낸 시험은 추이에서 뺀다
  const now = aggregate(0, 6), prev = aggregate(7, 13);
  const minNow = Math.round(now.sec / 60), minPrev = Math.round(prev.sec / 60);
  const accNow = pct(now.rcOk + now.lcOk, now.rc + now.lc), accPrev = pct(prev.rcOk + prev.lcOk, prev.rc + prev.lc);
  const cats = Object.entries(db.toeic.cats).map(([n, c]) => ({ n, p: pct(c.correct, c.total), t: c.total })).sort((a, b) => a.p - b.p);
  const weak = cats.filter((c) => c.t >= 3 && c.p < 80).slice(0, 3);

  const week = Array.from({ length: 7 }, (_, i) => {
    const o = 6 - i, k = dayKey(o), d = db.days[k] || {};
    const min = Math.round((d.sec || 0) / 60), q = (d.rc_total || 0) + (d.lc_total || 0), ok = (d.rc_ok || 0) + (d.lc_ok || 0);
    return { k, o, min, q, ok, label: o === 0 ? "오늘" : WD[new Date(k).getDay()] };
  });
  const daysYear = Array.from({ length: 364 }, (_, i) => {
    const k = dayKey(363 - i), min = Math.round(((db.days[k] || {}).sec || 0) / 60);
    return { key: k, value: studied(k) ? Math.max(min, 1) : min, tip: `${k}\n${min}분 공부${studied(k) ? "" : min ? " (활동 없음)" : ""}` };
  });

  const tips = [];
  tips.push(now.days < 4 ? `이번 주는 ${now.days}일 공부했어요. 하루 15분이라도 매일 하는 게 훨씬 효과적이에요.` : `이번 주 ${now.days}일 공부했어요. 꾸준함이 최고의 무기예요!`);
  if (now.rc + now.lc > 0 && now.lc < now.rc / 3) tips.push("RC보다 LC 연습이 적어요. 토익 점수의 절반은 LC라서 듣기 비중을 늘려 보세요.");
  const lcP = pct(now.lcOk, now.lc), rcP = pct(now.rcOk, now.rc);
  if (lcP != null && rcP != null && Math.abs(lcP - rcP) >= 15) tips.push(`${lcP < rcP ? "LC" : "RC"} 정답률이 상대적으로 낮아요. 그쪽 파트를 집중 공략해 보세요.`);
  if (weak[0]) tips.push(`가장 약한 유형은 '${weak[0].n}' (${weak[0].p}%)예요. 집중 연습이나 보스전으로 공략해 보세요.`);
  if (now.speaking < 10) tips.push("이번 주 회화가 적었어요. 오늘의 단어 미션과 함께 5문장만 말해 보세요.");
  if (db.expressions.length) tips.push(`표현 노트에 교정받은 표현이 ${db.expressions.length}개 있어요. 🎤 따라 말하기로 입에 붙여 보세요.`);

  const L = levelInfo();
  const got = BADGES.filter(([id]) => db.badges[id]).length;

  sec.innerHTML = `
    ${pageHead("기록", "최근 7일과 지난주를 비교해요. 공부 시간은 화면을 실제로 쓰는 동안만 자동으로 측정돼요.")}
    <div class="kpis">
      <div class="kpi"><span>공부 시간</span><b>${minNow}<small>분</small></b><div class="kpi-sub">${delta(minNow, minPrev, "분")}</div></div>
      <div class="kpi"><span>공부한 날</span><b>${now.days}<small>/ 7일</small></b><div class="kpi-sub">${delta(now.days, prev.days, "일")}</div></div>
      <div class="kpi"><span>토익 정답률</span><b>${accNow ?? "–"}<small>${accNow != null ? `% · ${esc(now.rc + now.lc)}문제` : ""}</small></b><div class="kpi-sub">${delta(accNow, accPrev, "%p")}</div></div>
      <div class="kpi"><span>새로 외운 단어</span><b>${now.words}<small>개</small></b><div class="kpi-sub">${delta(now.words, prev.words, "개")}</div></div>
    </div>
    <section class="card plan-week" id="weekPlan"></section>
    <div class="grid-2 wide-left">
      <div class="card"><div class="card-head"><h3>최근 7일 공부 시간</h3><span class="hint">분</span></div>
        ${barChart(week.map((d) => ({ label: d.label, value: d.min, now: d.o === 0, tip: `${d.k} (${WD[new Date(d.k).getDay()]})\n공부 ${d.min}분 · 토익 ${d.q}문제${d.q ? ` (정답률 ${pct(d.ok, d.q)}%)` : ""}` })),
          { unit: "", aria: "최근 7일 공부 시간(분)", table: { head: ["날짜", "공부(분)", "토익 문제", "정답률"], rows: week.map((d) => [d.k, d.min, d.q, d.q ? `${pct(d.ok, d.q)}%` : "-"]) } })}
      </div>
      <div class="card"><div class="card-head"><h3>이번 주 코멘트</h3></div><ul class="tips">${tips.map((t) => `<li>${esc(t)}</li>`).join("")}</ul></div>
    </div>
    <div class="card"><div class="card-head"><h3>학습 잔디</h3><span class="hint">최근 1년 · 공부한 날 ${daysYear.filter((d) => studied(d.key)).length}일 · 연속 ${streak()}일</span></div>${heatmap(daysYear, { aria: "최근 1년 학습 기록" })}</div>
    <div class="grid-2">
      <div class="card"><div class="card-head"><h3>토익 유형별 정답률</h3><span class="hint">누적 · 낮은 순</span></div>
        ${cats.length ? `<div class="cat-list">${cats.slice(0, 10).map((c) => `
          <div class="cat-row"><span class="cat-name">${esc(c.n)}</span><div class="meter"><i style="width:${c.p}%" class="${c.p < 60 ? "low" : ""}"></i></div><span class="cat-val">${c.p}%<small>${esc(c.t)}문제</small></span>
            ${weak.some((w) => w.n === c.n) ? `<button class="sm ghost" data-focus="${esc(c.n)}">연습</button>` : `<span class="cat-gap"></span>`}</div>`).join("")}</div>`
          : empty("clipboard", "아직 기록이 없어요", "토익 문제를 풀면 유형별 정답률과 약점이 여기에 보여요.")}
      </div>
      <div class="card"><div class="card-head"><h3>RC · LC 이번 주</h3></div>
        ${[["RC 읽기", now.rcOk, now.rc, prev.rcOk, prev.rc], ["LC 듣기", now.lcOk, now.lc, prev.lcOk, prev.lc]].map(([n, ok, t, pok, pt]) => `
          <div class="sec-row"><div class="row between"><b>${n}</b><span class="hint">${esc(t)}문제 · ${t ? `${pct(ok, t)}%` : "기록 없음"}</span></div>
          <div class="meter"><i style="width:${pct(ok, t) || 0}%"></i></div><div class="kpi-sub">${delta(pct(ok, t), pct(pok, pt), "%p")}</div></div>`).join("")}
        ${scored.length >= 2 ? `<div class="card-head mt"><h3>모의고사 예상 점수</h3></div>${scoreChart(scored.slice(-8))}` : ""}
      </div>
    </div>
    <div class="card"><div class="card-head"><h3>배지</h3><span class="hint">${got} / ${BADGES.length} · Lv.${L.lv} ${esc(L.title)} · 총 ${esc(db.xp)} XP</span></div>
      <div class="badges">${BADGES.map(([id, emoji, name, desc]) => `
        <div class="badge-item ${db.badges[id] ? "got" : ""}" title="${esc(desc)}"><span class="b-emoji">${emoji}</span><b>${esc(name)}</b><small>${esc(desc)}</small></div>`).join("")}</div>
    </div>`;
  renderWeekPlan($("#weekPlan", sec), render);
  $$("[data-focus]", sec).forEach((b) => (b.onclick = () => startPractice("5", 5, b.dataset.focus)));
}
