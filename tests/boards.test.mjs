import test from "node:test";
import assert from "node:assert/strict";
import { normalize, empty } from "../lib/pins.mjs";
const a = crypto.randomUUID(),
  b = crypto.randomUUID();
test("pin order survives de-duplication and user input is bounded", () => {
  assert.deepEqual(
    normalize({ ...empty, ids: [a, b, a], name: "a".repeat(60), id: 99 }),
    { ...empty, name: "a".repeat(40), ids: [a, b] },
  );
});
test("empty boards unpublish automatically", () =>
  assert.equal(normalize({ ...empty, published: true }).published, false));
test("reject invalid ids, themes and shapes", () => {
  for (const change of [
    { ids: ["1"] },
    { ids: [0] },
    { ids: [-1] },
    { ids: [200] },
    { ids: {} },
    { theme: 9 },
    { bio: null },
  ])
    assert.throws(() => normalize({ ...empty, ...change }));
});
