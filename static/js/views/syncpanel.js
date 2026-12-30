// 🔄 설정 화면의 동기화 카드
import { on } from "../core/store.js";
import { $, esc, icon } from "../core/dom.js";
import { health } from "../core/api.js";
import { toast, confirmDialog, promptDialog } from "../core/ui.js";
import { canSync } from "../core/syncbox.js";
import { syncState, syncNow, startSync, joinSync, stopSync } from "../core/sync.js";

let box = null, available; // available: 서버가 동기화를 지원하는지 (모르면 undefined)
on("syncstate", () => box?.isConnected && draw());

export async function renderSync(el) {
  box = el;
  draw();
  if (available || syncState().link || !canSync()) return;
  const h = await health(); // AI 서버가 따로 있으면 켜지는 데 1분쯤 걸릴 수 있다
  available = h.ok ? !!h.sync : undefined;
  if (box.isConnected) draw(true);
}

function draw(asked = available !== undefined) {
  const { link, busy, error } = syncState();
  const head = `<div class="card-head"><h3>${icon("repeat")}기기 사이 동기화</h3>${link ? `<span class="badge badge-good">${icon("check")}켜짐</span>` : ""}</div>`;
  if (link) return drawLinked(head, link, busy, error);
  const why = !canSync() ? "이 브라우저나 주소(http)에서는 동기화를 쓸 수 없어요. https 주소로 열어 주세요."
    : available ? "" : !asked ? "동기화를 쓸 수 있는지 서버에 확인하고 있어요. 1분쯤 걸릴 수 있어요."
    : available === false ? "이 서버에는 동기화가 아직 준비되지 않았어요. 백업 파일로 기록을 옮길 수 있어요." : "서버에 연결할 수 없어요. 잠시 뒤에 설정을 다시 열어 주세요.";
  box.innerHTML = `${head}
    <p class="hint">휴대폰과 PC의 학습 기록을 하나로 합쳐요. 기록은 이 브라우저에서 <b>암호화한 뒤</b> 서버에 보내서, 코드를 모르면 서버에서도 읽을 수 없어요. 가입은 필요 없어요.</p>
    ${error ? `<div class="alert alert-bad">${icon("alert")}<div>${esc(error)}</div></div>` : ""}
    ${why ? `<p class="hint">${why}</p>` : `<div class="row wrap"><button class="primary" id="syncStart" ${busy ? "disabled" : ""}>${busy ? "연결하는 중…" : "이 기기에서 시작하기"}</button><button id="syncJoin" ${busy ? "disabled" : ""}>다른 기기의 코드 넣기</button></div>`}`;
  if (why) return;
  $("#syncStart", box).onclick = async () => {
    if (await startSync()) toast("동기화를 켰어요. 코드를 다른 기기에 넣어 주세요", "good");
    else toast(syncState().error, "bad");
  };
  $("#syncJoin", box).onclick = async () => {
    const code = await promptDialog({ title: "동기화 코드 넣기", body: "먼저 켠 기기의 설정 화면에 있는 코드를 넣어 주세요. 두 기기의 기록을 합쳐요.", placeholder: "XXXX-XXXX-XXXX", maxLength: 60, ok: "연결" });
    if (!code) return;
    const problem = await joinSync(code);
    toast(problem || "연결했어요. 두 기기의 기록을 합쳤어요", problem ? "bad" : "good");
  };
}

function drawLinked(head, link, busy, error) {
  box.innerHTML = `${head}
    <div class="set-row"><div><b>동기화 코드</b><p class="hint">다른 기기의 설정에서 [다른 기기의 코드 넣기]를 누르고 넣으세요. 이 코드를 아는 사람은 기록을 볼 수 있으니 남에게 보여 주지 마세요. 잃어버리면 찾을 수 없어요.</p></div>
      <div class="row wrap"><code id="syncCode">${esc(link.code)}</code><button class="sm" id="syncCopy">복사</button></div></div>
    ${error ? `<div class="alert alert-bad">${icon("alert")}<div>${esc(error)}</div></div>` : ""}
    <p class="hint">${busy ? "동기화하는 중…" : link.last ? `마지막 동기화: ${new Date(link.last).toLocaleString("ko-KR")}` : "아직 동기화하지 않았어요."} · 화면을 열 때와 공부한 뒤에 알아서 해요.</p>
    <div class="row wrap"><button class="primary" id="syncNow" ${busy ? "disabled" : ""}>${icon("repeat")}지금 동기화</button><button id="syncOff">이 기기에서 끄기</button><span class="grow"></span><button class="danger ghost" id="syncErase">서버 기록 지우기</button></div>`;
  $("#syncCopy", box).onclick = () => navigator.clipboard.writeText(link.code).then(() => toast("코드를 복사했어요", "good"), () => toast("복사하지 못했어요. 직접 적어 주세요", "bad"));
  $("#syncNow", box).onclick = async () => { if (await syncNow()) toast("동기화했어요", "good"); };
  $("#syncOff", box).onclick = async () => {
    if (!(await confirmDialog({ title: "이 기기에서 동기화를 끌까요?", body: "이 기기의 기록은 그대로 남아요. 다시 연결하려면 코드가 필요하니 다른 기기에 코드가 있는지 확인하세요.", ok: "끄기" }))) return;
    await stopSync();
    toast("동기화를 껐어요");
  };
  $("#syncErase", box).onclick = async () => {
    if (!(await confirmDialog({ title: "서버의 기록을 지울까요?", body: "서버에 있는 암호화된 기록을 지우고 모든 기기의 동기화를 꺼요. 각 기기의 기록은 그대로 남아요.", ok: "지우기", danger: true }))) return;
    try { await stopSync({ erase: true }); toast("서버의 기록을 지웠어요", "good"); } catch (e) { toast(e.message, "bad"); }
  };
}
