import { NextResponse, type NextRequest } from "next/server";
import { getCurrentUser } from "@/lib/auth/server";
import {
  enrollStudent,
  getClass,
  listEnrollmentsForClass,
  listEnrollmentsForStudent,
} from "@/lib/data/library";

export async function GET(
  req: NextRequest,
  ctx: { params: Promise<{ id: string }> },
) {
  const user = await getCurrentUser(req);
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await ctx.params;
  const klass = await getClass(id);
  if (!klass) return NextResponse.json({ error: "Not found" }, { status: 404 });
  const roster = await listEnrollmentsForClass(id);
  let myEnrollment = null;
  if (user.profile.role === "student") {
    const mine = await listEnrollmentsForStudent(user.profile.id);
    myEnrollment = mine.find((e) => e.class_id === id) ?? null;
  }
  return NextResponse.json({ class: klass, roster, myEnrollment });
}

export async function POST(
  req: NextRequest,
  ctx: { params: Promise<{ id: string }> },
) {
  const user = await getCurrentUser(req);
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await ctx.params;
  const klass = await getClass(id);
  if (!klass) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const body = (await req.json().catch(() => null)) as {
    student_id?: string;
    action?: "join" | "leave";
  } | null;

  let studentId = body?.student_id;
  if (user.profile.role === "student") {
    studentId = user.profile.id;
  } else if (user.profile.role !== "admin" || !studentId) {
    return NextResponse.json(
      { error: "Admins must pass student_id" },
      { status: 403 },
    );
  }
  if (body?.action === "leave") {
    return NextResponse.json({ error: "Not implemented" }, { status: 501 });
  }
  if (klass.subject.toLowerCase() !== "english") {
    return NextResponse.json({ error: "Enrollment is open for English classes only." }, { status: 400 });
  }
  await enrollStudent(id, studentId as string);
  return NextResponse.json({ ok: true });
}
