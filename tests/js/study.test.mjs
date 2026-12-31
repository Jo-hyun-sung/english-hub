// 매일 학습의 규칙: 복습 시간 · 오늘의 코스 · 오답 노트 · 예상 점수 · 내장 사전 · AI 없는 주간 플랜 · 글 가져오기
import { test } from "node:test";
import assert from "node:assert/strict";
import { isDue, opensAt } from "../../static/js/core/srs.js";
import { courseTask } from "../../static/js/core/course.js";
import { pickBank, markSeen } from "../../static/js/core/bank.js";
import { addWrong, uniqueWrong } from "../../static/js/core/wrongnote.js";
import { estSection, predictScore, lastTest } from "../../static/js/core/predict.js";
import { lookupBuiltin } from "../../static/js/core/dictionary.js";
import { basicPlan } from "../../static/js/core/weekplan.js";
import { cleanImported, splitSentences } from "../../static/js/core/textimport.js";
import { PART5 } from "../../static/js/data/part5.js";

const DAY = 86_400_000;
const at = (d, h, m = 0) => new Date(2026, 0, d, h, m).getTime();

test("복습: 어제 밤에 외운 단어는 다음 날 아침부터 나오고, 몇 분 뒤 단어는 그 시각에 나온다", () => {
  const w = { interval: 1, due: at(5, 21) + DAY };
  assert.equal(isDue(w, at(5, 23)), false);
  assert.equal(isDue(w, at(6, 3)), false);
  assert.equal(isDue(w, at(6, 8)), true);
  assert.equal(opensAt(w), at(6, 4));
  assert.equal(isDue({ interval: 0, due: at(5, 21, 10) }, at(5, 21, 5)), false); // '다시'를 누른 단어
  assert.equal(isDue({ interval: 0, due: at(5, 21, 10) }, at(5, 21, 10)), true);
  assert.equal(isDue({ interval: 1, due: at(6, 1) }, at(6, 1)), true); // 새벽 1시에 외운 단어
  assert.equal(isDue({ interval: 1, due: null }, at(6, 1)), true); // 손상된 기록
});

test("오늘의 코스: 날마다 다른 파트가 나오고, 한 파트를 풀고 남은 만큼은 기본 파트로 채운다", () => {
  const dates = Array.from({ length: 20 }, (_, i) => new Date(Date.UTC(2026, 0, 1 + i)).toISOString().slice(0, 10));
  const parts = (s) => new Set(dates.map((date) => courseTask(s, { rc: 5, lc: 3 }, {}, date).part));
  assert.deepEqual([...parts("rc")].sort(), ["5", "6", "7", "7m"]);
  assert.deepEqual([...parts("lc")].sort(), ["lc1", "lc2", "lc3", "lc4"]);
  const day6 = dates.find((date) => courseTask("rc", { rc: 5 }, {}, date).part === "6");
  assert.deepEqual(courseTask("rc", { rc: 10 }, { rc_total: 4, p_6: 4 }, day6), { part: "5", count: 6, target: 10, solved: 4, done: false });
  assert.equal(courseTask("rc", { rc: 5 }, { rc_total: 5 }, day6).done, true);
  const day3 = dates.find((date) => courseTask("lc", { lc: 6 }, {}, date).part === "lc3");
  assert.equal(courseTask("lc", { lc: 6 }, {}, day3).count, 2); // 세트 수
  assert.equal(courseTask("rc", { rc: "<b>" }, { rc_total: "<b>" }, day6).target, 5); // 손댄 기록
});

test("오늘의 코스: 고른 수준을 다 풀면 다른 수준의 안 푼 문제로 넘어간다", () => {
  let seen = [];
  for (let i = 0; i < PART5.length / 5; i++) {
    const { questions } = pickBank("5", { count: 5, level: "intermediate", seen, wide: true });
    if (i < 5) assert.ok(questions.every((q) => q.level === "intermediate"));
    seen = markSeen(seen, questions.map((q) => q.bank));
  }
  assert.equal(new Set(seen).size, PART5.length);
  assert.equal(pickBank("5", { count: 5, level: "basic", seen, wide: true }).questions.length, 5);
});

test("오답 노트: 같은 문제를 또 틀리면 하나로 합친다", () => {
  const q = { bank: "7-1", question: "What is the purpose?", passage: "Dear all" };
  let list = addWrong([], { ...q, id: "a", hits: 1 });
  list = addWrong(list, { ...q, question: "Who wrote it?", id: "b" });
  list = addWrong(list, { ...q, id: "c" });
  assert.deepEqual(list.map((w) => w.id), ["c", "b"]);
  assert.deepEqual(addWrong([{ question: "Blank (1)", passage: "A", id: "x" }], { question: "Blank (1)", passage: "B", id: "y" }).map((w) => w.id), ["y", "x"]);
  assert.deepEqual(uniqueWrong([{ ...q, id: 1 }, { ...q, id: 2 }, { question: "Z", id: 3 }]).map((w) => w.id), [1, 3]);
  assert.equal(addWrong(Array.from({ length: 400 }, (_, i) => ({ question: `Q${i}` })), { question: "new" }).length, 400);
});

