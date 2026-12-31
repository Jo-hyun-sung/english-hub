// 📥 가져온 글 정리: 유튜브 자막의 시간 표시·[음악] 같은 표시를 지우고 문장으로 나눈다 (순수 함수)

export const MAX_IMPORT = 8000;

const ENTITY = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " ", ldquo: "“", rdquo: "”", lsquo: "‘", rsquo: "’", hellip: "…", mdash: "—", ndash: "–" };
/** 복사한 글에 섞인 &quot; 같은 HTML 기호를 글자로 바꾼다 (자막은 &amp;quot;처럼 두 번 바뀐 것도 있다) */
const decode = (s) => s.replace(/&amp;/gi, "&").replace(/&(#x[\da-f]{1,6}|#\d{1,7}|[a-z]+);/gi, (all, name) => {
  if (name[0] !== "#") return ENTITY[name.toLowerCase()] ?? all;
  const code = /^#x/i.test(name) ? parseInt(name.slice(2), 16) : +name.slice(1);
  return code >= 32 && code <= 0x10ffff ? String.fromCodePoint(code) : all;
});

/** 유튜브 '스크립트 표시'에서 복사한 글, 자막 파일(SRT/VTT), 기사 본문을 읽기 좋은 문단으로 정리한다 */
export function cleanImported(raw) {
  const lines = String(raw || "")
    .replace(/\r/g, "")
    .replace(/^WEBVTT.*$/m, "")
    .split("\n")
    .map((l) => l.trim())
    .filter((l) => l
      && !/^\d+$/.test(l)                                                      // SRT 번호
      && !/^\d{1,2}:\d{2}(:\d{2})?([.,]\d+)?(\s*-->\s*\d{1,2}:\d{2}(:\d{2})?([.,]\d+)?)?(\s.*)?$/.test(l.replace(/(^|\s)(align|position|line):\S+/g, "").trim()) // 시간 표시 줄
      && !/^\d+\s*(초|분|시간|seconds?|minutes?|hours?)(\s*\d+\s*(초|분|seconds?|minutes?))*$/i.test(l)) // "1분 5초" (스크린 리더용 시간)
    .map((l) => l
      .replace(/^\d{1,2}:\d{2}(:\d{2})?\s+/, "")                               // 줄 앞 시간
      .replace(/<[^>]+>/g, "")                                                 // VTT 태그
      .replace(/\[(music|applause|laughter|음악|박수|웃음)[^\]]*\]|\((music|applause|laughter)\)|♪+/gi, "")
      .replace(/^>>\s*/, "")
      .trim())
    .filter(Boolean);
  // 자막은 한 줄씩 끊겨 있으므로 이어 붙이고, 빈 줄로 구분된 문단은 유지하지 않는다
  return decode(lines.join(" ")).replace(/\s+([,.!?;:])/g, "$1").replace(/\s{2,}/g, " ").trim().slice(0, MAX_IMPORT);
}

// 마침표가 있어도 문장이 끝난 것이 아닌 줄임말: 호칭은 늘, No.와 달 이름은 숫자가 이어질 때만
const TITLE = /(^|[\s("'“‘])(Mr|Mrs|Ms|Dr|Prof|St|Gen|Gov|Sen|Rep|Capt|Lt|Sgt|Rev|vs)\.$/;
const BEFORE_NUMBER = /(^|[\s("'“‘])(No|Nos|Fig|Vol|Jan|Feb|Mar|Apr|Jun|Jul|Aug|Sept?|Oct|Nov|Dec)\.$/;

/** 문장 나누기. 마침표가 거의 없는 자동 자막은 18단어 정도씩 끊는다 */
export function splitSentences(text) {
  const parts = String(text || "")
    .split(/(?<=[.!?]["'”’)]?)\s+(?=["'“‘(]?[A-Z0-9])/)
    .map((s) => s.trim())
    .filter(Boolean)
    .reduce((list, s) => {
      const prev = list.at(-1);
      if (prev && (TITLE.test(prev) || (BEFORE_NUMBER.test(prev) && /^\d/.test(s)))) list[list.length - 1] = `${prev} ${s}`;
      else list.push(s);
      return list;
    }, []);
  const out = [];
  for (const p of parts) {
    const words = p.split(/\s+/);
    if (words.length <= 40) { out.push(p); continue; }
    for (let i = 0; i < words.length; i += 18) {
      const chunk = words.slice(i, i + 18);
      if (words.length - (i + 18) < 6 && words.length - (i + 18) > 0) { chunk.push(...words.slice(i + 18)); out.push(chunk.join(" ")); break; }
      out.push(chunk.join(" "));
    }
  }
  return out;
}

/** 글 제목이 없으면 첫 문장 앞부분으로 */
export const autoTitle = (text) => {
  const first = splitSentences(text)[0] || "가져온 글";
  return first.length > 48 ? `${first.slice(0, 46).trim()}…` : first;
};

const norm = (w) => w.toLowerCase().replace(/^[^a-z]+|[^a-z]+$/g, "");
/** 단어장과 비교: 글에 나오는 내 단어 (복수형·과거형 정도는 같은 단어로 본다) */
export function knownIn(text, myWords) {
  const mine = new Set(myWords.map((w) => w.toLowerCase().trim()).filter((w) => !w.includes(" ")));
  const phrases = myWords.map((w) => w.toLowerCase().trim()).filter((w) => w.includes(" "));
  const lower = text.toLowerCase();
  const found = new Set(phrases.filter((p) => lower.includes(p)));
  for (const raw of text.split(/\s+/)) {
    const base = matchMine(raw, mine);
    if (base) found.add(base);
  }
  return [...found];
}

/** 글의 한 단어가 내 단어(Set, 소문자)와 같은 단어면 그 단어를 돌려준다 (복수형·과거형·-ing 허용) */
export function matchMine(raw, mine) {
  const w = norm(raw).replace(/[’']s$/, "");
  if (!w) return null;
  return [w, w.replace(/s$/, ""), w.replace(/es$/, ""), w.replace(/ies$/, "y"), w.replace(/ied$/, "y"), w.replace(/ed$/, ""), w.replace(/d$/, ""), w.replace(/ing$/, ""), w.replace(/ing$/, "e"), w.replace(/([b-df-hj-np-tv-z])\1(ing|ed)$/, "$1")]
    .find((x) => mine.has(x)) || null;
}

/** 단어 수 */
export const wordCount = (text) => (String(text).match(/[A-Za-z][A-Za-z'’-]*/g) || []).length;
