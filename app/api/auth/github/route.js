import limiter from "@/lib/rate-limiter";
import { NextResponse } from "next/server";
import { config, cookieOptions } from "@/lib/server";
export function GET(req) {
  if (!limiter.checkLimit(req).allowed)
    return Response.json(
      { error: "Too many requests. Try again in 15 minutes." },
      { status: 429 },
    );
  const cfg = config();
  if (!cfg) return NextResponse.redirect(new URL("/signin", req.url));
  const state = crypto.randomUUID();
  const url = new URL("https://github.com/login/oauth/authorize");
  url.search = new URLSearchParams({
    state,
    scope: "user:email read:org",
    client_id: cfg.id,
    redirect_uri: cfg.url,
  });
  const res = NextResponse.redirect(url);
  res.cookies.set("state", state, { ...cookieOptions(), maxAge: 600 });
  const target = req.nextUrl.searchParams.get("next") || "/profile";
  res.cookies.set(
    "after-login",
    /^\/(studio|claim\/[0-9a-f-]{36})$/.test(target) ? target : "/profile",
    { ...cookieOptions(), maxAge: 600 },
  );
  return res;
}
