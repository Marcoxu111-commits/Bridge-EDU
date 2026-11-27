import { NextResponse, type NextRequest } from "next/server";
import { getCurrentUser } from "@/lib/auth/server";
import {
  getSession,
  listAttendance,
  setAttendance,
} from "@/lib/data/scheduling";
import {
  listEnrollmentsForClass,
} from "@/lib/data/library";
import type { AttendanceStatus } from "@/lib/types";

export async function GET(
  req: NextRequest,
  ctx: { params: Promise<{ id: string }> },
) {
  const user = await getCurrentUser(req);
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await ctx.params;
  const rows = await listAttendance(id);
  return NextResponse.json({ attendance: rows });
}

export async function PUT(
  req: NextRequest,
  ctx: { params: Promise<{ id: string }> },
) {
  const user = await getCurrentUser(req);
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await ctx.params;
  const session = await getSession(id);
  if (!session) return NextResponse.json({ error: "Not found" }, { status: 404 });
  if (user.profile.role !== "admin" && session.tutor_id !== user.profile.id) {
    return NextResponse.json(
      { error: "Only the tutor or an admin records attendance" },
      { status: 403 },
    );
  }

  const body = (await req.json().catch(() => null)) as {
    records?: {
      student_id: string;
      status: AttendanceStatus;
      minutes: number;
      participation: number | null;
    }[];
  } | null;
  if (!body?.records?.length) {
    return NextResponse.json({ error: "records required" }, { status: 400 });
  }

  let validStudentIds: string[];
  if (session.student_id) {
    validStudentIds = [session.student_id];
  } else if (session.class_id) {
    validStudentIds = (
      await listEnrollmentsForClass(session.class_id)
    ).map((e) => e.student_id);
  } else {
    validStudentIds = [];
  }
  const rows = body.records
    .filter((r) => validStudentIds.includes(r.student_id))
    .map((r) => ({
      session_id: id,
      student_id: r.student_id,
      status: r.status,
      minutes: r.minutes,
      participation: r.participation,
      recorded_by: user.profile.id,
    }));
  await setAttendance(id, rows);
  return NextResponse.json({ ok: true });
}
