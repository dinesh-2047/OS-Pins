import test from "node:test";
import assert from "node:assert/strict";
import { DatabaseSync } from "node:sqlite";
import {
  initialize,
  createBadge,
  invite,
  claim,
  certificate,
  inventory,
  studio,
  deactivate,
} from "../lib/awards.mjs";
import { normalize, empty, layout } from "../lib/pins.mjs";
const owner = { id: 1, login: "issuer" },
  alice = { id: 2, login: "Alice" },
  bob = { id: 3, login: "bob" };
const design = {
  name: "Builder",
  description: "Released v1",
  icon: 1,
  shape: 2,
  color: "#eef455",
};
function setup() {
  const db = new DatabaseSync(":memory:");
  initialize(db);
  return { db, badge: createBadge(db, owner, design) };
}
test("limited claims are idempotent, with no invitation token in the credential", () => {
  const { db, badge } = setup();
  const token = invite(db, owner, { badge, capacity: 1 });
  const id = claim(db, alice, token);
  assert.equal(claim(db, alice, token), id);
  assert.throws(() => claim(db, bob, token));
  assert.equal(certificate(db, id).issuer, owner.login);
  assert.equal(certificate(db, id).recipient, alice.login);
  assert(!JSON.stringify(certificate(db, id)).includes(token));
  assert.equal(studio(db, owner)[0].links[0].used, 1);
  assert.deepEqual(studio(db, alice), []);
});
test("issuer controls restricted invitations, cancellation and revocation", () => {
  const { db, badge } = setup();
  assert.throws(() => invite(db, bob, { badge, capacity: 2 }));
  const token = invite(db, owner, { badge, capacity: 3, recipient: "alice" });
  assert.throws(() => claim(db, bob, token));
  const id = claim(db, alice, token);
  assert.equal(inventory(db, alice.id).length, 1);
  assert.throws(() => deactivate(db, bob, "revoke", id));
  deactivate(db, owner, "revoke", id);
  assert.equal(inventory(db, alice.id).length, 0);
  assert.equal(certificate(db, id).revoked, 1);
  assert.throws(() => claim(db, alice, token));
  const second = invite(db, owner, { badge, capacity: 2 });
  deactivate(db, owner, "close", second);
  assert.throws(() => claim(db, bob, second));
});
test("reject invalid artwork parameters, limits and handles", () => {
  const { db, badge } = setup();
  for (const invalid of [
    { color: "url()" },
    { icon: 999 },
    { shape: -1 },
    { name: " " },
  ])
    assert.throws(() => createBadge(db, owner, { ...design, ...invalid }));
  for (const invalid of [
    { capacity: 0 },
    { capacity: 0.5 },
    { capacity: 1, recipient: "abc@evil" },
  ])
    assert.throws(() => invite(db, owner, { badge, ...invalid }));
});
test("board coordinates are bounded, removed stickers lose their positions", () => {
  const a = crypto.randomUUID(),
    second = crypto.randomUUID();
  const b = normalize({
    ...empty,
    ids: [a, second],
    positions: { [a]: { x: -3, y: 999, size: 400, rotation: 360 }, 2: {} },
  });
  assert.deepEqual(b.positions, {
    [a]: { x: 143, y: 257, size: 260, rotation: 180 },
  });
  assert.equal(layout(b)[second].size, 240);
  assert.throws(() =>
    normalize({ ...empty, ids: [a], positions: { [a]: { size: "big" } } }),
  );
});
test("a new board has no active stickers", () =>
  assert.deepEqual(layout(empty), {}));
