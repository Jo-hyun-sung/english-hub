// 내장 문제 은행 (Part 6·7, LC Part 1~4, 받아쓰기): 문제의 모양과 고르는 순서
import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { PART6 } from "../../static/js/data/part6.js";
import { PART7 } from "../../static/js/data/part7.js";
import { PART7M, DOC_BREAK } from "../../static/js/data/part7multi.js";
import { LC1, LC2, LC3, LC4 } from "../../static/js/data/listening.js";
import { pickBank, pickDictation, markSeen, BANK_SIZE, fullMock } from "../../static/js/core/bank.js";

const LEVELS = ["basic", "intermediate", "advanced"];
const ALL = { 6: PART6, 7: PART7, "7m": PART7M, lc1: LC1, lc2: LC2, lc3: LC3, lc4: LC4 };
const words = (s) => s.trim().split(/\s+/).length;
const ko = /[가-힣]/;

/** 문장 위치 문제: 보기는 자리 번호라서 섞지 않고, 지문에 자리 네 개가 차례로 있다 */
const SPOTS = ["[1]", "[2]", "[3]", "[4]"];
function checkSpot(q, passage, at) {
  assert.deepEqual(q.choices, SPOTS, at);
  assert.deepEqual(passage.match(/— \[\d\] —/g), SPOTS.map((s) => `— ${s} —`), at);
  const sentence = q.question.match(/"(.+)"$/)[1];
  assert.ok(words(sentence) >= 5 && !passage.includes(sentence), at);
  assert.ok(q.explanation_ko.length >= 15 && ko.test(q.key_word_ko), at);
}

/** 모든 파트에 공통인 문제 모양 */
function checkQuestion(q, at, choices = 4) {
  assert.equal(q.choices.length, choices, at);
  assert.equal(new Set(q.choices.map((c) => c.trim().toLowerCase())).size, choices, at);
  assert.equal(q.answer_index, 0, at); // 원본은 정답이 맨 앞, 낼 때 섞는다
  assert.ok(q.explanation_ko.length >= 15 && ko.test(q.explanation_ko), at);
  assert.doesNotMatch(q.explanation_ko, /\([A-D]\)|[A-D]번|[A-D]는|[첫두세네] ?번째 보기/, at); // 섞으므로 위치를 말하면 안 된다
  assert.ok(q.category && q.key_word && ko.test(q.key_word_ko), at);
}

test("번호는 은행 전체에서 겹치지 않고, 수준마다 한 번에 낼 만큼 있다", () => {
  const ids = Object.values(ALL).flat().map((x) => x.bank);
  assert.equal(new Set(ids).size, ids.length);
  assert.ok(ids.every((id) => typeof id === "string")); // Part 5는 숫자를 쓴다
  const need = { 6: 6, 7: 6, "7m": 4, lc1: 10, lc2: 24, lc3: 6, lc4: 6 };
  for (const [part, list] of Object.entries(ALL)) for (const lv of LEVELS)
    assert.ok(list.filter((x) => x.level === lv).length >= need[part], `${part} ${lv}`);
});

test("Part 6: 빈칸 네 개와 문제 네 개, 문장 삽입은 하나", () => {
  for (const s of PART6) {
    assert.deepEqual([...s.passage.matchAll(/\((\d)\) -------/g)].map((m) => m[1]), ["1", "2", "3", "4"], s.bank);
    assert.ok(words(s.passage) >= 75 && words(s.passage) <= 170, `${s.bank} ${words(s.passage)}`);
    assert.deepEqual(s.questions.map((q) => q.question), [1, 2, 3, 4].map((n) => `Blank (${n})`));
    assert.equal(s.questions.filter((q) => q.category === "문장 삽입").length, 1, s.bank);
    for (const q of s.questions) {
      checkQuestion(q, `${s.bank} ${q.question}`);
      if (q.category === "문장 삽입") assert.ok(q.choices.every((c) => /^[A-Z].*[.?!]$/.test(c) && words(c) >= 4), s.bank);
    }
  }
});

test("Part 7: 지문마다 문제 다섯 개, 동의어 문제의 낱말은 지문에 있다", () => {
  for (const s of PART7) {
    assert.ok(words(s.passage) >= 100 && words(s.passage) <= 230, `${s.bank} ${words(s.passage)}`);
    assert.equal(s.questions.length, 5, s.bank);
    assert.equal(/\[\d\]/.test(s.passage), s.questions.some((q) => q.fixed), s.bank);
    for (const q of s.questions) {
      if (q.fixed) { checkSpot(q, s.passage, s.bank); continue; }
      checkQuestion(q, `${s.bank} ${q.question}`);
      if (q.category === "동의어") assert.ok(s.passage.includes(q.question.match(/"(.+?)"/)[1]), s.bank);
    }
  }
  const spots = PART7.flatMap((s) => s.questions).filter((q) => q.fixed);
  assert.ok(spots.length >= 6 && new Set(spots.map((q) => q.answer_index)).size >= 3);
});

