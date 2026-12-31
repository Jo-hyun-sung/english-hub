// 내장 Part 5 문제 은행: 문제의 모양과 고르는 순서
import { test } from "node:test";
import assert from "node:assert/strict";
import { PART5 } from "../../static/js/data/part5.js";
import { matchLesson } from "../../static/js/data/grammar.js";
import { pickPart5, markSeen } from "../../static/js/core/bank.js";

const BLANK = "-------";

test("120문제 모두 형식이 맞고, 어휘 문제도 넉넉하다", () => {
  assert.equal(PART5.length, 120);
  assert.equal(new Set(PART5.map((q) => q.question)).size, 120);
  assert.ok(PART5.filter((q) => q.category === "어휘").length >= 25);
  for (const q of PART5) {
    const at = `${q.bank}번: ${q.question}`;
    assert.equal(q.question.split(BLANK).length, 2, at); // 빈칸은 하나
    assert.match(q.question, /[.?]$/, at);
    assert.equal(q.choices.length, 4, at);
    assert.equal(new Set(q.choices.map((c) => c.trim().toLowerCase())).size, 4, at);
    assert.equal(q.answer_index, 0, at);
    assert.ok(q.explanation_ko.length >= 15 && /[가-힣]/.test(q.explanation_ko), at);
    assert.doesNotMatch(q.explanation_ko, /\([A-D]\)|[A-D]번|첫 번째 보기/, at); // 보기를 섞으므로 위치를 말하면 안 된다
    assert.ok(q.key_word && /[가-힣]/.test(q.key_word_ko), at);
    // 문장 맨 앞 빈칸의 보기만 대문자로 시작한다
    if (q.question.startsWith(BLANK)) assert.ok(q.choices.every((c) => /^[A-Z]/.test(c)), at);
    else assert.ok(q.choices.every((c) => /^[a-z]/.test(c)), at);
  }
});

test("수준마다 25문제 이상이고, 어휘 말고는 모두 문법 레슨으로 이어진다", () => {
  for (const lv of ["basic", "intermediate", "advanced"]) assert.ok(PART5.filter((q) => q.level === lv).length >= 25, lv);
  for (const c of new Set(PART5.map((q) => q.category))) assert.equal(!!matchLesson(c), c !== "어휘", c);
});

test("보기를 섞어도 정답 번호가 정답을 가리킨다", () => {
  const spots = new Set();
  for (let i = 0; i < 30; i++) for (const q of pickPart5({ count: 10, level: "basic" })) {
    assert.equal(q.choices[q.answer_index], PART5[q.bank - 1].choices[0]);
    spots.add(q.answer_index);
  }
  assert.deepEqual([...spots].sort(), [0, 1, 2, 3]);
  assert.equal(PART5.every((q) => q.answer_index === 0), true); // 원본은 그대로
});

test("고른 수준의 안 푼 문제부터, 다 풀면 오래전에 푼 문제부터 낸다", () => {
  let seen = [];
  const got = [];
  for (let i = 0; i < 3; i++) {
    const set = pickPart5({ count: 10, level: "basic", seen });
    got.push(...set.map((q) => q.bank));
    seen = markSeen(seen, set.map((q) => q.bank));
  }
  assert.equal(new Set(got).size, 30);
  assert.ok(got.every((n) => PART5[n - 1].level === "basic"));
  const all = PART5.filter((q) => q.level === "basic").map((q) => q.bank);
  const again = pickPart5({ count: 3, level: "basic", seen: all }).map((q) => q.bank).sort((a, b) => a - b);
  assert.deepEqual(again, all.slice(0, 3));
});

test("집중 유형을 고르면 그 유형부터, 모자라면 다른 문제로 채운다", () => {
  assert.ok(pickPart5({ count: 10, level: "basic", focus: "전치사" }).every((q) => q.category === "전치사"));
  assert.ok(pickPart5({ count: 5, level: "basic", focus: "관계대명사" }).every((q) => q.category === "관계사")); // 같은 레슨이면 같은 유형
  const few = pickPart5({ count: 10, level: "basic", focus: "비교" });
  assert.equal(few.length, 10);
  assert.equal(few.filter((q) => q.category === "비교").length, 5);
  assert.equal(pickPart5({ count: 5, level: "basic", focus: "없는 유형" }).length, 5);
});

test("푼 기록이 깨져 있어도 문제를 낸다", () => {
  for (const seen of [null, "x", { a: 1 }, ["<b>", null, 999]]) assert.equal(pickPart5({ count: 5, level: "advanced", seen }).length, 5);
  assert.deepEqual(markSeen("x", [3, 4]), [3, 4]);
  assert.deepEqual(markSeen([1, 2, 3], [2]), [1, 3, 2]);
});
