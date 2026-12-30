// 🔊 읽어 주기(TTS)와 🎤 음성 인식(STT) — 브라우저 내장 Web Speech API, 무료
// TTS: 모든 최신 브라우저 / STT: Chrome·Edge, localhost 또는 https에서만 동작
import { db } from "./store.js";
import { toast } from "./ui.js";

export let VOICES = [];
function loadVoices() {
  VOICES = ("speechSynthesis" in window ? speechSynthesis.getVoices() : []).filter((v) => /^en[-_]/i.test(v.lang));
}
if ("speechSynthesis" in window) {
  loadVoices();
  speechSynthesis.addEventListener?.("voiceschanged", loadVoices);
}

const FEMALE = /female|zira|aria|jenny|samantha|susan|hazel|libby|sonia|natasha|karen|moira|tessa|fiona|victoria|ava|allison|emma|michelle|catherine|serena|clara|nancy|sara/i;
const MALE = /\bmale|david|mark|guy|daniel|george|ryan|alex|fred|tom|james|christopher|eric|brian|william|andrew|liam|thomas|oliver|roger|steffan/i;

/** 화자(M/W/M2/W2)별 목소리. 같은 성별 목소리가 없으면 음높이로 구분한다 */
function voiceFor(speaker) {
  const female = speaker.startsWith("W");
  const re = female ? FEMALE : MALE;
  const list = VOICES.filter((v) => re.test(v.name) && !(!female && FEMALE.test(v.name)));
  const v = list[(speaker.endsWith("2") ? 1 : 0) % Math.max(1, list.length)]
    || VOICES.find((x) => x.lang.startsWith("en-US")) || VOICES[0];
  const pitch = v && re.test(v.name) ? 1 : female ? 1.25 : 0.8;
  return { voice: v, pitch };
}

function speakOnce(text, { speaker = "W", rate } = {}) {
  return new Promise((resolve) => {
    if (!("speechSynthesis" in window)) return resolve();
    const u = new SpeechSynthesisUtterance(text);
    const { voice, pitch } = voiceFor(speaker);
    if (voice) u.voice = voice;
    u.lang = voice?.lang || "en-US";
    u.pitch = pitch;
    u.rate = rate ?? db.settings.rate;
    u.onend = u.onerror = () => resolve();
    speakOnce.keep = u; // 재생 중 객체가 사라져 onend가 오지 않는 브라우저 버그 방지
    speechSynthesis.speak(u);
  });
}

export const canSpeak = () => "speechSynthesis" in window;

export function speak(text, opts = {}) {
  if (!canSpeak()) { toast("이 브라우저는 발음 듣기를 지원하지 않아요"); return Promise.resolve(); }
  stopSpeaking();
  return speakOnce(text, opts);
}

// 미리 만든 음성 파일(문제 은행 듣기). 아이폰은 누른 순간에 재생한 요소만 이어서 재생하게 해 주므로 하나를 계속 쓴다
let player = null, endClip = null;

/** 파일 하나를 끝까지 재생한다. 끝나거나 멈추면 true, 재생할 수 없으면 false */
function playClip(url, rate) {
  return new Promise((resolve) => {
    player ||= new Audio();
    let over = false; // 멈춘 재생의 늦은 오류가 다음 재생을 끊지 않게
    const done = (ok) => { if (over) return; over = true; player.onended = player.onerror = endClip = null; resolve(ok); };
    endClip = () => { player.pause(); done(true); };
    player.onended = () => done(true);
    player.onerror = () => done(false);
    player.src = url;
    player.defaultPlaybackRate = player.playbackRate = rate; // 빠르기만 바뀌고 음높이는 그대로다
    player.play().catch(() => done(false));
  });
}

/** 한 줄 읽기: 음성 파일이 있으면 파일로, 없거나 재생하지 못하면 브라우저 음성으로 */
async function readLine(line, rate, alive) {
  for (const url of line.audio || []) {
    if (!(await playClip(url, rate ?? db.settings.rate))) return alive() && speakOnce(line.text, { speaker: line.speaker || "W", rate });
    if (!alive()) return;
  }
  if (!line.audio) await speakOnce(line.text, { speaker: line.speaker || "W", rate });
}

/** 지금 소리가 나고 있는지 */
export const isSpeaking = () => !!endClip || (canSpeak() && speechSynthesis.speaking);

let token = 0;
/** 여러 줄을 화자별 목소리로 차례로 읽는다. onLine(i)로 지금 줄을 알린다. 줄에 audio(파일 주소들)가 있으면 그 파일을 재생한다 */
export async function speakLines(lines, { onLine, gap = 450, rate } = {}) {
  stopSpeaking();
  const my = ++token;
  for (let i = 0; i < lines.length; i++) {
    if (my !== token) return false;
    onLine?.(i);
    for (const url of lines[i + 1]?.audio || []) fetch(url).catch(() => {}); // 다음 줄이 끊기지 않게 미리 받는다
    await readLine(lines[i], rate, () => my === token);
    await new Promise((r) => setTimeout(r, gap));
  }
  if (my === token) onLine?.(-1);
  return my === token;
}

export function stopSpeaking() {
  token++;
  endClip?.();
  if (canSpeak()) speechSynthesis.cancel();
}

const Rec = window.SpeechRecognition || window.webkitSpeechRecognition;
export const canListen = () => !!Rec;
export const micAllowed = () => location.hostname === "localhost" || location.hostname === "127.0.0.1" || location.protocol === "https:";

export function listen({ onInterim, onFinal, onEnd }) {
  if (!Rec) { toast("이 브라우저는 음성 입력을 지원하지 않아요 (Chrome·Edge 권장)", "bad"); onEnd?.(); return null; }
  stopSpeaking();
  const rec = new Rec();
  rec.lang = "en-US";
  rec.interimResults = true;
  rec.continuous = false;
  let finalText = "";
  rec.onresult = (e) => {
    let interim = "";
    for (let i = e.resultIndex; i < e.results.length; i++) {
      if (e.results[i].isFinal) finalText += e.results[i][0].transcript;
      else interim += e.results[i][0].transcript;
    }
    onInterim?.(finalText + interim);
  };
  rec.onerror = (e) => {
    if (e.error === "not-allowed") toast("마이크 권한을 허용해 주세요 (주소창 왼쪽 아이콘)", "bad");
    else if (e.error === "no-speech") toast("소리가 들리지 않았어요. 다시 말해 보세요");
    else if (e.error !== "aborted") toast(`음성 인식 오류: ${e.error}`, "bad");
  };
  rec.onend = () => { if (finalText.trim()) onFinal?.(finalText.trim()); onEnd?.(); };
  rec.start();
  return rec;
}
