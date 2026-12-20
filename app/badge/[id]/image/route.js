import { certificate } from "@/lib/awards.mjs";
import { db } from "@/lib/server";
import { raster, imageResponse } from "@/lib/render";
export const dynamic = "force-dynamic";
export async function GET(req, { params }) {
  const { id } = await params;
  const award = certificate(db(), id);
  if (!award || award.revoked) return new Response(null, { status: 404 });
  return imageResponse(await raster(id, award, 160));
}
