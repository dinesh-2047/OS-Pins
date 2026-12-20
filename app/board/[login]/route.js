import sharp from "sharp";
import { published } from "@/lib/server";
import { layout, backgrounds } from "@/lib/pins.mjs";
import { raster, imageResponse } from "@/lib/render";

export const dynamic = "force-dynamic";
export async function GET(req, { params }) {
  const login = (await params).login.replace(/\.png$/i, "");
  const [board] = published(login);
  if (!board) return new Response(null, { status: 404 });

  const points = layout(board);
  const layers = [];
  for (const id of board.ids) {
    const { size, rotation, x, y } = points[id];
    const award = board.awards.find((a) => a.id === id);
    const input = await raster(id, award, size);
    const rotated = await sharp(input)
      .rotate(rotation, { background: "#00000000" })
      .png()
      .toBuffer({ resolveWithObject: true });
    layers.push({
      input: rotated.data,
      left: Math.round(x - rotated.info.width / 2),
      top: Math.round(y - rotated.info.height / 2),
    });
  }
  const base = Buffer.from(
    `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="400"><defs><pattern id="grid" width="20" height="20" patternUnits="userSpaceOnUse"><circle cx="10" cy="10" r="1.2" fill="#918ab6" opacity=".35"/></pattern></defs><rect width="1200" height="400" fill="${backgrounds[board.theme]}"/><rect width="1200" height="400" fill="url(#grid)"/></svg>`,
  );
  const png = await sharp(base).composite(layers).png().toBuffer();
  return imageResponse(png);
}
