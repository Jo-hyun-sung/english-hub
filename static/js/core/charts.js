// SVG 차트 — 한 계열(강조색 하나), 얇은 표시, 필요한 값만 직접 표기, 호버 툴팁, 표 보기 제공
import { $, $$, esc } from "./dom.js";

/** 막대 차트. data: [{ label, value, tip, now }] */
export function barChart(data, { unit = "", aria = "", height = 170, table } = {}) {
  const W = 560, H = height, L = 30, R = 10, T = 20, B = 26;
  const top = Math.max(10, Math.ceil(Math.max(...data.map((d) => d.value)) / 10) * 10);
  const band = (W - L - R) / data.length, bw = Math.min(24, band * 0.5);
  const y = (v) => H - B - (v / top) * (H - T - B);
  const maxI = data.reduce((m, d, i) => (d.value > data[m].value ? i : m), 0);
  const r = (h) => Math.min(4, h);
  const path = (x, y0, h) => (h <= 0 ? "" :
    `M${x},${y0 + h}V${y0 + r(h)}Q${x},${y0} ${x + r(h)},${y0}H${x + bw - r(h)}Q${x + bw},${y0} ${x + bw},${y0 + r(h)}V${y0 + h}Z`);
  return `<svg class="chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(aria)}">
    ${[0, top / 2, top].map((v) => `<line x1="${L}" x2="${W - R}" y1="${y(v)}" y2="${y(v)}" class="grid"/><text x="${L - 6}" y="${y(v) + 4}" text-anchor="end" class="axis">${v}</text>`).join("")}
    ${data.map((d, i) => {
      const x = L + i * band + (band - bw) / 2, h = (d.value / top) * (H - T - B);
      return `<g class="pt" data-tip="${esc(d.tip)}">
        <rect x="${L + i * band}" y="${T}" width="${band}" height="${H - T - B}" class="hit"/>
        <path d="${path(x, y(d.value), h)}" class="col ${d.now ? "now" : ""}"/>
        ${(d.now || i === maxI) && d.value ? `<text x="${x + bw / 2}" y="${y(d.value) - 6}" text-anchor="middle" class="val">${esc(d.value)}${esc(unit)}</text>` : ""}
        <text x="${x + bw / 2}" y="${H - 8}" text-anchor="middle" class="axis">${esc(d.label)}</text></g>`;
    }).join("")}
  </svg>${table ? tableView(table) : ""}`;
}

/** 선 차트. points: [{ label, value, tip }], ref: { value, label } (점선 기준선) */
export function lineChart(points, { min = 0, max = 990, ticks = [0, 250, 500, 750, 990], ref, aria = "", table } = {}) {
  if (points.length < 2) return "";
  const W = 560, H = 180, L = 34, R = 18, T = 22, B = 24;
  const x = (i) => L + (i * (W - L - R)) / (points.length - 1);
  const y = (v) => H - B - ((v - min) / (max - min)) * (H - T - B);
  const maxI = points.reduce((m, p, i) => (p.value > points[m].value ? i : m), 0);
  const last = points.length - 1;
  return `<svg class="chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(aria)}">
    ${ticks.map((v) => `<line x1="${L}" x2="${W - R}" y1="${y(v)}" y2="${y(v)}" class="grid"/><text x="${L - 6}" y="${y(v) + 4}" text-anchor="end" class="axis">${v}</text>`).join("")}
    ${ref ? `<line x1="${L}" x2="${W - R}" y1="${y(ref.value)}" y2="${y(ref.value)}" class="ref-line"/><text x="${W - R}" y="${y(ref.value) - 6}" text-anchor="end" class="ref-label">${esc(ref.label)}</text>` : ""}
    <polyline points="${points.map((p, i) => `${x(i)},${y(p.value)}`).join(" ")}" class="line"/>
    ${points.map((p, i) => `<g class="pt" data-tip="${esc(p.tip)}">
      <circle cx="${x(i)}" cy="${y(p.value)}" r="14" class="hit"/><circle cx="${x(i)}" cy="${y(p.value)}" r="4" class="dot"/>
      ${i === last || i === maxI ? `<text x="${x(i)}" y="${y(p.value) - 11}" text-anchor="middle" class="val">${esc(p.value)}</text>` : ""}
      <text x="${x(i)}" y="${H - 6}" text-anchor="middle" class="axis">${esc(p.label)}</text></g>`).join("")}
  </svg>${table ? tableView(table) : ""}`;
}

