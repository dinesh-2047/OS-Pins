import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { config } from "@/lib/server";
export async function POST(req) {
  (await cookies()).delete("session");
  return NextResponse.redirect(new URL("/", config()?.url || req.url), 303);
}
