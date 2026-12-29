// 프론트엔드 순수 로직 단위 테스트: node --test tests/js
import { test } from "node:test";
import assert from "node:assert/strict";
import { diffWords, normWords } from "../../static/js/core/textdiff.js";
import { schedule, intervalLabel } from "../../static/js/core/srs.js";

const DAY = 86_400_000;

test("normWords: 대소문자·문장부호·숫자를 정리한다", () => {
  assert.deepEqual(normWords("It's 3 o'clock, OK?"), ["it's", "three", "o'clock", "ok"]);
  assert.deepEqual(normWords("  "), []);
  assert.deepEqual(normWords("Room 404"), ["room", "404"]); // 20보다 큰 숫자는 그대로
});

test("diffWords: 완벽히 같으면 100점", () => {
  const r = diffWords("The meeting was moved to Friday.", "the meeting was moved to friday");
  assert.equal(r.score, 100);
  assert.ok(r.parts.every((p) => p.t === "ok"));
});

test("diffWords: 빠진 단어와 잘못 쓴 단어를 구분한다", () => {
  const r = diffWords("I would like an iced americano", "I like a iced americano");
  assert.deepEqual(r.parts.filter((p) => p.t === "miss").map((p) => p.w), ["would", "an"]);
  assert.deepEqual(r.parts.filter((p) => p.t === "extra").map((p) => p.w), ["a"]);
  assert.equal(r.score, Math.round((4 / 6) * 100));
});

test("diffWords: 음성 인식의 숫자 표기 차이는 맞은 것으로 본다", () => {
  assert.equal(diffWords("I have two tickets", "I have 2 tickets").score, 100);
});

test("diffWords: 빈 정답은 0점", () => {
  assert.equal(diffWords("", "anything").score, 0);
});

test("schedule: 모름(q<3)이면 1분 뒤 다시, 반복 횟수 초기화", () => {
  const w = { reps: 4, interval: 20, ease: 2.5 };
  const s = schedule(w, 1);
  assert.equal(s.reps, 0);
  assert.equal(s.interval, 0);
  assert.equal(intervalLabel(s), "1분");
  assert.ok(s.due - Date.now() <= 60_000 + 50);
});

test("schedule: 맞히면 1일 → 3일 → 간격 × ease로 늘어난다", () => {
  let w = { reps: 0, interval: 0, ease: 2.5 };
  w = { ...w, ...schedule(w, 4) };
  assert.equal(w.interval, 1);
  w = { ...w, ...schedule(w, 4) };
  assert.equal(w.interval, 3);
  const before = w.interval * w.ease;
  w = { ...w, ...schedule(w, 4) };
  assert.equal(w.interval, Math.round(before));
  assert.ok(Math.abs(w.due - (Date.now() + w.interval * DAY)) < 1000);
});

test("schedule: '쉬움'(5)은 간격을 더 늘리고, ease는 1.3 아래로 내려가지 않는다", () => {
  const w = { reps: 0, interval: 0, ease: 2.5 };
  assert.ok(schedule(w, 5).interval > schedule(w, 4).interval);
  let hard = { reps: 2, interval: 3, ease: 1.35 };
  for (let i = 0; i < 5; i++) hard = { ...hard, ...schedule(hard, 3) };
  assert.ok(hard.ease >= 1.3);
});

test("LC 속도 자동 조절: 8문제 이상에서 85%↑ 빠르게, 40%↓ 느리게, 0.8~1.2 범위", async () => {
  const { nextRate } = await import("../../static/js/views/questions.js");
  assert.equal(nextRate(1, [1, 1, 1, 1, 1, 1, 1]), 1); // 7문제는 판단 안 함
  assert.equal(nextRate(1, [1, 1, 1, 1, 1, 1, 1, 1, 1, 0]), 1.1);
  assert.equal(nextRate(1, [0, 0, 0, 0, 0, 1, 1, 1]), 0.9);
  assert.equal(nextRate(1, [1, 0, 1, 0, 1, 0, 1, 1]), 1);
  assert.equal(nextRate(1.2, Array(10).fill(1)), 1.2);
  assert.equal(nextRate(0.8, Array(10).fill(0)), 0.8);
});

