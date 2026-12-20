import "server-only";
import sharp from "sharp";
import { db } from "./server";
import { Pin } from "@/components/Art";
export async function raster(id, award, size) {
  const { renderToStaticMarkup } = await import("react-dom/server");
  const source = award?.custom
    ? db().prepare("SELECT artwork FROM badges WHERE id=?").get(award.badge)
        .artwork
    : Buffer.from(renderToStaticMarkup(<Pin id={id} design={award?.design} />));
  return sharp(source, { density: 240 })
    .resize(size, size, { fit: "contain", background: "#00000000" })
    .png()
    .toBuffer();
}
export function imageResponse(png) {
  return new Response(png, {
    headers: {
      "Content-Type": "image/png",
      "Cache-Control": "public,max-age=60",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
