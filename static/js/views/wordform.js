// 단어 찾기와 직접 입력: 단어장 · 단어 팝업이 함께 쓴다. AI가 없으면 앱에 들어 있는 단어에서 찾고, 거기에도 없으면 직접 적는다
import { api, aiStatus } from "../core/api.js";
import { lookupBuiltin } from "../core/dictionary.js";
import { formDialog } from "../core/ui.js";
import { addWord, hasWord } from "../core/srs.js";

/** 단어 정보. 찾지 못하면 null (AI가 연결됐는데 오류가 났고 앱에도 없는 단어면 그 오류를 던진다) */
export async function findWord(word, context = "") {
  if (!(await aiStatus()).ready) return lookupBuiltin(word);
  try { return await api("/api/word", { word, context }); }
  catch (e) {
    const found = lookupBuiltin(word);
    if (found) return found;
    throw e;
  }
}

export const wordFields = (w) => [
  { name: "word", label: "단어", value: w.word || "", required: true },
  { name: "meaning_ko", label: "뜻", value: w.meaning_ko || "", required: true, maxLength: 200 },
  { name: "part_of_speech", label: "품사", value: w.part_of_speech || "", maxLength: 40 },
  { name: "example_en", label: "영어 예문", value: w.example_en || "", multiline: true },
  { name: "example_ko", label: "예문 해석", value: w.example_ko || "", multiline: true },
];

/** 단어를 직접 적어 넣는 창. 넣었으면 true */
export const addByHand = (word = "") => formDialog({
  title: "단어 직접 입력",
  fields: wordFields({ word }),
  ok: "추가",
  onSubmit: (values) => {
    const info = Object.fromEntries(Object.entries(values).map(([k, v]) => [k, v.trim()]));
    if (!info.word || !info.meaning_ko) return "단어와 뜻은 비워 둘 수 없어요";
    if (hasWord(info.word)) return `'${info.word}'은(는) 이미 단어장에 있어요`;
    addWord(info);
    return "";
  },
});
