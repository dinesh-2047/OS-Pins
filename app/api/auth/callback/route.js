import { register } from "@/lib/delivery.mjs";
import { sendQueued } from "@/lib/notifications";
import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { config, login, requestJSON, db } from "@/lib/server";
export async function GET(req) {
  const cfg = config(),
    jar = await cookies(),
    params = req.nextUrl.searchParams,
    state = jar.get("state")?.value,
    code = params.get("code");
  const target = jar.get("after-login")?.value || "/profile";
  jar.delete("after-login");
  jar.delete("state");
  try {
    if (!cfg || !state || state !== params.get("state") || !code) throw Error();
    const { access_token } = await requestJSON(
      "https://github.com/login/oauth/access_token",
      {
        method: "POST",
        headers: { Accept: "application/json" },
        body: new URLSearchParams({
          code,
          client_id: cfg.id,
          client_secret: cfg.secret,
          redirect_uri: cfg.url,
        }),
      },
    );
    if (!access_token) throw Error();
    const user = await requestJSON("https://api.github.com/user", {
      headers: { Authorization: "Bearer " + access_token },
    });
    const auth = { headers: { Authorization: "Bearer " + access_token } };
    const [emails, memberships] = await Promise.all([
      requestJSON("https://api.github.com/user/emails?per_page=100", auth),
      requestJSON(
        "https://api.github.com/user/memberships/orgs?state=active&per_page=100",
        auth,
      ).catch(() => []),
    ]);
    register(db(), user, emails, memberships);
    sendQueued();
    await login({ id: user.id, login: user.login });
    return NextResponse.redirect(
      new URL(
        /^\/(studio|claim\/[0-9a-f-]{36})$/.test(target) ? target : "/profile",
        cfg.url,
      ),
    );
  } catch {
    return NextResponse.redirect(new URL("/auth/error", cfg?.url || req.url));
  }
}
