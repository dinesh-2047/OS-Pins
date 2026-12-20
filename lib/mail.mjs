import nodemailer from "nodemailer";

export function configured() {
  return !!(
    process.env.SMTP_HOST &&
    process.env.SMTP_FROM &&
    process.env.GITHUB_CALLBACK_URL
  );
}
export function transport() {
  const {
    SMTP_HOST: host,
    SMTP_PORT,
    SMTP_USER: user,
    SMTP_PASSWORD: pass,
  } = process.env;
  const port = Number(SMTP_PORT || 587);
  return nodemailer.createTransport({
    host,
    port,
    secure: port === 465,
    requireTLS: port !== 465 && host !== "127.0.0.1",
    auth: user ? { user, pass } : undefined,
    connectionTimeout: 8000,
    greetingTimeout: 8000,
    socketTimeout: 15000,
  });
}

export async function flush(db, client = transport(), limit = 100) {
  const rows = db
    .prepare(
      `SELECT d.id,d.destination,d.award,d.attempts,b.issuer,b.name FROM deliveries d JOIN badges b ON d.badge=b.id
 WHERE d.canceled=0 AND d.mail IN ('queued','retry','sending') AND d.next_try<=? AND d.destination IS NOT NULL ORDER BY d.created LIMIT ?`,
    )
    .all(Date.now(), limit);
  const reserve = db.prepare(
    `UPDATE deliveries SET mail='sending', next_try=? WHERE id=? AND mail IN ('queued','retry','sending') AND next_try<=? AND canceled=0`,
  );
  let sent = 0;
  for (const row of rows) {
    if (!reserve.run(Date.now() + 120000, row.id, Date.now()).changes) continue;
    const page = new URL("/profile", process.env.GITHUB_CALLBACK_URL).href;
    const name = row.name.replace(/[\r\n]/g, " ");
    try {
      await client.sendMail({
        from: process.env.SMTP_FROM,
        to: { address: row.destination, name: "" },
        subject: "You received a badge on OS Pins",
        text: `@${row.issuer} issued you the “${name}” badge on OS Pins.\n\nSign in with your GitHub account to view it on your profile and choose whether to display it on your board. For an email invitation, this address must be verified on that account.\n\n${page}\n\nOS Pins never asks for your password by email. If this was unexpected, you can ignore this message.`,
      });
      db.prepare(
        "UPDATE deliveries SET mail='sent',destination=NULL WHERE id=? AND mail='sending'",
      ).run(row.id);
      sent++;
    } catch {
      const attempts = row.attempts + 1;
      db.prepare(
        "UPDATE deliveries SET mail=?,attempts=?,next_try=? WHERE id=? AND mail='sending'",
      ).run(
        attempts >= 6 ? "failed" : "retry",
        attempts,
        Date.now() + 60000 * 2 ** attempts,
        row.id,
      );
    }
  }
  return sent;
}
