import { db } from "@/lib/server";
export async function GET(req, { params }) {
  const { id } = await params;
  const image = db()
    .prepare("SELECT artwork FROM badges WHERE id=?")
    .get(id)?.artwork;
  if (!image) return new Response(null, { status: 404 });
  return new Response(image, {
    headers: {
      "Content-Type": "image/webp",
      "Cache-Control": "public,max-age=86400",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
