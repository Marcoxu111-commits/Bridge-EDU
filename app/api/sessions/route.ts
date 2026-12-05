import { NextResponse, type NextRequest } from "next/server";
import { getCurrentUser } from "@/lib/auth/server";
import { listAssessmentsForStudent } from "@/lib/data/learning";
import { ENGLISH_REQUIRED_MESSAGE, hasCompletedEnglish } from "@/lib/diagnostics/english-requirement";
import { createSession, listSessions } from "@/lib/data/scheduling";
import { listEnrollmentsForStudent } from "@/lib/data/library";

export async function GET(req: NextRequest) {
  const user = await getCurrentUser(req);
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const params = req.nextUrl.searchParams;
  const filter: Parameters<typeof listSessions>[0] = {};
  if (user.profile.role === "student") {
    const enrollments = await listEnrollmentsForStudent(user.profile.id);
    const classIds = enrollments.map((e) => e.class_id);
    const [own, classSessions] = await Promise.all([
      listSessions({ student_id: user.profile.id, from: filter.from, to: filter.to }),
      classIds.length
        ? listSessions({ class_ids: classIds, from: filter.from, to: filter.to })
        : Promise.resolve([]),
    ]);
    const merged = [...new Map([...own, ...classSessions].map((s) => [s.id, s])).values()];
    const status = params.get("status");
    const filtered = status
      ? merged.filter((s) => s.status === status)
      : merged;
    return NextResponse.json({ sessions: filtered.sort((a, b) => a.starts_at.localeCompare(b.starts_at)) });
  } else if (user.profile.role === "tutor") {
    filter.tutor_id = user.profile.id;
  } else if (params.get("tutorId") || params.get("studentId")) {
    filter.tutor_id = params.get("tutorId") ?? undefined;
    filter.student_id = params.get("studentId") ?? undefined;
  }
  filter.from = params.get("from") ?? undefined;
  filter.to = params.get("to") ?? undefined;
  const status = params.get("status");
  if (status === "scheduled" || status === "completed" || status === "cancelled" || status === "no_show") {
    filter.status = status;
  }
  const sessions = await listSessions(filter);
  return NextResponse.json({ sessions });
}

export async function POST(req: NextRequest) {
  const user = await getCurrentUser(req);
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = (await req.json().catch(() => null)) as {
    title?: string;
    subject?: string;
    tutor_id?: string;
    student_id?: string | null;
    class_id?: string | null;
    starts_at?: string;
    duration_minutes?: number;
    repeat_weeks?: number;
  } | null;
  if (!body?.title || body.subject !== "English" || !body.tutor_id || !body.starts_at) {
    return NextResponse.json(
      { error: "Title, tutor, start time, and the English subject are required." },
      { status: 400 },
    );
  }

  let studentId = body.student_id ?? null;
  if (user.profile.role === "student") {
    studentId = user.profile.id;
  } else if (user.profile.role !== "admin") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  if (user.profile.role === "student" &&
    !hasCompletedEnglish(await listAssessmentsForStudent(user.profile.id))) {
    return NextResponse.json({ error: ENGLISH_REQUIRED_MESSAGE }, { status: 403 });
  }

  const sessions = await createSession({
    title: body.title,
    subject: body.subject,
    tutor_id: body.tutor_id,
    student_id: studentId,
    class_id: body.class_id ?? null,
    starts_at: body.starts_at,
    duration_minutes: body.duration_minutes ?? 45,
    repeat_weeks: Math.max(1, Math.min(8, body.repeat_weeks ?? 1)),
  });
  return NextResponse.json({ sessions });
}
