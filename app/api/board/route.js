import { inventory } from "@/lib/awards.mjs";
import { account, save, db } from "@/lib/server";
import { normalize } from "@/lib/pins.mjs";
export async function PUT(req) {
  const user = await account();
  if (!user) return new Response(null, { status: 401 });
  if (req.headers.get("content-type") !== "application/json")
    return new Response(null, { status: 415 });
  let board;
  try {
    board = normalize(await req.json());
  } catch {
    return new Response(null, { status: 400 });
  }
  const owned = new Set(inventory(db(), user.id).map((a) => a.id));
  if (board.ids.some((id) => typeof id === "string" && !owned.has(id)))
    return new Response(null, { status: 403 });
  save(user, board);
  return Response.json(board);
}
