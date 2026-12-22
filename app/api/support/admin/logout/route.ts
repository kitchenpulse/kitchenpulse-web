import { NextResponse } from "next/server";
import { buildClearSessionCookie } from "@/lib/tickets/auth";

export const runtime = "nodejs";

export async function POST() {
  const res = NextResponse.json({ ok: true }, { status: 200 });
  res.headers.set("Set-Cookie", buildClearSessionCookie());
  res.headers.set("Cache-Control", "no-store");
  return res;
}
