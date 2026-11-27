import { NextResponse, type NextRequest } from "next/server";
import { getCurrentUser } from "@/lib/auth/server";
import { createFeedback, listFeedback, listSessionFeedback } from "@/lib/data/community";

export async function GET(req: NextRequest) {
  const user = await getCurrentUser(req);
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const sessionId = req.nextUrl.searchParams.get("sessionId");
  if (sessionId) {
    const entries = await listSessionFeedback(sessionId, user.profile.id);
    return NextResponse.json({ entries });
  }
  if (user.profile.role !== "admin") {
    return NextResponse.json({ error: "Admins only" }, { status: 403 });
  }
  const entries = await listFeedback();
  return NextResponse.json({ entries });
}

export async function POST(req: NextRequest) {
  const user = await getCurrentUser(req);
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const body = (await req.json().catch(() => null)) as {
    kind?: string;
    session_id?: string | null;
    about_user_id?: string | null;
    rating?: number;
    comment?: string | null;
    tags?: string[];
  } | null;
  if (!body?.rating || body.rating < 1 || body.rating > 5) {
    return NextResponse.json({ error: "rating must be 1-5" }, { status: 400 });
  }
  const kind = body.kind === "session" ? "session" : "platform";
  const entry = await createFeedback({
    kind,
    session_id: kind === "session" ? (body.session_id ?? null) : null,
    from_user_id: user.profile.id,
    from_role: user.profile.role,
    about_user_id: body.about_user_id ?? null,
    rating: Math.round(body.rating),
    comment: body.comment?.trim() || null,
    tags: body.tags ?? [],
  });
  return NextResponse.json({ entry });
}