const parts = { "LC Part 2": { ok: 0, n: 100 }, "RC Part 5": { ok: 0, n: 100 } };
const mock = (acc, date, extra = {}) => ({ date, level: "mixed", lc: estSection(acc, "mixed"), rc: estSection(acc, "mixed"), parts, ...extra });
const answers = (n, ok, o = {}) => ["lc", "rc"].flatMap((s) => Array.from({ length: n }, (_, i) => ({ s, ok: i % 100 < ok * 100 ? 1 : 0, lv: "intermediate", t: i, ...o })));

test("예상 점수: 실전 모의고사를 다 맞히면 990점이고, 정답률이 오르면 점수도 오른다", () => {
  assert.equal(estSection(1, "mixed"), 495);
  assert.equal(estSection(0, "mixed"), 5);
  let prev = 0;
  for (let acc = 0; acc <= 1.001; acc += 0.05) { const s = estSection(acc, "mixed"); assert.ok(s >= prev, acc); prev = s; }
});

test("예상 점수: 모의고사 직후 홈의 점수가 결과 화면과 같다", () => {
  const now = Date.now();
  for (const acc of [0.3, 0.6, 1]) {
    const t = mock(acc, now);
    const before = answers(60, 0.9), during = answers(100, acc, { x: now });
    const p = predictScore([...before, ...during], t, now);
    assert.equal(p.total, t.lc + t.rc, acc);
  }
});

test("예상 점수: 시험 뒤에 맞힌 쉬운 문제가 점수를 떨어뜨리지 않고, 새 기록이 쌓이면 시험의 비중이 준다", () => {
  const now = Date.now(), t = mock(1, now);
  assert.equal(predictScore([...answers(100, 1, { x: now }), ...answers(20, 1, { lv: "basic" })], t, now).total, 990);
  const later = (n) => predictScore(answers(n, 0, { t: now + 1 }), t, now).total;
  const few = later(5), many = later(60);
  assert.ok(many < few - 200, `${few} → ${many}`);
});

test("예상 점수: 절반도 안 풀고 낸 시험은 쓰지 않는다", () => {
  const a = mock(0.7, 1), b = mock(0.1, 2, { partial: true });
  assert.equal(lastTest([a, b]), a);
  assert.equal(lastTest([b]), null);
  assert.equal(lastTest([]), null);
});

test("내장 사전: 필수 단어와 문제의 핵심 단어를 찾고, 모양이 바뀐 단어도 알아본다", () => {
  assert.match(lookupBuiltin("Deadlines").meaning_ko, /마감/);
  assert.equal(lookupBuiltin("submitted").word, "submit");
  const q = PART5.find((x) => /^[a-z]+$/.test(x.key_word) && x.key_word_ko);
  assert.ok(lookupBuiltin(q.key_word).meaning_ko);
  assert.equal(lookupBuiltin("zzzz"), null);
  assert.equal(lookupBuiltin("__proto__"), null);
});

test("AI 없는 주간 플랜: 7일 모두 할 일이 있고, 약한 유형과 모든 파트가 들어간다", () => {
  const kinds = new Set(["words", "review", "grammar", "rc", "lc", "dictation"]);
  for (const weak of [[], [{ name: "전치사", accuracy: 30, total: 9 }, { name: "의문사", accuracy: 20, total: 5 }]]) {
    const p = basicPlan({ weak, words_due: 3, grammar_done: 2, grammar_total: 18, rc_accuracy: 50, lc_accuracy: null });
    assert.equal(p.days.length, 7);
    const tasks = p.days.flatMap((d) => d.tasks);
    assert.ok(p.days.every((d) => d.day_ko && d.tasks.length >= 3) && tasks.every((t) => kinds.has(t.kind) && t.label_ko));
    assert.deepEqual([...new Set(tasks.filter((t) => t.kind === "rc").map((t) => t.part))].sort(), ["5", "6", "7", "7m"]);
    assert.deepEqual([...new Set(tasks.filter((t) => t.kind === "lc").map((t) => t.part))].sort(), ["1", "2", "3", "4"]);
    assert.ok(p.headline_ko && p.focus.length && p.focus.every((f) => f.title_ko && f.why_ko));
    assert.equal(tasks.some((t) => t.focus === "전치사"), weak.length > 0);
    assert.ok(!tasks.some((t) => t.focus === "의문사")); // 듣기 유형은 Part 5의 집중 유형이 될 수 없다
  }
});

test("글 가져오기: HTML 기호를 글자로 바꾸고, Mr. 같은 줄임말에서 문장을 자르지 않는다", () => {
  assert.equal(cleanImported("Tom &amp; Jane said &quot;yes&quot; &#39;now&#39; &amp;quot;ok&amp;quot; &lt;3 5&nbsp;p.m."), `Tom & Jane said "yes" 'now' "ok" <3 5 p.m.`);
  assert.deepEqual(splitSentences("Mr. Lee met Dr. Han and Ms. Park. They left at 5 p.m. The room was empty."),
    ["Mr. Lee met Dr. Han and Ms. Park.", "They left at 5 p.m.", "The room was empty."]);
  assert.deepEqual(splitSentences("See No. 5 on Jan. 12. It works."), ["See No. 5 on Jan. 12.", "It works."]);
  assert.deepEqual(splitSentences("I said no. 5 people left."), ["I said no.", "5 people left."]);
});
