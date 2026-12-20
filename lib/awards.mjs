import { setupDelivery, statuses } from "./delivery.mjs";
import { randomUUID } from "node:crypto";
import { pins } from "./pins.mjs";

export function initialize(db) {
  db.exec(`
CREATE TABLE IF NOT EXISTS badges (
 id TEXT PRIMARY KEY, owner INTEGER NOT NULL, issuer TEXT NOT NULL,
 name TEXT NOT NULL, description TEXT NOT NULL, design TEXT NOT NULL, artwork BLOB
);
CREATE TABLE IF NOT EXISTS invites (
 token TEXT PRIMARY KEY, badge TEXT NOT NULL REFERENCES badges(id),
 recipient TEXT COLLATE NOCASE, capacity INTEGER NOT NULL, closed INTEGER DEFAULT 0
);
CREATE TABLE IF NOT EXISTS awards (
 id TEXT PRIMARY KEY, badge TEXT NOT NULL REFERENCES badges(id),
 invitation TEXT NOT NULL REFERENCES invites(token), holder INTEGER NOT NULL,
 recipient TEXT NOT NULL, issued INTEGER NOT NULL, revoked INTEGER DEFAULT 0,
 UNIQUE (badge,holder)
);
CREATE INDEX IF NOT EXISTS holder_idx ON awards(holder);
CREATE INDEX IF NOT EXISTS invitation_idx ON awards(invitation);
CREATE INDEX IF NOT EXISTS owner_idx ON badges(owner);
CREATE INDEX IF NOT EXISTS badge_idx ON invites(badge);
`);
  setupDelivery(db);
}

function field(value, limit) {
  if (typeof value !== "string" || !value.trim() || value.length > limit)
    throw Error("Invalid badge details.");
  return value.trim();
}

export function createBadge(db, user, input, artwork = null) {
  const { icon, shape, color } = input;
  if (
    !Number.isInteger(icon) ||
    !pins[icon] ||
    !Number.isInteger(shape) ||
    shape < 0 ||
    shape > 3 ||
    typeof color !== "string" ||
    !/^#[0-9a-f]{6}$/i.test(color)
  )
    throw Error("Invalid design.");
  const id = randomUUID();
  db.prepare("INSERT INTO badges VALUES(?,?,?,?,?,?,?)").run(
    id,
    user.id,
    user.login,
    field(input.name, 65),
    field(input.description, 500),
    JSON.stringify({ icon, shape, color }),
    artwork,
  );
  db.prepare("INSERT INTO creators VALUES(?,?)").run(id, user.actor ?? user.id);
  return id;
}
export function invite(db, user, { badge, recipient = "", capacity }) {
  if (
    typeof recipient !== "string" ||
    !/^([a-z0-9][a-z0-9-]{0,38})?$/i.test(recipient) ||
    !Number.isSafeInteger(capacity) ||
    capacity < 1 ||
    capacity > 10000
  )
    throw Error("Check recipient and claim limit.");
  const token = randomUUID();
  const { changes } = db
    .prepare(
      "INSERT INTO invites(token,badge,recipient,capacity) SELECT ?,id,?,? FROM badges WHERE id=? AND owner=?",
    )
    .run(token, recipient, recipient ? 1 : capacity, badge, user.id);
  if (!changes) throw Error("Badge unavailable.");
  return token;
}
const fields =
  "b.id AS badge,b.name,b.description,b.issuer,b.design,b.artwork IS NOT NULL AS custom";
const awardFields = fields + ",a.id,a.recipient,a.issued,a.revoked";
function detail(row) {
  if (row) return { ...row, design: JSON.parse(row.design) };
}
export function invitation(db, token) {
  return detail(
    db
      .prepare(
        `SELECT ${fields},i.recipient,i.closed,i.capacity-(SELECT COUNT(*) FROM awards WHERE invitation=i.token) AS remaining FROM invites i JOIN badges b ON b.id=i.badge WHERE i.token=?`,
      )
      .get(token),
  );
}
export function claim(db, user, token) {
  // Serialize the capacity check and insertion across simultaneous claimants.
  db.exec("BEGIN IMMEDIATE");
  try {
    const link = invitation(db, token);
    if (!link) throw Error("Unknown claim link.");
    if (
      db
        .prepare(
          "SELECT 1 FROM badges b LEFT JOIN creators c ON c.badge=b.id WHERE b.id=? AND (b.owner=? OR c.person=?)",
        )
        .get(link.badge, user.id, user.id)
    )
      throw Error("You cannot claim your own badge.");
    if (
      link.recipient &&
      link.recipient.toLowerCase() !== user.login.toLowerCase()
    )
      throw Error("This link is for a different GitHub account.");
    const existing = db
      .prepare("SELECT id,revoked FROM awards WHERE holder=? AND badge=?")
      .get(user.id, link.badge);
    if (existing?.revoked) throw Error("This award was revoked.");
    const id = existing?.id || randomUUID();
    if (!existing) {
      if (link.closed || !link.remaining)
        throw Error("This link is closed or fully claimed.");
      db.prepare("INSERT INTO awards VALUES(?,?,?,?,?,?,0)").run(
        id,
        link.badge,
        token,
        user.id,
        user.login,
        Date.now(),
      );
    }
    db.exec("COMMIT");
    return id;
  } catch (e) {
    db.exec("ROLLBACK");
    throw e;
  }
}
export function certificate(db, id) {
  return detail(
    db
      .prepare(
        `SELECT ${awardFields} FROM awards a JOIN badges b ON b.id=a.badge WHERE a.id=?`,
      )
      .get(id),
  );
}
export function inventory(db, userId) {
  return db
    .prepare(
      `SELECT ${awardFields} FROM awards a JOIN badges b ON b.id=a.badge WHERE holder=? AND revoked=0 AND b.owner<>holder ORDER BY issued DESC`,
    )
    .all(userId)
    .map(detail);
}
export function studio(db, user) {
  return db
    .prepare(`SELECT ${fields} FROM badges b WHERE owner=? ORDER BY rowid DESC`)
    .all(user.id)
    .map((row) => ({
      ...detail(row),
      deliveries: statuses(db, row.badge),
      links: db
        .prepare(
          "SELECT i.*, (SELECT count(*) FROM awards WHERE invitation=i.token) AS used FROM invites i WHERE badge=? AND NOT EXISTS (SELECT 1 FROM deliveries d WHERE d.id=i.token) ORDER BY rowid DESC",
        )
        .all(row.badge)
        .map((record) => ({ ...record })),
      holders: db
        .prepare(
          "SELECT id,recipient,revoked FROM awards WHERE badge=? ORDER BY issued DESC",
        )
        .all(row.badge)
        .map((record) => ({ ...record })),
    }));
}
export function deactivate(db, user, action, id) {
  const sql =
    action === "close"
      ? "UPDATE invites SET closed=1 WHERE token=?"
      : "UPDATE awards SET revoked=1 WHERE id=?";
  if (
    !db
      .prepare(sql + " AND badge IN (SELECT id FROM badges WHERE owner=?)")
      .run(id, user.id).changes
  )
    throw Error("Record unavailable.");
  if (action === "revoke")
    db.prepare(
      "UPDATE deliveries SET destination=NULL,mail='skipped' WHERE award=? AND mail!='sent'",
    ).run(id);
}
