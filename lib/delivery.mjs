import { randomUUID } from "node:crypto";

export function setupDelivery(db) {
  db.exec(`
CREATE TABLE IF NOT EXISTS people(
 id INTEGER PRIMARY KEY, login TEXT UNIQUE COLLATE NOCASE, email TEXT, checked INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS addresses(
 email TEXT PRIMARY KEY COLLATE NOCASE, person INTEGER NOT NULL REFERENCES people(id));
CREATE TABLE IF NOT EXISTS teams(
 person INTEGER NOT NULL, org INTEGER NOT NULL, login TEXT NOT NULL, expires INTEGER NOT NULL,
 PRIMARY KEY(person,org));
CREATE TABLE IF NOT EXISTS creators(
 badge TEXT PRIMARY KEY REFERENCES badges(id), person INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS deliveries(
 id TEXT PRIMARY KEY, badge TEXT NOT NULL REFERENCES badges(id), sender INTEGER NOT NULL,
 target TEXT NOT NULL, github_id INTEGER, destination TEXT, created INTEGER NOT NULL,
 award TEXT REFERENCES awards(id), canceled INTEGER DEFAULT 0,
 mail TEXT NOT NULL, attempts INTEGER DEFAULT 0, next_try INTEGER DEFAULT 0);
CREATE UNIQUE INDEX IF NOT EXISTS live_targets ON deliveries(badge,target) WHERE canceled=0;
CREATE INDEX IF NOT EXISTS pending_targets ON deliveries(target) WHERE award IS NULL AND canceled=0;
CREATE INDEX IF NOT EXISTS delivery_queue ON deliveries(mail,next_try);
CREATE INDEX IF NOT EXISTS delivery_sender ON deliveries(sender,created);
`);
}

function transaction(db, fn) {
  db.exec("BEGIN IMMEDIATE");
  try {
    const result = fn();
    db.exec("COMMIT");
    return result;
  } catch (error) {
    db.exec("ROLLBACK");
    throw error;
  }
}

export function recipients(text) {
  if (typeof text !== "string" || text.length > 30000)
    throw Error("Enter up to 100 recipients.");
  const values = [
    ...new Set(
      text
        .trim()
        .toLowerCase()
        .split(/[\s,;]+/)
        .filter(Boolean)
        .map((s) => s.replace(/^@/, "")),
    ),
  ];
  if (!values.length || values.length > 100)
    throw Error("Enter 1 to 100 recipients.");
  return values.map((target) => {
    if (
      /^[a-z0-9](?:[a-z0-9-]{0,37}[a-z0-9])?$/.test(target) &&
      !target.includes("--")
    )
      return "@" + target;
    if (
      target.length <= 254 &&
      /^[a-z0-9_+%-]+(?:\.[a-z0-9_+%-]+)*@[a-z0-9-]+(?:\.[a-z0-9-]+)+$/.test(
        target,
      )
    )
      return target;
    throw Error("Check the email addresses and GitHub usernames.");
  });
}

export function issuers(db, user) {
  if (!user) return [];
  return [
    { id: user.id, login: user.login },
    ...db
      .prepare(
        "SELECT -org AS id,login FROM teams WHERE person=? AND expires>?",
      )
      .all(user.id, Date.now())
      .map((row) => ({ ...row })),
  ];
}
export function actingAs(db, user, id) {
  const issuer = issuers(db, user).find((i) => i.id === (id ?? user.id));
  if (!issuer) throw Error("Sign in again to verify organization access.");
  return { ...issuer, actor: user.id };
}

function attach(db, delivery, person) {
  const { id, badge, sender, created } = delivery;
  const existing = db
    .prepare("SELECT id FROM awards WHERE badge=? AND holder=?")
    .get(badge, person.id);
  const creator = db
    .prepare("SELECT person FROM creators WHERE badge=?")
    .get(badge);
  if (existing || sender === person.id || creator?.person === person.id) {
    db.prepare(
      "UPDATE deliveries SET canceled=1,mail='skipped',destination=NULL WHERE id=?",
    ).run(id);
    return false;
  }
  const award = randomUUID();
  // A closed invitation preserves compatibility with existing award records and can never be claimed.
  db.prepare(
    "INSERT INTO invites(token,badge,capacity,closed) VALUES(?,?,1,1)",
  ).run(id, badge);
  db.prepare("INSERT INTO awards VALUES(?,?,?,?,?,?,0)").run(
    award,
    badge,
    id,
    person.id,
    person.login,
    created,
  );
  db.prepare(
    `UPDATE deliveries SET award=?,github_id=?,destination=CASE WHEN mail IN ('sent','skipped') THEN NULL ELSE COALESCE(destination,?) END,
 mail=CASE WHEN mail='waiting' AND ? IS NOT NULL THEN 'queued' ELSE mail END WHERE id=?`,
  ).run(award, person.id, person.email, person.email, id);
  return true;
}

