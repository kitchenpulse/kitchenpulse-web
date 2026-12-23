import { NextResponse } from "next/server";
import {
  buildSetSessionCookie,
  createSessionToken,
  isAdminConfigured,
  verifyAdminPassword,
} from "@/lib/tickets/auth";

export const runtime = "nodejs";

export async function POST(req: Request) {
  if (!isAdminConfigured()) {
    return NextResponse.json(
      { error: "Support admin password is not configured on the server." },
      { status: 503 },
    );
  }

  const body = (await req.json().catch(() => ({}))) as { password?: unknown };
  const password = typeof body.password === "string" ? body.password : "";

  if (!verifyAdminPassword(password)) {
    return NextResponse.json(
      { error: "Incorrect password." },
      { status: 401 },
    );
  }

  const token = createSessionToken();
  if (!token) {
    return NextResponse.json(
      { error: "Could not create session." },
      { status: 500 },
    );
  }

  const res = NextResponse.json({ ok: true }, { status: 200 });
  res.headers.set("Set-Cookie", buildSetSessionCookie(token));
  res.headers.set("Cache-Control", "no-store");
  return res;
}
