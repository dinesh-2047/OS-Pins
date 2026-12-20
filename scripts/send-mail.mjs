import { DatabaseSync } from "node:sqlite";
import { initialize } from "../lib/awards.mjs";
import { configured, flush } from "../lib/mail.mjs";
import { mkdirSync } from "node:fs";
if (!configured())
  throw Error("Set SMTP_HOST, SMTP_FROM and GITHUB_CALLBACK_URL first.");
mkdirSync(".data", { recursive: true });
const db = new DatabaseSync(".data/boards.sqlite");
db.exec("PRAGMA busy_timeout=5000");
initialize(db);
console.log("SMTP accepted", await flush(db), "notifications.");
db.close();
