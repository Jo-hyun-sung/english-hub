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

let token = 0;
/** 여러 줄을 화자별 목소리로 차례로 읽는다. onLine(i)로 지금 줄을 알린다 */
export async function speakLines(lines, { onLine, gap = 450, rate } = {}) {
  stopSpeaking();
  const my = ++token;
  for (let i = 0; i < lines.length; i++) {
    if (my !== token) return false;
    onLine?.(i);
    await speakOnce(lines[i].text, { speaker: lines[i].speaker || "W", rate });
    await new Promise((r) => setTimeout(r, gap));
  }
  if (my === token) onLine?.(-1);
  return my === token;
}

export function stopSpeaking() {
  token++;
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