// Only call with identity data from GitHub's authenticated user endpoints.
export function register(db, user, emails, memberships) {
  const verified = emails
    .filter(
      (e) =>
        e.verified && e.email && !e.email.endsWith("@users.noreply.github.com"),
    )
    .map((e) => ({ ...e, email: e.email.toLowerCase() }));
  const primary =
    (verified.find((e) => e.primary) || verified[0])?.email || null;
  return transaction(db, () => {
    db.prepare("UPDATE people SET login=NULL WHERE login=? AND id<>?").run(
      user.login,
      user.id,
    );
    db.prepare(
      "INSERT INTO people VALUES(?,?,?,?) ON CONFLICT(id) DO UPDATE SET login=excluded.login,email=excluded.email,checked=excluded.checked",
    ).run(user.id, user.login, primary, Date.now());
    db.prepare("DELETE FROM addresses WHERE person=?").run(user.id);
    for (const e of verified)
      db.prepare("INSERT OR REPLACE INTO addresses VALUES(?,?)").run(
        e.email,
        user.id,
      );
    db.prepare("DELETE FROM teams WHERE person=?").run(user.id);
    for (const m of memberships) {
      if (m.state === "active" && m.role === "admin")
        db.prepare("INSERT OR REPLACE INTO teams VALUES(?,?,?,?)").run(
          user.id,
          m.organization.id,
          m.organization.login,
          Date.now() + 3600000,
        );
    }
    const pending = db
      .prepare(
        `SELECT * FROM deliveries WHERE canceled=0 AND award IS NULL AND
 (github_id=? OR (github_id IS NULL AND (target=? OR target IN(SELECT email FROM addresses WHERE person=?)))) ORDER BY created`,
      )
      .all(user.id, "@" + user.login.toLowerCase(), user.id);
    for (const d of pending) attach(db, d, { ...user, email: primary });
    if (primary)
      db.prepare(
        "UPDATE deliveries SET mail='queued',destination=? WHERE github_id=? AND mail='waiting' AND canceled=0",
      ).run(primary, user.id);
  });
}

export function issue(
  db,
  issuer,
  badge,
  text,
  githubIds = new Map(),
  publicContacts = new Map(),
) {
  const targets = recipients(text);
  const actor = issuer.actor ?? issuer.id;
  return transaction(db, () => {
    if (
      !db
        .prepare("SELECT id FROM badges WHERE id=? AND owner=?")
        .get(badge, issuer.id)
    )
      throw Error("Badge unavailable.");
    const recent = db
      .prepare(
        "SELECT COUNT(*) AS total FROM deliveries WHERE sender=? AND created>?",
      )
      .get(actor, Date.now() - 3600000);
    if (recent.total + targets.length > 300)
      throw Error("Hourly recipient limit reached. Please try later.");
    const result = { issued: 0, pending: 0, skipped: 0 };
    for (const target of targets) {
      const github = target.startsWith("@");
      const githubId = githubIds.get(target) ?? null;
      const person = github
        ? githubId
          ? db
              .prepare("SELECT * FROM people WHERE id=? AND login IS NOT NULL")
              .get(githubId)
          : db
              .prepare("SELECT * FROM people WHERE login=?")
              .get(target.slice(1))
        : db
            .prepare(
              "SELECT p.* FROM people p JOIN addresses a ON p.id=a.person WHERE a.email=? AND p.login IS NOT NULL",
            )
            .get(target);
      if (
        (person?.id ?? githubId) === actor ||
        db
          .prepare(
            "SELECT 1 FROM deliveries WHERE badge=? AND target=? AND canceled=0",
          )
          .get(badge, target)
      ) {
        result.skipped++;
        continue;
      }
      // Public contact details can route a notification, never establish award ownership.
      const contact = publicContacts.get(target);
      let publicEmail = null;
      if (
        githubId &&
        typeof contact === "string" &&
        !contact.endsWith("@users.noreply.github.com")
      ) {
        try {
          const [email] = recipients(contact);
          if (email === contact.toLowerCase() && !email.startsWith("@"))
            publicEmail = email;
        } catch {
          /* A private or unusable address stays pending. */
        }
      }
      const destination = github ? person?.email || publicEmail : target;
      const id = randomUUID(),
        created = Date.now();
      db.prepare(
        `INSERT INTO deliveries(id,badge,sender,target,github_id,destination,created,mail) VALUES(?,?,?,?,?,?,?,?)`,
      ).run(
        id,
        badge,
        actor,
        target,
        githubId,
        destination,
        created,
        destination ? "queued" : "waiting",
      );
      if (!person) result.pending++;
      else if (attach(db, { id, badge, sender: actor, created }, person))
        result.issued++;
      else result.skipped++;
    }
    return result;
  });
}
export function statuses(db, badge) {
  return db
    .prepare(
      `SELECT id,target,award,mail FROM deliveries WHERE badge=? AND canceled=0 ORDER BY created DESC`,
    )
    .all(badge)
    .map((row) => ({ ...row }));
}
export function cancel(db, issuer, id) {
  const result = db
    .prepare(
      `UPDATE deliveries SET canceled=1,destination=NULL,mail='skipped' WHERE id=? AND award IS NULL AND badge IN (SELECT id FROM badges WHERE owner=?)`,
    )
    .run(id, issuer.id);
  if (!result.changes) throw Error("Pending delivery unavailable.");
}