test("오답 단어 예문: 빈칸을 정답으로 채우고 [듣기] 표시를 뗀다", async () => {
  const { exampleFromQuestion } = await import("../../static/js/core/srs.js");
  assert.equal(exampleFromQuestion({ question: "The meeting was ------- until Friday.", choices: ["postpone", "postponed"], answer_index: 1 }),
    "The meeting was postponed until Friday.");
  assert.equal(exampleFromQuestion({ question: "[듣기] Where is the report?", choices: [], answer_index: 0 }), "Where is the report?");
});

test("문법 레슨 데이터: id 유일, 확인 문제 정답 번호·써 보기·단계가 올바르다", async () => {
  const { LESSONS, STAGES } = await import("../../static/js/data/grammar.js");
  const stages = new Set(STAGES.map((s) => s[0]));
  assert.equal(new Set(LESSONS.map((l) => l.id)).size, LESSONS.length);
  for (const l of LESSONS) {
    assert.ok(stages.has(l.stage), l.id);
    assert.ok(l.points.length >= 2 && l.write.length === 3 && l.quiz.length === 4, l.id);
    for (const [q, choices, ans] of l.quiz) assert.ok(choices.length === 4 && ans >= 0 && ans < 4, `${l.id}: ${q}`);
    for (const [en] of l.points.flatMap((p) => p.ex)) assert.equal((en.match(/\*\*/g) || []).length % 2, 0, `${l.id}: ${en}`);
    assert.ok(l.read.chunks.length >= 2 && l.focus && l.keys.length, l.id);
  }
});

test("matchLesson: 다른 화면의 문법 설명에서 알맞은 레슨을 찾는다", async () => {
  const { matchLesson } = await import("../../static/js/data/grammar.js");
  const id = (t) => matchLesson(t)?.id ?? null;
  assert.equal(id("관계대명사 who가 앞의 사람 명사를 꾸며요"), "relative");
  assert.equal(id("동명사: enjoy 뒤에는 -ing"), "toing");
  assert.equal(id("현재완료 (have p.p.)"), "perfect");
  assert.equal(id("동사 시제"), "tense");
  assert.equal(id("품사(형용사/부사 자리)"), "adjadv");
  assert.equal(id("수동태 be + p.p."), "passive");
  assert.equal(id("소유격 대명사"), "pronoun");
  assert.equal(id("어휘 선택"), null);
});

test("내장 토익 단어: 주제 12개 × 20단어, 빈칸 없음, 수준 1~3", async () => {
  const { THEMES, ALL_WORDS } = await import("../../static/js/data/words.js");
  assert.equal(THEMES.length, 12);
  for (const [id, name, , list] of THEMES) {
    assert.equal(list.length, 20, id);
    for (const w of list) {
      assert.equal(w.length, 6, `${id}: ${w[0]}`);
      assert.ok(w.slice(0, 5).every((x) => typeof x === "string" && x.trim()), `${name}: ${w[0]}`);
      assert.ok([1, 2, 3].includes(w[5]), w[0]);
    }
    assert.equal(new Set(list.map((w) => w[0])).size, 20, `${id} 안에서 중복`);
  }
  assert.equal(ALL_WORDS.length, 240);
});

test("pickBuiltinWords: 이미 아는 단어는 빼고, 겹치는 단어는 한 번만, 수준 우선", async () => {
  const { pickBuiltinWords, themeWords } = await import("../../static/js/data/words.js");
  const got = pickBuiltinWords(30, { level: "basic", exclude: ["meeting", "Budget"] });
  const words = got.map((w) => w.word.toLowerCase());
  assert.equal(got.length, 30);
  assert.equal(new Set(words).size, 30);
  assert.ok(!words.includes("meeting") && !words.includes("budget"));
  assert.ok(got.every((w) => w.meaning_ko && w.example_en && !("level" in w)));
  const office = themeWords("office").map((w) => w.word);
  const fromTheme = pickBuiltinWords(50, { theme: "office", exclude: office.slice(0, 18) });
  assert.deepEqual(fromTheme.map((w) => w.word).sort(), office.slice(18).sort());
});
