// 해시 라우터: #/view/tab  (예: #/words/review, #/toeic/exam)
import { $, $$, hydrateIcons } from "./dom.js";

const views = new Map();
let current = null;
let routed = null; // 마지막으로 처리한 해시 (go()가 바로 처리한 뒤 hashchange가 또 오는 것을 막는다)

/** def: { title, init(section), enter(tab, section), leave() } */
export function register(id, def) { views.set(id, def); }

export function go(id, tab = "") {
  const hash = `#/${id}${tab ? `/${tab}` : ""}`;
  if (location.hash !== hash) location.hash = hash;
  route(); // 바로 처리해야 go() 다음 줄에서 화면 요소를 쓸 수 있다
}

export const currentView = () => current;

function route() {
  routed = location.hash;
  const [, rawId = "", tab = ""] = location.hash.split("/");
  const id = views.has(rawId) ? rawId : "home";
  const def = views.get(id);
  if (current && current !== id) views.get(current).leave?.();

  let section = document.getElementById(`view-${id}`);
  if (!section) {
    section = document.createElement("section");
    section.id = `view-${id}`;
    section.className = "view";
    $("#views").appendChild(section);
    def.init(section);
    hydrateIcons(section);
  }
  $$(".view").forEach((v) => v.classList.toggle("active", v === section));
  $$("[data-view]").forEach((a) => a.classList.toggle("active", a.dataset.view === id));
  document.title = `${def.title} · English Hub`;
  const changed = current !== id;
  current = id;
  def.enter?.(tab, section);
  hydrateIcons(section);
  if (changed) window.scrollTo(0, 0);
}

export function start() {
  window.addEventListener("hashchange", () => { if (location.hash !== routed) route(); });
  route();
}
