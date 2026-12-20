import { DatabaseSync } from "node:sqlite";
import test from "node:test";
import assert from "node:assert/strict";
import {
  initialize,
  createBadge,
  inventory,
  claim,
  invite,
  deactivate,
  studio,
} from "../lib/awards.mjs";
import {
  register,
  issue,
  actingAs,
  cancel,
  statuses,
  recipients,
} from "../lib/delivery.mjs";
import { flush } from "../lib/mail.mjs";

const user = { id: 1, login: "maintainer" },
  ana = { id: 2, login: "Ana" },
  bo = { id: 3, login: "Bo" };
const team = {
  role: "admin",
  state: "active",
  organization: { id: 18, login: "project" },
};
const art = {
  name: "First release",
  description: "Released v1",
  icon: 0,
  shape: 1,
  color: "#ffffff",
};
const mail = (email) => [{ verified: true, primary: true, email }];
function setup() {
  const db = new DatabaseSync(":memory:");
  initialize(db);
  register(db, user, mail("me@example.test"), [team]);
  const badge = createBadge(db, user, art);
  return { db, badge };
}
test("mixed list issues once per identity and blocks issuer self-awards", () => {
  const { db, badge } = setup();
  register(db, ana, mail("ana@example.test"), []);
  register(db, bo, mail("bo@example.test"), []);
  assert.deepEqual(
    issue(
      db,
      user,
      badge,
      "@ANA, ana@example.test;\nBo@example.test @maintainer me@example.test",
    ),
    { issued: 2, pending: 0, skipped: 3 },
  );
  assert.equal(inventory(db, user.id).length, 0);
  assert.equal(inventory(db, ana.id).length, 1);
  assert.equal(issue(db, user, badge, "ana").skipped, 1);
  const token = invite(db, user, { badge, capacity: 3 });
  assert.throws(() => claim(db, user, token));
  assert(!JSON.stringify(studio(db, user)).includes("ana@example.test"));
});
test("pending delivery requires a verified address or matching numeric GitHub identity", () => {
  const { db, badge } = setup();
  assert.equal(
    issue(
      db,
      user,
      badge,
      "@renamed, ana@example.test",
      new Map([["@renamed", bo.id]]),
    ).pending,
    2,
  );
  register(
    db,
    { ...ana, login: "renamed" },
    [{ verified: false, email: "ana@example.test" }],
    [],
  );
  assert.equal(inventory(db, ana.id).length, 0);
  register(db, ana, mail("ANA@example.test"), []);
  register(db, bo, mail("bo@example.test"), []);
  assert.equal(inventory(db, bo.id).length, 1);
  assert.equal(inventory(db, ana.id).length, 1);
  assert(statuses(db, badge).every((d) => d.mail === "queued"));
});
test("only current GitHub organization admins manage team awards", () => {
  const { db } = setup();
  const org = actingAs(db, user, -18);
  const badge = createBadge(db, org, art);
  register(db, ana, [], [{ ...team, role: "member" }]);
  assert.throws(() => actingAs(db, ana, -18));
  assert.throws(() => issue(db, ana, badge, "bo"));
  register(db, bo, mail("bo@example.test"), [team]);
  assert.equal(issue(db, org, badge, "bo").issued, 1);
  assert.equal(inventory(db, bo.id)[0].issuer, "project");
  const other = actingAs(db, bo, -18);
  assert.equal(studio(db, other).length, 1);
  register(db, user, [], []);
  assert.throws(() => actingAs(db, user, -18));
});
test("cancellation prevents matching, invalid batches fail before partial writes", () => {
  const { db, badge } = setup();
  assert.throws(() => issue(db, user, badge, "bo, invalid@@test"));
  assert.throws(() =>
    recipients(Array.from({ length: 101 }, (_, i) => "user" + i).join(",")),
  );
  assert.equal(statuses(db, badge).length, 0);
  issue(db, user, badge, "@bo");
  cancel(db, user, statuses(db, badge)[0].id);
  register(db, bo, mail("bo@example.test"), []);
  assert.equal(inventory(db, bo.id).length, 0);
});
test("mail retries failures and skips sent and revoked records", async () => {
  process.env.GITHUB_CALLBACK_URL = "https://example.test/api/auth/callback";
  const { db, badge } = setup();
  register(db, bo, mail("bo@example.test"), []);
  issue(db, user, badge, "bo ana@example.test");
  deactivate(db, user, "revoke", inventory(db, bo.id)[0].id);
  assert.equal(
    await flush(db, {
      sendMail: async () => {
        throw Error("offline");
      },
    }),
    0,
  );
  assert(statuses(db, badge).some((d) => d.mail === "retry"));
  db.exec("UPDATE deliveries SET next_try=0");
  const messages = [];
  const client = { sendMail: async (msg) => messages.push(msg) };
  assert.equal(await flush(db, client), 1);
  assert.equal(await flush(db, client), 0);
  assert.equal(messages[0].to.address, "ana@example.test");
  assert.match(messages[0].text, /https:\/\/example.test\/profile/);
});
test("public contact routes email but cannot grant the credential", () => {
  const { db, badge } = setup();
  issue(
    db,
    user,
    badge,
    "@bo",
    new Map([["@bo", bo.id]]),
    new Map([["@bo", "public@example.test"]]),
  );
  assert.equal(statuses(db, badge)[0].mail, "queued");
  register(db, ana, mail("public@example.test"), []);
  assert.equal(inventory(db, ana.id).length, 0);
  register(db, bo, [], []);
  assert.equal(inventory(db, bo.id).length, 1);
});
test("a handle with no public email waits for verified sign-in", () => {
  const { db, badge } = setup();
  issue(db, user, badge, "@bo");
  assert.equal(statuses(db, badge)[0].mail, "waiting");
  register(db, bo, mail("bo@example.test"), []);
  assert.equal(statuses(db, badge)[0].mail, "queued");
});
