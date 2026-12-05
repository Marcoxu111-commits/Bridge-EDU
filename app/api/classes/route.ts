import { NextResponse, type NextRequest } from "next/server";
import { getCurrentUser } from "@/lib/auth/server";
import { createClass, listClasses } from "@/lib/data/library";

export async function GET() {
  const classes = await listClasses();
  return NextResponse.json({ classes: classes.filter((klass) => klass.subject.toLowerCase() === "english") });
}

export async function POST(req: NextRequest) {
  const user = await getCurrentUser(req);
  if (!user || user.profile.role !== "admin") {
    return NextResponse.json({ error: "Admins only" }, { status: 403 });
  }
  const body = (await req.json().catch(() => null)) as {
    name?: string;
    subject?: string;
    level?: string;
    curriculum_tag?: string | null;
    description?: string | null;
    tutor_id?: string | null;
    supervisor_id?: string | null;
  } | null;
  if (!body?.name || body.subject !== "English" || !body.level) {
    return NextResponse.json(
      { error: "Name, level, and the English subject are required." },
      { status: 400 },
    );
  }
  const klass = await createClass({
    id: `c-${Math.random().toString(36).slice(2, 10)}`,
    name: body.name,
    subject: body.subject,
    level: body.level,
    curriculum_tag: body.curriculum_tag ?? null,
    description: body.description ?? null,
    tutor_id: body.tutor_id ?? null,
    supervisor_id: body.supervisor_id ?? null,
    status: "active",
  });
  return NextResponse.json({ class: klass });
}
