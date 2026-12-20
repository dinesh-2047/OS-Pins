import { initialize, inventory } from "./awards.mjs";
import "server-only";
import { cookies } from "next/headers";
import { SignJWT, jwtVerify } from "jose";
import { mkdirSync } from "node:fs";
export function config() {
  const {
    GITHUB_CLIENT_ID: id,
    GITHUB_CLIENT_SECRET: secret,
    GITHUB_CALLBACK_URL: url,
    SESSION_SECRET: key,
  } = process.env;
  if (
    id &&
    secret &&
    url &&
    key?.length >= 32 &&
    ![id, secret, key].some((v) => v.startsWith("your_")) &&
    URL.canParse(url) &&
    /^https?:\x2f\x2f/.test(url)
  )
    return { id, secret, url, key: new TextEncoder().encode(key) };
}
export const cookieOptions = () => ({
  httpOnly: true,
  path: "/",
  sameSite: "lax",
  secure: config()?.url.startsWith("https://"),
});
export async function login(user) {
  const token = await new SignJWT(user)
    .setProtectedHeader({ alg: "HS256" })
    .setExpirationTime("30d")
    .sign(config().key);
  (await cookies()).set("session", token, {
    ...cookieOptions(),
    maxAge: 2592000,
  });
}
export async function account() {
  const token = (await cookies()).get("session")?.value;
  if (!token || !config()) return null;
  try {
    const {
      payload: { id, login },
    } = await jwtVerify(token, config().key, { algorithms: ["HS256"] });
    return { id, login };
  } catch {
    return null;
  }
}
let database;
export function db() {
  if (!database) {
    mkdirSync(".data", { recursive: true });
    const { DatabaseSync } = process.getBuiltinModule("node:sqlite");
    database = new DatabaseSync(".data/boards.sqlite");
    initialize(database);
    database.exec(
      "PRAGMA busy_timeout=5000; CREATE TABLE IF NOT EXISTS boards(id INTEGER PRIMARY KEY, login TEXT COLLATE NOCASE, data TEXT, updated INTEGER)",
    );
  }
  return database;
}
export function save(user, board) {
  db()
    .prepare("INSERT OR REPLACE INTO boards VALUES(?,?,?,?)")
    .run(user.id, user.login, JSON.stringify(board), Date.now());
}
export function read(id) {
  const row = db().prepare("SELECT data FROM boards WHERE id=?").get(id);
  return row ? visibleBoard(row.data, inventory(db(), id)) : null;
}
function visibleBoard(data, awards) {
  const board = JSON.parse(data);
  const owned = new Set(awards.map((a) => a.id));
  board.ids = board.ids.filter(
    (key) => typeof key === "number" || owned.has(key),
  );
  if (!board.ids.length) board.published = false;
  return board;
}
export function published(login = null) {
  return db()
    .prepare(
      "SELECT id,login,data FROM boards WHERE json_extract(data,'$.published')=1 AND (? IS NULL OR login=?) ORDER BY updated DESC LIMIT 100",
    )
    .all(login, login)
    .map((row) => {
      const awards = inventory(db(), row.id);
      const board = visibleBoard(row.data, awards);
      return {
        ...board,
        login: row.login,
        awards: awards.filter((a) => board.ids.includes(a.id)),
      };
    })
    .filter((b) => b.ids.length);
}
export async function requestJSON(url, options = {}) {
  const res = await fetch(url, {
    cache: "no-store",
    signal: AbortSignal.timeout(9000),
    ...options,
  });
  if (!res.ok) throw Error("Provider unavailable");
  return res.json();
}
