import { NextResponse, type NextRequest } from "next/server";
import { getCurrentUser } from "@/lib/auth/server";
import { getSession, updateSessionStatus } from "@/lib/data/scheduling";
import { getClass } from "@/lib/data/library";
import type { SessionStatus } from "@/lib/types";

const STATUSES: SessionStatus[] = ["scheduled", "completed", "no_show", "cancelled"];

export async function GET(
  req: NextRequest,
  ctx: { params: Promise<{ id: string }> },
) {
  const user = await getCurrentUser(req);
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await ctx.params;
  const session = await getSession(id);
  if (!session) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const klass = session.class_id ? await getClass(session.class_id) : null;
  const allowed =
    user.profile.role === "admin" ||
    session.tutor_id === user.profile.id ||
    session.student_id === user.profile.id ||
    (klass?.tutor_id === user.profile.id) ||
    (klass?.supervisor_id === user.profile.id);
  if (!allowed) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  return NextResponse.json({ session, class: klass });
}

export async function PATCH(
  req: NextRequest,
  ctx: { params: Promise<{ id: string }> },
) {
  const user = await getCurrentUser(req);
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await ctx.params;
  const session = await getSession(id);
  if (!session) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const canManage =
    user.profile.role === "admin" || session.tutor_id === user.profile.id;
  if (!canManage) {
    return NextResponse.json(
      { error: "Only the tutor or an admin can update this session" },
      { status: 403 },
    );
  }
  const body = (await req.json().catch(() => null)) as {
    status?: string;
    notes?: string;
  } | null;
  if (body?.status && !STATUSES.includes(body.status as SessionStatus)) {
    return NextResponse.json({ error: "Invalid status" }, { status: 400 });
  }
  await updateSessionStatus(id, (body?.status ?? session.status) as SessionStatus, body?.notes);
  return NextResponse.json({ ok: true });
}
