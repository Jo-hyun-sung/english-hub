// 두 기기의 기록 합치기
import { test } from "node:test";
import assert from "node:assert/strict";
import { mergeRecords as merge, same } from "../../static/js/core/merge.js";

const DAY = 86_400_000;
const word = (w, extra = {}) => ({ word: w, meaning_ko: w, due: 10 * DAY, interval: 1, reps: 1, ease: 2.5, added: 1, ...extra });
const base = () => ({
  xp: 100, words: [word("budget"), word("agenda")], days: { "2026-12-30": { toeic: 5 } }, badges: { a: 1 }, quests: {},
  toeic: { correct: 5, total: 10, cats: { 품사: { correct: 1, total: 2 } }, recent: [{ t: 1, ok: 1 }] },
  wrong: [{ id: "w1", date: 1 }], tests: [], goal: null, bankSeen: ["p5-1"], settings: { rate: 0.9, theme: "system", nickname: "" },
  daily: { count: 10, sets: {} },
});
const edit = (fn) => { const d = base(); fn(d); return d; };

test("합치기: 한쪽만 바꾼 것은 그대로 받고, 바뀐 것이 없으면 그대로다", () => {
  const mine = base(), theirs = edit((d) => { d.xp = 130; d.words.shift(); d.settings.theme = "dark"; });
  assert.ok(same(merge(base(), mine, theirs), theirs));
  assert.ok(same(merge(base(), theirs, mine), theirs));
  assert.ok(same(merge(base(), base(), base()), base()));
});

test("합치기: 양쪽에서 공부하면 늘어난 만큼을 모두 더한다", () => {
  const a = edit((d) => { d.xp = 150; d.days["2026-12-30"].toeic = 8; d.days["2026-12-31"] = { word: 2 }; d.toeic.total = 13; d.toeic.cats.품사.total = 3; });
  const b = edit((d) => { d.xp = 120; d.days["2026-12-30"].toeic = 6; d.days["2026-12-31"] = { word: 3 }; d.toeic.total = 11; d.toeic.cats.품사.total = 5; });
  const r = merge(base(), a, b);
  assert.equal(r.xp, 170);
  assert.deepEqual(r.days, { "2026-12-30": { toeic: 9 }, "2026-12-31": { word: 5 } });
  assert.equal(r.toeic.total, 14);
  assert.equal(r.toeic.cats.품사.total, 6);
});

test("합치기: 단어는 양쪽에서 더한 것을 모두 남기고, 지운 것은 지우고, 나중에 복습한 쪽을 쓴다", () => {
  const a = edit((d) => { d.words = [word("invoice", { added: 5 }), word("budget", { due: 25 * DAY, interval: 3, reps: 2 })]; }); // agenda 삭제, budget은 22일째 복습
  const b = edit((d) => { d.words = [word("refund", { added: 9 }), word("budget", { due: 30 * DAY, interval: 0, reps: 0 }), word("agenda")]; }); // budget을 30일째 틀림
  const r = merge(base(), a, b);
  assert.deepEqual(r.words.map((w) => w.word), ["refund", "invoice", "budget"]);
  assert.equal(r.words[2].reps, 0);
  assert.deepEqual(merge(base(), b, a).words, r.words); // 어느 기기에서 합쳐도 같다
});

test("합치기: 한쪽이 지웠어도 다른 쪽이 고쳤으면 남긴다", () => {
  const a = edit((d) => { d.words = [word("agenda")]; });
  const b = edit((d) => { d.words[0].meaning_ko = "예산"; });
  assert.equal(merge(base(), a, b).words.find((w) => w.word === "budget").meaning_ko, "예산");
});

test("합치기: 시험·오답·최근 기록은 모두 남고 순서와 개수 제한을 지킨다", () => {
  const a = edit((d) => { d.tests = [{ date: 3, total: 600 }]; d.wrong.unshift({ id: "a", date: 5 }); d.toeic.recent.push({ t: 4 }); });
  const b = edit((d) => { d.tests = [{ date: 2, total: 500 }]; d.wrong = [{ id: "b", date: 9 }]; d.toeic.recent.push(...Array.from({ length: 400 }, (_, i) => ({ t: 10 + i }))); });
  const r = merge(base(), a, b);
  assert.deepEqual(r.tests.map((t) => t.date), [2, 3]);
  assert.deepEqual(r.wrong.map((w) => w.id), ["b", "a"]); // w1은 b가 졸업시켰다
  assert.equal(r.toeic.recent.length, 300);
  assert.equal(r.toeic.recent.at(-1).t, 409);
});

test("합치기: 처음 연결할 때는 두 번 더하지 않고, 새 기기의 기본 설정이 쓰던 설정을 덮지 않는다", () => {
  const fresh = { ...base(), xp: 0, words: [], days: {}, toeic: { correct: 0, total: 0, cats: {} }, wrong: [], bankSeen: [] };
  const used = edit((d) => { d.settings = { rate: 1.1, theme: "dark", nickname: "민지" }; d.goal = { target: 800, set: 5 }; });
  const r = merge(null, fresh, used);
  assert.deepEqual([r.xp, r.words.length, r.toeic.total, r.settings.nickname, r.settings.theme, r.goal.target], [100, 2, 10, "민지", "dark", 800]);
  assert.equal(merge(null, base(), base()).xp, 100); // 백업으로 옮긴 같은 기록
});

test("합치기: 외우는 중인 단어 세트와 알림은 섞지 않는다", () => {
  const set = (o) => ({ words: [word("a"), word("b")], ...o });
  const b0 = edit((d) => { d.daily.sets.k = set({ i: 0 }); d.settings.remind = { on: false }; });
  const a = structuredClone(b0), b = structuredClone(b0);
  a.daily.sets.k = set({ i: 1 }); a.settings.remind = { on: true };
  b.daily.sets.k = set({ stage: "quiz", queue: [0], done: true }); b.settings.remind = { on: false, time: "09:00" };
  const r = merge(b0, a, b);
  assert.deepEqual(r.daily.sets.k, b.daily.sets.k);
  assert.deepEqual(r.settings.remind, { on: true });
});

test("합치기: 손댄 기록의 __proto__는 버린다", () => {
  const bad = JSON.parse('{"xp": 1, "settings": {"__proto__": {"polluted": 1}, "rate": 2}}');
  merge(null, base(), bad);
  assert.equal({}.polluted, undefined);
});
