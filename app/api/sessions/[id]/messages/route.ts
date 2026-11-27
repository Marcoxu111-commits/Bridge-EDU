import { NextResponse, type NextRequest } from "next/server";
import { getCurrentUser } from "@/lib/auth/server";
import {
  addSessionMessage,
  getSession,
  listSessionMessages,
} from "@/lib/data/scheduling";
import { getClass } from "@/lib/data/library";

export async function GET(
  req: NextRequest,
  ctx: { params: Promise<{ id: string }> },
) {
  const user = await getCurrentUser(req);
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await ctx.params;
  const messages = await listSessionMessages(id);
  return NextResponse.json({ messages });
}

export async function POST(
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
    klass?.tutor_id === user.profile.id ||
    klass?.supervisor_id === user.profile.id;
  if (!allowed) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const body = (await req.json().catch(() => null)) as { content?: string } | null;
  const content = body?.content?.trim();
  if (!content) {
    return NextResponse.json({ error: "content required" }, { status: 400 });
  }
  const message = await addSessionMessage(id, {
    id: user.profile.id,
    role: user.profile.role,
    name: user.profile.full_name,
  }, content.slice(0, 2000));
  return NextResponse.json({ message });
}
