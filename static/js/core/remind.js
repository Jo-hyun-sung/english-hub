// 🔔 학습 알림: 정한 시간까지 오늘 공부를 안 했으면 알려 준다
// - 앱이 열려 있는 동안(백그라운드 탭 포함)은 1분마다 확인한다.
// - 설치한 앱(Chrome·Edge)에서는 서비스 워커의 Periodic Background Sync로 창이 닫혀 있어도 확인한다.
//   이때 서비스 워커는 localStorage를 못 읽으므로 필요한 상태를 Cache Storage에 복사해 둔다.
import { db, save, on, today, studied, streak } from "./store.js";

const STATE_CACHE = "english-hub-state";
const STATE_URL = "/__remind-state";
const TAG = "study-reminder";

export const remindSupported = () => "Notification" in window && "serviceWorker" in navigator && window.isSecureContext;
const cfg = () => (db.settings.remind ||= { on: false, time: "20:00", last: "" });

function message() {
  const nick = (db.settings.nickname || "").trim(), s = streak();
  return {
    title: "English Hub",
    body: `${nick ? `${nick}님, ` : ""}오늘 공부를 아직 안 했어요. ${s ? `🔥 ${s}일 연속 기록을 이어가요!` : "오늘의 단어부터 5분만 해 볼까요?"}`,
  };
}

/** 서비스 워커가 읽을 상태를 저장한다 */
export async function syncReminderState() {
  if (!("caches" in window)) return;
  const c = cfg();
  const state = { on: c.on, time: c.time, last: c.last, studied: studied(today()) ? today() : "", ...message() };
  try { await (await caches.open(STATE_CACHE)).put(STATE_URL, new Response(JSON.stringify(state), { headers: { "Content-Type": "application/json" } })); } catch {}
}

const due = (c, now = new Date()) => {
  const [h, m] = c.time.split(":").map(Number);
  return now.getHours() * 60 + now.getMinutes() >= h * 60 + m;
};

export async function showReminder(force = false) {
  const c = cfg();
  if (!force && (!c.on || c.last === today() || studied(today()) || !due(c))) return false;
  if (Notification.permission !== "granted") return false;
  const reg = await navigator.serviceWorker.ready;
  const { title, body } = message();
  await reg.showNotification(title, { body, tag: TAG, icon: "/static/icons/icon-192.png", badge: "/static/icons/icon-192.png", data: { url: "/#/home" } });
  if (!force) { c.last = today(); save(); syncReminderState(); }
  return true;
}

/** 알림 켜기: 권한을 묻고, 가능하면 백그라운드 확인도 등록한다. 결과 문구를 돌려준다 */
export async function enableReminder(time) {
  const c = cfg();
  if (!remindSupported()) return { ok: false, msg: "이 브라우저나 주소(http)에서는 알림을 쓸 수 없어요." };
  const perm = await Notification.requestPermission();
  if (perm !== "granted") { c.on = false; save(); return { ok: false, msg: "알림 권한이 거부됐어요. 주소창 왼쪽 아이콘에서 알림을 허용해 주세요." }; }
  Object.assign(c, { on: true, time: time || c.time });
  save();
  await syncReminderState();
  const bg = await registerBackground();
  return { ok: true, msg: bg ? "알림을 켰어요. 앱 창을 닫아도 브라우저가 틈틈이 확인해요." : "알림을 켰어요. 앱이 열려 있을 때(탭을 내려 둬도) 알려 드려요." };
}

export async function disableReminder() {
  cfg().on = false;
  save();
  syncReminderState();
  try { (await navigator.serviceWorker.ready).periodicSync?.unregister(TAG); } catch {}
}

async function registerBackground() {
  try {
    const reg = await navigator.serviceWorker.ready;
    if (!reg.periodicSync) return false;
    const st = await navigator.permissions.query({ name: "periodic-background-sync" });
    if (st.state !== "granted") return false; // 설치한 앱에서만 허용된다
    await reg.periodicSync.register(TAG, { minInterval: 3 * 60 * 60 * 1000 });
    return true;
  } catch { return false; }
}

export function startReminders() {
  if (!remindSupported()) return;
  syncReminderState();
  on("activity", syncReminderState);
  setInterval(() => showReminder().catch(() => {}), 60_000);
  if (cfg().on) registerBackground();
}
