import test from "node:test";
import assert from "node:assert/strict";
import { normalize, empty, suggestions } from "../lib/pins.mjs";
test("pin order survives de-duplication and user input is bounded", () => {
  assert.deepEqual(
    normalize({ ...empty, ids: [2, 0, 2], name: "a".repeat(60), id: 99 }),
    { ...empty, name: "a".repeat(40), ids: [2, 0] },
  );
});
test("empty boards unpublish automatically", () =>
  assert.equal(normalize({ ...empty, published: true }).published, false));
test("reject invalid ids, themes and shapes", () => {
  for (const change of [
    { ids: ["1"] },
    { ids: [-1] },
    { ids: [200] },
    { ids: {} },
    { theme: 9 },
    { bio: null },
  ])
    assert.throws(() => normalize({ ...empty, ...change }));
});
test("GitHub milestones include first PR with id zero", () => {
  assert.deepEqual(
    suggestions("github", [
      { public_repos: 1, followers: 10 },
      [{ stargazers_count: 1 }],
      { total_count: 1 },
      { total_count: 0 },
      { total_count: 99 },
    ]),
    [8, 14, 2, 0],
  );
});
test("DEV milestones", () => {
  assert.deepEqual(suggestions("dev", []), []);
  assert.deepEqual(suggestions("dev", Array(5)), [5, 11]);
});
