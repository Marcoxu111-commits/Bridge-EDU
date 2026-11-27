import { NextResponse, type NextRequest } from "next/server";
import { DEMO_COOKIE } from "@/lib/auth/server";
import { isDemoMode } from "@/lib/supabase/server";

export async function POST(req: NextRequest) {
  if (!isDemoMode()) {
    return NextResponse.json({ error: "Demo mode is off" }, { status: 404 });
  }
  const body = (await req.json().catch(() => ({}))) as { user_id?: string };
  if (!body.user_id) {
    return NextResponse.json({ error: "user_id required" }, { status: 400 });
  }
  const res = NextResponse.json({ ok: true });
  res.cookies.set(DEMO_COOKIE, body.user_id, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  });
  return res;
}
