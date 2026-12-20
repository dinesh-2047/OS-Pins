import limiter from "@/lib/rate-limiter";
import { requestJSON } from "@/lib/server";
import { suggestions } from "@/lib/pins.mjs";
export async function GET(req) {
  if (!limiter.checkLimit(req).allowed)
    return Response.json(
      { error: "Too many requests. Try again in 15 minutes." },
      { status: 429 },
    );
  const { source, handle } = Object.fromEntries(req.nextUrl.searchParams);
  if (
    !handle ||
    !["github", "dev"].includes(source) ||
    !/^\w[\w-]{0,38}$/.test(handle)
  )
    return Response.json({ error: "Check your username." }, { status: 400 });
  try {
    const data =
      source === "dev"
        ? await requestJSON(
            "https://dev.to/api/articles?username=" + handle + "&per_page=5",
          )
        : await Promise.all(
            [
              "users/" + handle,
              "users/" + handle + "/repos?per_page=100&type=owner",
              "search/issues?q=author:" + handle + "+type:pr&per_page=1",
              "search/issues?q=author:" + handle + "+type:issue&per_page=1",
              "search/commits?q=author:" + handle + "&per_page=1",
            ].map((path) => requestJSON("https://api.github.com/" + path)),
          );
    return Response.json({ ids: suggestions(source, data) });
  } catch {
    return Response.json(
      {
        error:
          "Could not fetch public activity. Check the username or try again later.",
      },
      { status: 502 },
    );
  }
}
