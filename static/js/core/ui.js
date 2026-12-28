// 공통 UI 조각: 토스트 · 로딩 · 오류 · 대화상자 · 탭 · 축하
import { $, $$, esc, icon, h, hydrateIcons } from "./dom.js";

export function toast(msg, kind = "") {
  const t = $("#toast");
  t.className = `toast show ${kind}`;
  t.innerHTML = `${kind === "good" ? icon("check") : kind === "bad" ? icon("alert") : ""}<span>${esc(msg)}</span>`;
  clearTimeout(toast.timer);
  toast.timer = setTimeout(() => t.classList.remove("show"), 2600);
}

export const spinner = (msg) => `<div class="loading"><span class="spin"></span><span>${esc(msg)}</span></div>`;
export const loadingCard = (msg, sub = "") =>
  `<div class="card loading-card">${spinner(msg)}${sub ? `<p class="hint">${esc(sub)}</p>` : ""}</div>`;
export const errorBox = (e) =>
  `<div class="alert alert-bad">${icon("alert")}<div>${esc(e?.message || e)}</div></div>`;

/** 오류 안내 + [다시 시도] 버튼. 서버 혼잡(503)처럼 잠깐 뒤 다시 하면 되는 경우가 많다 */
export function showError(box, e, retry, back) {
  box.innerHTML = `<div class="alert alert-bad err-retry">${icon("alert")}<div class="grow">${esc(e?.message || e)}</div>
    ${back ? `<button class="sm ghost" data-err="back">${icon("left")}돌아가기</button>` : ""}
    ${retry ? `<button class="sm" data-err="retry">${icon("repeat")}다시 시도</button>` : ""}</div>`;
  box.querySelector('[data-err="retry"]')?.addEventListener("click", retry);
  box.querySelector('[data-err="back"]')?.addEventListener("click", back);
}

/** 버튼을 '작업 중' 상태로 바꿨다가 되돌린다 */
export function busy(btn, on, label = "") {
  if (!btn) return;
  if (on) {
    btn.dataset.html ??= btn.innerHTML;
    btn.disabled = true;
    btn.innerHTML = `<span class="spin"></span>${esc(label)}`;
  } else {
    btn.disabled = false;
    if (btn.dataset.html) { btn.innerHTML = btn.dataset.html; delete btn.dataset.html; }
  }
}

export const empty = (iconName, title, desc = "", action = "") => `
  <div class="empty">
    <div class="empty-icon">${icon(iconName)}</div>
    <div class="empty-title">${esc(title)}</div>
    ${desc ? `<p>${desc}</p>` : ""}
    ${action}
  </div>`;

export const pageHead = (title, sub = "", actions = "") => `
  <header class="page-head">
    <div><h1>${esc(title)}</h1>${sub ? `<p class="sub">${sub}</p>` : ""}</div>
    ${actions ? `<div class="page-actions">${actions}</div>` : ""}
  </header>`;

/** 탭 버튼 묶음. items: [[id, label], ...] */
export const tabsHtml = (items) =>
  `<div class="tabs" role="tablist">${items.map(([id, label]) => `<button role="tab" data-tab="${id}">${label}</button>`).join("")}</div>`;

export function showTab(root, tab) {
  $$(".tabs [data-tab]", root).forEach((b) => {
    const on = b.dataset.tab === tab;
    b.classList.toggle("on", on);
    b.setAttribute("aria-selected", on);
  });
  $$("[data-panel]", root).forEach((p) => p.classList.toggle("hidden", p.dataset.panel !== tab));
}

/** 세그먼트 컨트롤 (값 하나 고르기) */
export function segmented(el, items, value, onChange) {
  el.classList.add("seg");
  el.innerHTML = items.map(([v, label]) => `<button type="button" data-v="${esc(v)}" class="${String(v) === String(value) ? "on" : ""}">${label}</button>`).join("");
  $$("button", el).forEach((b) => (b.onclick = () => {
    $$("button", el).forEach((x) => x.classList.toggle("on", x === b));
    onChange(b.dataset.v);
  }));
}

/** 확인 대화상자. input을 주면 입력값이 같아야 확인된다. Promise<boolean> */
export function confirmDialog({ title, body = "", ok = "확인", cancel = "취소", danger = false, input = "" }) {
  const dlg = $("#dialog");
  dlg.innerHTML = `
    <form method="dialog" class="dlg">
      <h3>${esc(title)}</h3>
      ${body ? `<p>${body}</p>` : ""}
      ${input ? `<input id="dlgInput" autocomplete="off" placeholder="${esc(input)}">` : ""}
      <div class="dlg-actions">
        <button value="cancel" type="submit">${esc(cancel)}</button>
        <button value="ok" type="submit" class="primary${danger ? " danger" : ""}" id="dlgOk">${esc(ok)}</button>
      </div>
    </form>`;
  return new Promise((resolve) => {
    dlg.onclose = () => resolve(dlg.returnValue === "ok" && (!input || $("#dlgInput").value.trim() === input));
    dlg.showModal();
    (input ? $("#dlgInput") : $("#dlgOk")).focus();
  });
}

/** 한 줄 입력 대화상자. 확인하면 입력값(앞뒤 공백 제거), 취소하면 null */
export function promptDialog({ title, body = "", value = "", placeholder = "", maxLength = 20, ok = "저장" }) {
  const dlg = $("#dialog");
  dlg.innerHTML = `
    <form method="dialog" class="dlg">
      <h3>${esc(title)}</h3>
      ${body ? `<p>${body}</p>` : ""}
      <input id="dlgInput" autocomplete="off" maxlength="${maxLength}" placeholder="${esc(placeholder)}" value="${esc(value)}">
      <div class="dlg-actions">
        <button value="cancel" type="submit">취소</button>
        <button value="ok" type="submit" class="primary" id="dlgOk">${esc(ok)}</button>
      </div>
    </form>`;
  return new Promise((resolve) => {
    dlg.onclose = () => resolve(dlg.returnValue === "ok" ? $("#dlgInput").value.trim() : null);
    dlg.showModal();
    $("#dlgInput").select();
  });
}

export function celebrate(emoji, title, sub = "") {
  const el = $("#celebrate");
  el.innerHTML = `<div class="celebrate-card"><div class="c-emoji">${emoji}</div><div class="c-title">${esc(title)}</div>${sub ? `<div class="c-sub">${esc(sub)}</div>` : ""}</div>`;
  el.classList.remove("hidden");
  clearTimeout(celebrate.t);
  celebrate.t = setTimeout(() => el.classList.add("hidden"), 2400);
}

export function floatXP(text) {
  const el = h(`<div class="xp-float">${esc(text)}</div>`);
  document.body.appendChild(el);
  setTimeout(() => el.remove(), 1500);
}

export function mount(el, html) {
  el.innerHTML = html;
  hydrateIcons(el);
  return el;
}

/** 테마 적용: system이면 OS 설정을 따른다 */
export function applyTheme(theme) {
  const t = theme ?? (JSON.parse(localStorage.getItem("englishHub.v1") || "{}").settings?.theme || "system");
  const dark = t === "dark" || (t === "system" && matchMedia("(prefers-color-scheme: dark)").matches);
  document.documentElement.dataset.theme = dark ? "dark" : "light";
}
globalThis.matchMedia?.("(prefers-color-scheme: dark)").addEventListener?.("change", () => applyTheme());