/** 학습 잔디 (주 단위 열 × 요일 행). days: [{ key, value, tip }] 오래된 순, 일요일 시작 */
export function heatmap(days, { aria = "" } = {}) {
  const cell = 13, gap = 3, step = cell + gap, left = 26, top = 18;
  const first = new Date(days[0].key).getDay();
  const cols = Math.ceil((first + days.length) / 7);
  const W = left + cols * step, H = top + 7 * step;
  const lv = (v) => (v <= 0 ? 0 : v < 10 ? 1 : v < 20 ? 2 : v < 40 ? 3 : 4);
  const rows = ["일", "", "화", "", "목", "", "토"];
  // 달이 바뀌는 열 위에 "n월" 표시 (첫 열이 짧으면 겹치지 않게 건너뛴다)
  const months = [];
  let prev = -1, lastCol = -9;
  days.forEach((d, i) => {
    const k = first + i, c = Math.floor(k / 7), m = +d.key.slice(5, 7);
    if (m !== prev && (k % 7 === 0 || i === 0)) {
      prev = m;
      if (c - lastCol < 3) return; // 앞 라벨과 너무 가까우면 생략
      months.push(`<text x="${left + c * step}" y="11" class="axis">${m}월</text>`);
      lastCol = c;
    }
  });
  return `<div class="heatmap-wrap"><svg class="heatmap" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(aria)}" style="min-width:${Math.round(W * 0.9)}px">
    ${months.join("")}
    ${rows.map((r, i) => (r ? `<text x="0" y="${top + i * step + 10}" class="axis">${r}</text>` : "")).join("")}
    ${days.map((d, i) => {
      const k = first + i, c = Math.floor(k / 7), r = k % 7;
      return `<rect x="${left + c * step}" y="${top + r * step}" width="${cell}" height="${cell}" rx="3" class="hm l${lv(d.value)}" data-tip="${esc(d.tip)}"/>`;
    }).join("")}
  </svg></div>
  <div class="hm-legend"><span>적게</span>${[0, 1, 2, 3, 4].map((l) => `<i class="hm l${l}"></i>`).join("")}<span>많이 (분)</span></div>`;
}

const tableView = ({ head, rows }) => `<details class="table-view"><summary>표로 보기</summary>
  <table class="table"><thead><tr>${head.map((x) => `<th>${esc(x)}</th>`).join("")}</tr></thead>
  <tbody>${rows.map((r) => `<tr>${r.map((x) => `<td>${esc(x)}</td>`).join("")}</tr>`).join("")}</tbody></table></details>`;

/** 차트 툴팁 — [data-tip]에 마우스를 올리면 보인다 (한 번만 설치) */
export function installChartTips() {
  const tip = $("#chartTip");
  document.addEventListener("mouseover", (e) => {
    const g = e.target.closest?.(".chart [data-tip], .heatmap [data-tip]");
    $$(".chart .pt.hover").forEach((x) => x !== g && x.classList.remove("hover"));
    if (!g) { tip.classList.add("hidden"); return; }
    tip.textContent = g.dataset.tip;
    tip.classList.remove("hidden");
    place(e);
    g.classList.add("hover");
  });
  const place = (e) => {
    tip.style.left = `${Math.min(e.pageX + 14, window.scrollX + window.innerWidth - 240)}px`;
    tip.style.top = `${e.pageY + 16}px`;
  };
  document.addEventListener("mousemove", (e) => { if (!tip.classList.contains("hidden")) place(e); });
  const hide = () => tip.classList.add("hidden");
  window.addEventListener("hashchange", hide);
  window.addEventListener("scroll", hide, { passive: true });
  document.addEventListener("mouseleave", hide);
}
