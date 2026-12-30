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

test("예상 점수: 기록이 적으면 안 내고, 시험 기록이 있으면 바로 낸다", async () => {
  const { predictScore, MIN_ANSWERS } = await import("../../static/js/core/predict.js");
  const few = Array.from({ length: MIN_ANSWERS - 1 }, () => ({ s: "rc", ok: 1, lv: "intermediate" }));
  const p = predictScore(few, null);
  assert.equal(p.ready, false);
  assert.equal(p.rc.need, 1);
  const withTest = predictScore([], { lc: 300, rc: 250, date: Date.now() });
  assert.equal(withTest.ready, true);
  assert.equal(withTest.total, 550);
});

test("예상 점수: 최근 문제를 더 크게 반영하고, 쉬운 난이도는 낮게 본다", async () => {
  const { predictSection } = await import("../../static/js/core/predict.js");
  const mk = (oks, lv = "intermediate") => oks.map((ok) => ({ s: "lc", ok, lv }));
  const improving = predictSection(mk([...Array(30).fill(0), ...Array(30).fill(1)]), "lc", null);
  const declining = predictSection(mk([...Array(30).fill(1), ...Array(30).fill(0)]), "lc", null);
  assert.ok(improving.score > declining.score + 100, `${improving.score} vs ${declining.score}`);
  const basic = predictSection(mk(Array(40).fill(1), "basic"), "lc", null);
  const adv = predictSection(mk(Array(40).fill(1), "advanced"), "lc", null);
  assert.ok(adv.score > basic.score);
  assert.ok(basic.lo <= basic.score && basic.score <= basic.hi);
  // 많이 풀수록 범위가 좁아진다
  const wide = predictSection(mk([1, 0, 1, 0, 1, 0]), "lc", null);
  const narrow = predictSection(mk(Array(30).fill(0).map((_, i) => i % 2)), "lc", null);
  assert.ok(narrow.hi - narrow.lo < wide.hi - wide.lo);
});

test("가져온 자막 정리: 시간 표시 · [음악] · SRT 번호를 지우고 문장으로 나눈다", async () => {
  const { cleanImported, splitSentences, knownIn, matchMine } = await import("../../static/js/core/textimport.js");
  const yt = "0:01\nHey everyone, welcome back.\n0:04\n[Music]\nToday we're talking about budgets.\n1:02:03\nLet's get started!";
  assert.equal(cleanImported(yt), "Hey everyone, welcome back. Today we're talking about budgets. Let's get started!");
  const srt = "1\n00:00:01,000 --> 00:00:03,500\nThe meeting was postponed.\n\n2\n00:00:04,000 --> 00:00:06,000\n<i>It will resume</i> on Monday.";
  assert.equal(cleanImported(srt), "The meeting was postponed. It will resume on Monday.");
  assert.deepEqual(splitSentences("Hi there. Is it 5 p.m.? \"Yes,\" she said. OK!"), ["Hi there.", "Is it 5 p.m.?", "\"Yes,\" she said.", "OK!"]);
  const auto = Array.from({ length: 50 }, (_, i) => `w${i}`).join(" ");
  const chunks = splitSentences(auto);
  assert.ok(chunks.length >= 2 && chunks.every((c) => c.split(" ").length <= 24));
  assert.equal(chunks.join(" "), auto);
  assert.deepEqual(knownIn("The budgets were approved, and shipping delayed.", ["budget", "approve", "ship", "delay", "format"]).sort(), ["approve", "budget", "delay", "ship"]);
  assert.equal(matchMine("formats", new Set(["form"])), null);
  assert.equal(matchMine("company’s", new Set(["company"])), "company");
});

test("schedule: '어려움'은 항상 '알맞음'보다 먼저 다시 나온다", () => {
  for (const w of [{ reps: 0, interval: 0, ease: 2.5 }, { reps: 1, interval: 1, ease: 2.5 }, { reps: 2, interval: 3, ease: 2.5 },
    { reps: 3, interval: 8, ease: 2.5 }, { reps: 5, interval: 3, ease: 1.3 }, { reps: 9, interval: 60, ease: 1.3 }]) {
    const [again, hard, good, easy] = [0, 3, 4, 5].map((q) => schedule(w, q));
    assert.ok(again.due < hard.due && hard.due < good.due && good.due < easy.due, JSON.stringify([w, hard.interval, good.interval, easy.interval]));
  }
  assert.equal(intervalLabel(schedule({ reps: 0, interval: 0, ease: 2.5 }, 3)), "10분");
});