test("문장 위치 문제: 보기를 섞지 않고, 그 문제를 내지 않을 때는 지문에 자리 표시가 없다", () => {
  const seen = new Set();
  for (let i = 0; i < 200; i++) {
    const set = pickBank("7", { count: 2, level: i % 2 ? "intermediate" : "advanced" }), q = set.questions.find((x) => x.fixed);
    assert.equal(/\[\d\]/.test(set.passage), !!q);
    if (!q) assert.doesNotMatch(set.passage, / {2}|— *$/m);
    if (q) assert.deepEqual(q.choices, SPOTS);
    seen.add(!!q);
  }
  assert.equal(seen.size, 2);
});

test("표를 함께 보는 듣기 문제: 보기는 표에 있는 값이고, 표가 채점한 뒤에도 문제에 붙어 있다", () => {
  const qs = [...LC3, ...LC4].flatMap((s) => s.questions).filter((q) => q.graphic);
  assert.ok(qs.length >= 6);
  for (const q of qs) {
    assert.match(q.question, /^Look at the graphic\./);
    assert.ok(q.graphic.title && q.graphic.rows.length >= 5 && q.graphic.rows.every((r) => r.length === q.graphic.rows[0].length), q.question);
    for (const c of q.choices) assert.ok(q.graphic.rows.flat().some((cell) => c.includes(cell)), c);
  }
  for (const s of [...LC3, ...LC4]) for (const q of s.questions) assert.equal(/graphic/i.test(q.question), !!q.graphic, s.bank);
});

test("Part 7 다중 지문: 지문 두세 개, 문제 다섯 개, 지문을 합쳐야 풀리는 문제가 둘 이상", () => {
  const kinds = { 2: 0, 3: 0 };
  for (const s of PART7M) {
    const docs = s.passage.split(DOC_BREAK);
    kinds[docs.length]++;
    assert.ok(docs.every((d) => words(d) >= 35), s.bank);
    assert.ok(words(s.passage) >= 150 && words(s.passage) <= 380, `${s.bank} ${words(s.passage)}`);
    assert.equal(s.questions.length, 5, s.bank);
    assert.ok(s.questions.filter((q) => q.category === "연계").length >= 1, s.bank);
    for (const q of s.questions) {
      checkQuestion(q, `${s.bank} ${q.question}`);
      if (q.category === "동의어") assert.ok(s.passage.includes(q.question.match(/"(.+?)"/)[1]), s.bank);
    }
  }
  assert.deepEqual(kinds, { 2: 6, 3: 6 });
});

test("실전 모의고사: 실제 시험과 같은 200문제, 파트별 문제 수도 같고 겹치지 않는다", () => {
  let seen = [];
  for (let round = 0; round < 3; round++) {
    const parts = fullMock(seen);
    const n = {}, ids = [];
    for (const { part, result } of parts) {
      const units = result.items || result.sets || [result];
      for (const u of units) n[part] = (n[part] || 0) + (u.questions?.length || 1);
      ids.push(...new Set((result.items || (result.sets || [result]).flatMap((s) => s.questions)).map((q) => q.bank)));
    }
    assert.deepEqual(n, { lc1: 6, lc2: 25, lc3: 39, lc4: 30, 5: 30, 6: 16, 7: 29, "7m": 25 });
    assert.equal(new Set(ids).size, ids.length);
    const multi = parts.filter((p) => p.part === "7m").map((p) => p.result.passage.split(DOC_BREAK).length);
    assert.deepEqual(multi, [2, 2, 3, 3, 3]);
    const p5 = parts.find((p) => p.part === "5").result.questions; // 수준을 골고루 섞는다
    if (!round) for (const lv of LEVELS) assert.equal(p5.filter((q) => q.level === lv).length, 10, lv);
    if (round === 1) assert.equal(p5.filter((q) => seen.includes(q.bank)).length, 0); // 안 푼 문제부터
    seen = markSeen(seen, ids);
  }
});

test("LC Part 1·2: 사진 파일이 있고, 보기마다 해석이 있다", () => {
  for (const it of LC1) {
    checkQuestion(it, it.bank);
    assert.ok(existsSync(new URL(`../../${it.photoUrl}`, import.meta.url)), it.photoUrl);
    assert.ok(ko.test(it.scene_ko) && it.choices_ko.length === 4 && it.choices_ko.every((c) => ko.test(c)), it.bank);
  }
  assert.equal(new Set(LC1.map((x) => x.photoUrl)).size, LC1.length);
  for (const it of LC2) {
    checkQuestion(it, it.bank, 3);
    assert.ok(ko.test(it.question_ko) && it.choices_ko.length === 3 && it.choices_ko.every((c) => ko.test(c)), it.bank);
  }
});

test("LC Part 3·4: 해석의 줄과 화자가 대본과 같고, 문제는 세 개", () => {
  for (const s of [...LC3, ...LC4]) {
    assert.ok(ko.test(s.setting_ko), s.bank);
    assert.deepEqual(s.script_ko.split("\n").map((l) => l.split(":")[0]), s.lines.map((l) => l.speaker), s.bank);
    assert.equal(s.questions.length, 3, s.bank);
    s.questions.forEach((q) => checkQuestion(q, `${s.bank} ${q.question}`));
  }
  for (const s of LC3) assert.ok(s.lines.length >= 6 && s.lines.length <= 9 && new Set(s.lines.map((l) => l.speaker)).size >= 2, s.bank);
  for (const s of LC4) assert.ok(s.lines.length >= 4 && s.lines.length <= 7 && new Set(s.lines.map((l) => l.speaker)).size === 1, s.bank);
});

