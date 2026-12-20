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
  const user = await account();
  const error = (error, status = 400) => Response.json({ error }, { status });
  if (!user) return error("Sign in with GitHub first.", 401);
  if (
    req.headers.get("content-type") !== "application/json" ||
    Number(req.headers.get("content-length")) > 2900000
  )
    return error("Expected JSON under 2.9 MB.", 415);
  try {
    const input = await req.json();
    const { action, id } = input;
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
    if (action === "claim") return Response.json({ id: claim(db(), user, id) });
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
