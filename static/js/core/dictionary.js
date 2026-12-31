// 📖 앱에 들어 있는 단어로 뜻 찾기 (AI 없이): 토익 필수 단어와 문제 은행의 핵심 단어
import { ALL_WORDS } from "../data/words.js";
import { PART5 } from "../data/part5.js";
import { PART6 } from "../data/part6.js";
import { PART7 } from "../data/part7.js";
import { PART7M } from "../data/part7multi.js";
import { LC1, LC2, LC3, LC4 } from "../data/listening.js";
import { matchMine } from "./textimport.js";
import { exampleFromQuestion } from "./srs.js";

let index = null;
function build() {
  index = new Map();
  const add = (w) => { const k = w.word.toLowerCase(); if (!index.has(k)) index.set(k, w); };
  for (const { word, part_of_speech, meaning_ko, example_en, example_ko, source } of ALL_WORDS) add({ word, part_of_speech, meaning_ko, example_en, example_ko, source });
  const fromQuestion = (q, example_en = "") => add({ word: q.key_word, part_of_speech: "", meaning_ko: q.key_word_ko, example_en, example_ko: "", source: "토익 문제" });
  for (const q of PART5) fromQuestion(q, exampleFromQuestion(q));
  for (const s of [...PART6, ...PART7, ...PART7M, ...LC3, ...LC4]) for (const q of s.questions) fromQuestion(q);
  for (const q of [...LC1, ...LC2]) fromQuestion(q);
}

/** 단어 정보(단어장에 넣는 모양) 또는 null. 복수형 · 과거형 · -ing는 원래 단어로 찾는다 */
export function lookupBuiltin(raw) {
  if (!index) build();
  const key = String(raw || "").trim().toLowerCase();
  const found = index.get(key) || index.get(key.includes(" ") ? "" : matchMine(key, index));
  return found ? { ...found } : null;
}
