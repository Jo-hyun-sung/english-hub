// DOM · 문자열 도우미
import { ICONS } from "./icons.js";

export const $ = (s, root = document) => root.querySelector(s);
export const $$ = (s, root = document) => [...root.querySelectorAll(s)];

const ESC = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };
export const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ESC[c]);

/** 문제 문장: 빈칸(-------)이 줄 끝에서 쪼개지지 않게 묶는다 */
export const escQ = (s) => esc(s).replace(/-{3,}/g, '<span class="blank">$&</span>');

export const icon = (name, cls = "") =>
  `<svg class="i ${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[name] || ""}</svg>`;

/** <i data-icon="home"></i> 자리표시자를 SVG 아이콘으로 바꾼다 */
export function hydrateIcons(root = document) {
  $$("i[data-icon]", root).forEach((el) => { el.outerHTML = icon(el.dataset.icon, el.className); });
}

/** HTML 문자열 → 요소 하나 */
export function h(html) {
  const t = document.createElement("template");
  t.innerHTML = html.trim();
  return t.content.firstElementChild;
}

export const shuffle = (arr) => {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
};

export const pct = (ok, n) => (n ? Math.round((ok / n) * 100) : null);
export const shortDate = (t) => new Date(t).toLocaleDateString("ko-KR", { month: "numeric", day: "numeric" });
export const ABCD = "ABCD";
