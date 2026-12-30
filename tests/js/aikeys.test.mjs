// AI 키 보관함: 회사별로 키를 하나씩 저장하고, 고른 회사의 키만 보낸다
import { test, beforeEach } from "node:test";
import assert from "node:assert/strict";

const box = new Map();
globalThis.localStorage = { getItem: (k) => box.get(k) ?? null, setItem: (k, v) => box.set(k, String(v)), removeItem: (k) => box.delete(k) };
const { providerOf, saveKey, removeKey, keyOf, activeAi, useAi, setModel, modelOf, aiHeaders, looksLikeKey } = await import("../../static/js/core/aikeys.js");

const G = "AIza" + "g".repeat(35), C = "sk-ant-api03-" + "c".repeat(90), O = "sk-proj-" + "o".repeat(150), R = "sk-or-v1-" + "a".repeat(64);
beforeEach(() => box.clear());

test("키 모양으로 회사를 알아낸다", () => {
  assert.deepEqual([G, C, O, R].map(providerOf), ["gemini", "claude", "openai", "openrouter"]);
  assert.ok([G, C, O, R].every(looksLikeKey));
  assert.ok(!looksLikeKey("not a key!"));
});

test("예전에 저장한 Gemini 키를 그대로 쓴다", () => {
  box.set("englishHub.geminiKey", G);
  assert.equal(activeAi(), "gemini");
  assert.deepEqual(aiHeaders(), { "X-AI-Key": G });
});

test("키가 없으면 아무것도 보내지 않는다", () => {
  assert.equal(activeAi(), "");
  assert.deepEqual(aiHeaders(), {});
});

test("키를 여러 개 넣어도 고른 회사 것만 보낸다", () => {
  saveKey(G); saveKey(C); saveKey(O);
  assert.equal(activeAi(), "openai"); // 방금 넣은 키를 쓴다
  useAi("claude");
  setModel("claude", "claude-sonnet-5-6");
  assert.deepEqual(aiHeaders(), { "X-AI-Key": C, "X-AI-Model": "claude-sonnet-5-6" });
  useAi("gemini");
  assert.deepEqual(aiHeaders(), { "X-AI-Key": G });
  assert.equal(modelOf("claude"), "claude-sonnet-5-6");
});

test("쓰던 키를 지우면 남은 키로 넘어간다", () => {
  saveKey(G); saveKey(C);
  removeKey("claude");
  assert.equal(activeAi(), "gemini");
  assert.equal(keyOf("claude"), "");
  removeKey("gemini");
  assert.equal(activeAi(), "");
});

test("키가 없는 회사는 고를 수 없고, 깨진 설정이 있어도 동작한다", () => {
  saveKey(G);
  useAi("claude");
  assert.equal(activeAi(), "gemini");
  for (const bad of ["{oops", "null", "[]", '{"use":5,"model":7}']) {
    box.set("englishHub.ai", bad);
    assert.equal(activeAi(), "gemini");
    assert.deepEqual(aiHeaders(), { "X-AI-Key": G });
  }
});