test("가장 긴 보기만 고르는 요령으로는 풀 수 없다", () => {
  const qs = [...PART6, ...PART7, ...PART7M, ...LC3, ...LC4].flatMap((s) => s.questions).concat(LC1, LC2);
  const longest = qs.filter((q) => q.choices.slice(1).every((c) => c.length < q.choices[0].length)).length;
  assert.ok(longest / qs.length < 0.4, `${longest}/${qs.length}`);
});

test("API와 같은 모양으로 고르고, 섞어도 정답과 해석이 따라간다", () => {
  const spots = new Set();
  for (let i = 0; i < 20; i++) for (const lv of LEVELS) {
    const qs = [];
    for (const part of ["lc1", "lc2"]) {
      const { items } = pickBank(part, { count: 3, level: lv });
      assert.equal(items.length, 3);
      for (const it of items) {
        const src = ALL[part].find((x) => x.bank === it.bank);
        it.choices.forEach((c, j) => assert.equal(it.choices_ko[j], src.choices_ko[src.choices.indexOf(c)]));
        assert.equal(it.choices[it.answer_index], src.choices[0]);
        spots.add(it.answer_index);
      }
    }
    for (const part of ["lc3", "lc4"]) {
      const { sets } = pickBank(part, { count: 2, level: lv });
      assert.equal(sets.length, 2);
      sets.forEach((s) => { assert.equal(s.level, lv); qs.push(...s.questions.map((q) => [part, q])); });
    }
    for (const part of ["6", "7"]) {
      const set = pickBank(part, { count: 3, level: lv });
      assert.ok(set.passage && set.questions.length === (part === "6" ? 4 : 3));
      qs.push(...set.questions.map((q) => [part, q]));
    }
    for (const [part, q] of qs) { // 문제마다 세트 번호가 붙어서, 채점할 때 푼 기록에 남는다
      const src = ALL[part].find((x) => x.bank === q.bank).questions.find((x) => x.question === q.question);
      assert.equal(q.choices[q.answer_index], src.choices[src.answer_index]);
      assert.equal(q.level, lv);
    }
  }
  assert.deepEqual([...spots].sort(), [0, 1, 2, 3]);
  for (const list of Object.values(ALL)) for (const s of list) (s.questions || [s]).forEach((q) => assert.ok(q.fixed || q.answer_index === 0)); // 원본은 그대로
  assert.equal(pickBank("5", { count: 5, level: "basic" }).questions.length, 5);
});

test("푼 세트는 뒤로 미루고, 기록이 깨져 있어도 낸다", () => {
  for (const part of ["6", "7", "lc3"]) {
    let seen = [7, 12]; // Part 5 기록과 같은 목록을 쓴다
    const got = [];
    for (let i = 0; i < 3; i++) {
      const r = pickBank(part, { count: 1, level: "advanced", seen });
      const id = (r.sets?.[0] || r.questions[0]).bank;
      got.push(id);
      seen = markSeen(seen, [id]);
    }
    assert.equal(new Set(got).size, 3, part);
  }
  for (const seen of [null, "x", { a: 1 }, ["<b>", null]]) assert.ok(pickBank("lc2", { count: 5, level: "basic", seen }).items.length === 5);
});

test("Part 7은 집중 유형이 있는 지문에서 그 유형을 꼭 내고, 문제는 원래 순서대로", () => {
  for (let i = 0; i < 20; i++) {
    const set = pickBank("7", { count: 2, level: "basic", focus: "동의어" });
    assert.ok(set.questions.some((q) => q.category === "동의어"));
    const order = PART7.find((s) => s.bank === set.questions[0].bank).questions.map((q) => q.question);
    assert.deepEqual(set.questions.map((q) => q.question), order.filter((x) => set.questions.some((q) => q.question === x)));
  }
});

test("받아쓰기는 오늘의 단어 예문을 먼저, 겹치지 않게 낸다", () => {
  const got = pickDictation({ count: 10, level: "basic", words: ["deadline", "attend"] });
  assert.equal(new Set(got.map((s) => s.en)).size, 10);
  assert.ok(got.every((s) => s.en && ko.test(s.ko)));
  assert.ok(got.some((s) => /deadline/.test(s.en)) && got.some((s) => /attend/.test(s.en)));
  assert.equal(pickDictation({ count: 5, level: "advanced" }).length, 5);
});

test("화면에 적는 문제 수는 실제 문제 수와 같다", () => {
  assert.equal(BANK_SIZE.rc, 120 + PART6.length * 4 + (PART7.length + PART7M.length) * 5);
  assert.equal(BANK_SIZE.lc, LC1.length + LC2.length + (LC3.length + LC4.length) * 3);
});
