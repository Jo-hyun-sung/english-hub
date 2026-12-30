// 듣기 음성 파일: 문제 은행의 모든 줄에 파일이 있는지, 모르는 줄은 브라우저 음성으로 넘기는지
import { test } from "node:test";
import assert from "node:assert/strict";
import { readdirSync, statSync } from "node:fs";
import { bankClips, voiceOf, clipKey, clips } from "../../static/js/core/lcaudio.js";
import { AUDIO } from "../../static/js/data/audio.js";
import { LC1, LC2, LC3, LC4 } from "../../static/js/data/listening.js";

const DIR = new URL("../../static/audio/", import.meta.url);

test("음성: 문제 은행의 모든 줄에 파일이 있고, 남는 파일이 없다", () => {
  const need = new Set(bankClips().map((c) => c.key));
  const files = readdirSync(DIR).filter((f) => f.endsWith(".mp3")).map((f) => f.slice(0, -4));
  assert.deepEqual([...need].filter((k) => !AUDIO.has(k)), []); // 대본을 고쳤으면 scripts/build_audio.py를 다시 돌린다
  assert.deepEqual(files.sort(), [...need].sort());
  assert.ok(files.every((f) => statSync(new URL(`${f}.mp3`, DIR)).size > 1000));
});

test("음성: 열쇠가 겹치지 않는다", () => {
  const all = bankClips();
  assert.equal(new Set(all.map((c) => c.key)).size, new Set(all.map((c) => `${c.voice}|${c.text}`)).size);
});

test("음성: 한 대화에서 화자마다 목소리가 다르고, 남녀가 바뀌지 않는다", () => {
  for (const s of LC3) {
    const who = [...new Set(s.lines.map((l) => l.speaker))];
    assert.equal(new Set(who.map((w) => voiceOf(s.bank, w))).size, who.length, s.bank);
    for (const w of who) assert.equal(voiceOf(s.bank, w)[1], w[0] === "W" ? "f" : "m");
  }
});

test("음성: 문제 은행의 줄만 파일로 읽고, AI가 만든 문제나 고친 문장은 읽지 않는다", () => {
  assert.match(clips(LC4[0].bank, LC4[0].lines[0].speaker, LC4[0].lines[0].text)[0], /^static\/audio\/[0-9a-f]+\.mp3$/);
  assert.equal(clips(LC1[0].bank, "M", LC1[0].choices[0], "C").length, 2); // 보기 글자 + 문장
  assert.equal(clips(LC2[0].bank, "W", LC2[0].question).length, 1);
  assert.equal(clips(undefined, "W", LC2[0].question), null);
  assert.equal(clips(LC2[0].bank, "W", "This line was edited."), null);
  assert.notEqual(clipKey("am_michael", "A."), clipKey("bm_george", "A."));
});
