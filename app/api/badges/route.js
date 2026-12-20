import { actingAs, issue, cancel, recipients } from "@/lib/delivery.mjs";
import { sendQueued } from "@/lib/notifications";
import sharp from "sharp";
import { account, db } from "@/lib/server";
import { claim, createBadge, invite, deactivate } from "@/lib/awards.mjs";
import limiter from "@/lib/rate-limiter";

async function upload(url) {
  if (!url) return null;
  if (
    typeof url !== "string" ||
    url.length > 2800000 ||
    !/^data:image\/(png|jpeg|webp);base64,/.test(url)
  )
    throw Error();
  const img = sharp(Buffer.from(url.split(",")[1], "base64"), {
    limitInputPixels: 16000000,
  });
  if (!["png", "jpeg", "webp"].includes((await img.metadata()).format))
    throw Error();
  return img
    .rotate()
    .resize(512, 512, { fit: "contain", background: "#00000000" })
    .webp()
    .toBuffer();
}
export async function POST(req) {
  const session = await account();
  const error = (error, status = 400) => Response.json({ error }, { status });
  if (!session) return error("Sign in with GitHub first.", 401);
  if (
    req.headers.get("content-type") !== "application/json" ||
    Number(req.headers.get("content-length")) > 2900000
  )
    return error("Expected JSON under 2.9 MB.", 415);
  try {
    const input = await req.json();
    const { action, id } = input;
    if (action === "claim")
      return Response.json({ id: claim(db(), session, id) });
    const user = actingAs(db(), session, input.issuer);
    if (action === "issue") {
      const targets = recipients(input.targets);
      if (
        !db()
          .prepare("SELECT 1 FROM badges WHERE id=? AND owner=?")
          .get(input.badge, user.id)
      )
        return error("Badge unavailable.", 403);
      const unknown = targets.filter(
        (t) =>
          t.startsWith("@") &&
          !db().prepare("SELECT id FROM people WHERE login=?").get(t.slice(1)),
      );
      const ids = new Map(),
        publicContacts = new Map();
      // Bind new handles to a stable GitHub ID when the public lookup is available.
      for (let i = 0; i < unknown.length; i += 10) {
        await Promise.all(
          unknown.slice(i, i + 10).map(async (target) => {
            try {
              const res = await fetch(
                "https://api.github.com/users/" + target.slice(1),
                {
                  signal: AbortSignal.timeout(3000),
                  headers: { "User-Agent": "os-pins" },
                },
              );
              if (res.ok) {
                const account = await res.json();
                if (
                  account.type === "User" &&
                  Number.isSafeInteger(account.id)
                ) {
                  ids.set(target, account.id);
                  if (account.email) publicContacts.set(target, account.email);
                }
              }
            } catch {
              /* Remains pending until verified sign-in. */
            }
          }),
        );
      }
      const result = issue(
        db(),
        user,
        input.badge,
        input.targets,
        ids,
        publicContacts,
      );
      sendQueued();
      return Response.json(result);
    }
    if (action === "cancel") {
      cancel(db(), user, id);
      return Response.json({ ok: true });
    }
    if (action === "retry") {
      const changed = db()
        .prepare(
          "UPDATE deliveries SET mail='queued',attempts=0,next_try=0 WHERE id=? AND mail='failed' AND canceled=0 AND badge IN(SELECT id FROM badges WHERE owner=?)",
        )
        .run(id, user.id);
      if (!changed.changes) return error("Notification unavailable.");
      sendQueued();
      return Response.json({ ok: true });
    }
    if (action === "create") {
      if (!limiter.checkLimit(req).allowed)
        return error("Try creating another badge in 15 minutes.", 429);
      let art;
      try {
        art = await upload(input.image);
      } catch {
        return error("Use a PNG, JPEG or WebP under 2 MB and 16 megapixels.");
      }
      return Response.json({ id: createBadge(db(), user, input, art) });
    }
    if (action === "invite")
      return Response.json({ token: invite(db(), user, input) });

    if (action === "close" || action === "revoke") {
      deactivate(db(), user, action, id);
      return Response.json({ ok: true });
    }
  } catch (e) {
    return error(
      e.message.endsWith(".") && !e.code ? e.message : "Invalid request.",
    );
  }
  return error("Unknown action.");
}