test("시험 점수: 같은 정답률이면 쉬운 난이도가 더 낮고, 기초 만점은 990점이 아니다", async () => {
  const { estSection } = await import("../../static/js/core/predict.js");
  assert.ok(estSection(0.8, "basic") < estSection(0.8, "intermediate") && estSection(0.8, "intermediate") < estSection(0.8, "advanced"));
  assert.ok(estSection(1, "basic") * 2 < 900);
  assert.equal(estSection(1, "advanced"), 495);
  assert.ok(estSection(0.8, "basic") < estSection(0.8, "mixed") && estSection(0.8, "mixed") < estSection(0.8, "advanced"));
  assert.equal(estSection(0, "basic"), 5);
});

test("오답 노트: 다른 날 두 번 연속 맞혀야 빠지고, 틀리면 처음부터", async () => {
  const { gradeWrong, isReady } = await import("../../static/js/core/wrongnote.js");
  const now = new Date(2026, 0, 5, 21, 0).getTime(), tomorrow = new Date(2026, 0, 6, 0, 0).getTime();
  const w = {};
  assert.ok(isReady(w, now)); // 예전 기록(hits·next 없음)은 바로 풀 수 있다
  assert.equal(gradeWrong(w, true, now), false);
  assert.ok(!isReady(w, now) && isReady(w, tomorrow));
  assert.equal(gradeWrong(w, false, tomorrow), false);
  assert.equal(w.hits, 0);
  assert.ok(isReady(w, tomorrow));
  gradeWrong(w, true, tomorrow);
  assert.equal(gradeWrong(w, true, tomorrow + DAY), true);
});

test("오답 노트: 파트가 없는 예전 기록도 파트를 알아내고 거를 수 있다", async () => {
  const { partOf, filterWrong, countBy } = await import("../../static/js/core/wrongnote.js");
  const list = [
    { section: "rc", question: "The ------- report", passage: "", category: "품사" },
    { section: "rc", question: "(1)", passage: "Dear all, please (1) ------- it.", category: "어휘" },
    { section: "rc", question: "What is it about?", passage: "Dear all, thank you.", category: "주제" },
    { section: "lc", question: "[듣기] Where is it?", passage: "", category: "의문사" },
    { section: "lc", question: "[사진] 회의", passage: "", category: "사진" },
    { section: "lc", question: "What?", passage: "M: Hi\nW: Hello", category: "주제" },
    { section: "lc", question: "What?", passage: "W: Hi\nW: Welcome", category: "주제" },
    { section: "rc", part: "7", question: "x", passage: "", category: "주제" },
  ];
  assert.deepEqual(list.map(partOf), ["5", "6", "7", "lc2", "lc1", "lc3", "lc4", "7"]);
  assert.equal(partOf({ section: "rc", part: "<img src=x onerror=alert(1)>", question: "x" }), "5"); // 백업 파일의 이상한 값은 쓰지 않는다
  assert.equal(filterWrong(list, { part: "7" }).length, 2);
  assert.equal(filterWrong(list, { part: "lc3", cat: "주제" }).length, 1);
  assert.deepEqual(countBy(list, (w) => w.category)[0], ["주제", 4]);
});

test("단어 삭제 되돌리기와 수정: 위치와 복습 일정이 그대로다", async () => {
  const { db } = await import("../../static/js/core/store.js");
  const { removeWord, updateWord } = await import("../../static/js/core/srs.js");
  db.words = ["a", "b", "c"].map((word, i) => ({ word, meaning_ko: word, due: i, reps: i, interval: i, ease: 2.5 }));
  const undo = removeWord("b");
  assert.deepEqual(db.words.map((w) => w.word), ["a", "c"]);
  assert.equal(undo(), true);
  assert.equal(undo(), false); // 두 번 눌러도 한 번만
  assert.deepEqual(db.words.map((w) => w.word), ["a", "b", "c"]);
  assert.equal(db.words[1].reps, 1);
  const b = db.words[1];
  assert.match(updateWord(b, { word: "C", meaning_ko: "x" }), /이미/);
  assert.match(updateWord(b, { word: "b", meaning_ko: " " }), /비워/);
  assert.equal(b.meaning_ko, "b");
  updateWord(b, { word: "bee", meaning_ko: "벌" });
  assert.deepEqual([b.word, b.meaning_ko, b.reps, b.due], ["bee", "벌", 1, 1]);
});

