// 저장소 단위 테스트: 저장을 한 번으로 묶기 (localStorage는 가짜로 바꿔 끼운다)
import { test, beforeEach } from "node:test";
import assert from "node:assert/strict";

const box = new Map();
let writes = 0, full = false;
globalThis.localStorage = {
  getItem: (k) => box.get(k) ?? null,
  setItem: (k, v) => { if (full) throw new Error("full"); writes++; box.set(k, v); },
};
const { db, save, batch, saveFailed, on, KEY } = await import("../../static/js/core/store.js");
const stored = () => JSON.parse(box.get(KEY));
beforeEach(() => { writes = 0; full = false; });

test("batch: 안에서 여러 번 저장해도 끝날 때 한 번만 쓴다", () => {
  const r = batch(() => {
    for (let i = 1; i <= 50; i++) { db.xp = i; save(); }
    batch(() => { db.xp++; save(); }); // 겹쳐 불러도 바깥이 끝날 때 쓴다
    assert.equal(writes, 0);
    return "결과";
  });
  assert.equal(r, "결과");
  assert.equal(writes, 1);
  assert.equal(stored().xp, 51);
  save();
  assert.equal(writes, 2); // 끝난 뒤에는 바로 쓴다
});

test("batch: 저장할 것이 없었으면 쓰지 않는다", () => {
  batch(() => {});
  assert.equal(writes, 0);
});

test("batch: 도중에 오류가 나도 그때까지의 기록은 남긴다", () => {
  assert.throws(() => batch(() => { db.xp = 77; save(); throw new Error("멈춤"); }), /멈춤/);
  assert.equal(stored().xp, 77);
  db.xp = 78;
  save();
  assert.equal(stored().xp, 78);
});

test("batch: 저장에 실패하면 끝날 때 한 번 알린다", (t) => {
  t.mock.method(console, "warn", () => {});
  const seen = [];
  on("savestate", (v) => seen.push(v));
  full = true;
  batch(() => { save(); save(); });
  assert.equal(saveFailed(), true);
  full = false;
  batch(() => save());
  assert.deepEqual(seen, [true, false]);
});
