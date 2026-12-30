// 🎧 문제 은행 듣기의 음성 파일 찾기. 파일은 scripts/build_audio.py가 미리 만들어 static/audio에 넣는다.
// 파일이 없는 줄(AI가 만든 문제, 대본을 고친 뒤 다시 만들지 않은 줄)은 null을 돌려주고, 그때는 브라우저 음성으로 읽는다.
import { AUDIO } from "../data/audio.js";
import { LC1, LC2, LC3, LC4 } from "../data/listening.js";

// 미국·영국 발음을 문제마다 번갈아 쓴다. [남, 여], 같은 성별의 두 번째 화자는 다른 나라 목소리
const MALE = ["am_michael", "bm_george"], FEMALE = ["af_heart", "bf_emma"];

/** 문제 번호와 화자(M/W/M2/W2) → 목소리 이름 */
export function voiceOf(bank, speaker) {
  const n = +(/(\d+)$/.exec(bank)?.[1] || 0);
  const female = speaker.startsWith("W"), second = speaker.endsWith("2") ? 1 : 0;
  return female ? FEMALE[((n >> 1) + second) % 2] : MALE[(n + second) % 2];
}

/** 목소리와 문장으로 정하는 파일 이름 (cyrb53). 대본을 고치면 이름이 달라져서 옛 음성을 읽지 않는다 */
export function clipKey(voice, text) {
  let a = 0xdeadbeef, b = 0x41c6ce57;
  for (const ch of `${voice}|${text}`) {
    const c = ch.codePointAt(0);
    a = Math.imul(a ^ c, 2654435761);
    b = Math.imul(b ^ c, 1597334677);
  }
  a = Math.imul(a ^ (a >>> 16), 2246822507) ^ Math.imul(b ^ (b >>> 13), 3266489909);
  b = Math.imul(b ^ (b >>> 16), 2246822507) ^ Math.imul(a ^ (a >>> 13), 3266489909);
  return (4294967296 * (2097151 & b) + (a >>> 0)).toString(16).padStart(14, "0");
}

/** 한 줄을 읽을 파일 주소들 (letter가 있으면 보기 글자를 먼저). 하나라도 없으면 null */
export function clips(bank, speaker, text, letter = "") {
  if (!bank) return null;
  const voice = voiceOf(String(bank), speaker);
  const keys = [...(letter ? [`${letter}.`] : []), text].map((t) => clipKey(voice, t));
  return keys.every((k) => AUDIO.has(k)) ? keys.map((k) => `static/audio/${k}.mp3`) : null;
}

/** 문제 은행을 읽는 데 필요한 모든 음성: [{ key, voice, text }] (음성 만들기와 검사에 쓴다) */
export function bankClips() {
  const out = new Map();
  const add = (bank, speaker, text) => {
    const voice = voiceOf(bank, speaker), key = clipKey(voice, text);
    out.set(key, { key, voice, text });
  };
  for (const x of LC1) for (const t of [...x.choices, "A.", "B.", "C.", "D."]) add(x.bank, "M", t);
  for (const x of LC2) { add(x.bank, "W", x.question); for (const t of [...x.choices, "A.", "B.", "C."]) add(x.bank, "M", t); }
  for (const s of [...LC3, ...LC4]) for (const l of s.lines) add(s.bank, l.speaker, l.text);
  return [...out.values()];
}