test("adopt: 다른 탭의 기록을 받아도 화면이 들고 있던 객체는 그대로 이어진다", async () => {
  const { adopt } = await import("../../static/js/core/store.js");
  const db = { settings: { rate: 1, old: 1 }, words: [{ word: "a", n: 1 }, { word: "b", n: 1 }], days: {} };
  const { settings, words } = db, b = words[1];
  adopt(db, { settings: { rate: 2 }, words: [{ word: "new", n: 0 }, { word: "b", n: 5 }], days: { d: { rc: 1 } } });
  assert.ok(db.settings === settings && db.words === words && db.words[1] === b);
  assert.deepEqual(db, { settings: { rate: 2 }, words: [{ word: "new", n: 0 }, { word: "b", n: 5 }], days: { d: { rc: 1 } } });
});

test("adopt: 조작된 기록의 __proto__ 키가 다른 객체로 번지지 않는다", async () => {
  const { adopt } = await import("../../static/js/core/store.js");
  const evil = '"__proto__":{"head":"evil"}';
  const db = { settings: { rate: 1 }, words: [{ word: "a" }], days: {} };
  try {
    adopt(db, JSON.parse(`{${evil},"settings":{${evil},"rate":2},"words":[{${evil},"word":"a"}],"days":{}}`));
    assert.equal({}.head, undefined);
    assert.equal(db.settings.rate, 2); // 나머지 기록은 그대로 받아 온다
  } finally { delete Object.prototype.head; }
});

test("백업 검사: 정상 · 예전 · 빈 기록은 통과하고, 앱이 못 읽는 기록은 어디가 문제인지 알려 준다", async () => {
  const { backupProblem } = await import("../../static/js/core/backup.js");
  const word = { word: "alpha", meaning_ko: "뜻", ease: 2.5, interval: 0, reps: 0, due: 1, added: 1 };
  const base = { words: [word], days: { "2026-01-01": { rc_total: 3, sec: 60 } } };
  const good = [
    base, { words: [], days: {} }, { ...base, goal: null, plan: null, starter: null, writeDraft: null, onboarded: null },
    { ...base, xp: null, words: [{ word: "a", example_ko: null, due: null }] }, // 계산할 수 없던 숫자(NaN)는 null로 저장된다
    { ...base, settings: { rate: 0.9, nickname: "민지" }, somethingNew: [1] }, // 더 새 버전에서 만든 백업
  ];
  for (const data of good) assert.equal(backupProblem(data), "");
  const bad = [
    [{ xp: 1e308 }, "경험치"], [{ xp: "5" }, "경험치"], [{ xp: -1 }, "경험치"], [{ settings: { nickname: 5 } }, "설정"], [{ settings: "x" }, "설정"],
    [{ toeic: "x" }, "토익 기록"], [{ toeic: { cats: { 품사: null } } }, "토익 기록"], [{ days: null }, "학습 기록"], [{ days: { "2026-01-01": null } }, "학습 기록"],
    [{ words: {} }, "단어장"], [{ words: [null] }, "단어장"], [{ words: [{ meaning_ko: "뜻" }] }, "단어장"],
    [{ daily: { sets: { "2026-01-01": { words: [word], i: 3, stage: "learn", queue: [] } } } }, "오늘의 단어"],
    [{ wrong: [{ question: "Q" }] }, "오답 노트"], [{ chats: [{ id: "c" }] }, "대화 기록"], [{ plan: { start: "2026-01-01" } }, "주간 플랜"],
    [{ plan: { start: "2026-01-01", done: {}, focus: [], days: [{ tasks: [{ kind: "없는 종류" }] }] } }, "주간 플랜"],
    [{ daily: {} }, "오늘의 단어"], [{ expressions: [{ corrected: "a" }] }, "표현 노트"], [{ library: [{ title: "글", text: "Hi" }] }, "내 글"], [{ settings: { goalType: "x" } }, "설정"],
  ];
  for (const [change, where] of bad) assert.equal(backupProblem({ ...base, ...change }), where, JSON.stringify(change));
});
