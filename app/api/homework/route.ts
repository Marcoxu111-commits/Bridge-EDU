import { NextResponse, type NextRequest } from "next/server";
import { getCurrentUser } from "@/lib/auth/server";
import { listSubmissionsByStudent, submitHomework } from "@/lib/data/library";

export async function GET(req: NextRequest) {
  const user = await getCurrentUser(req);
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const studentId =
    user.profile.role === "student"
      ? user.profile.id
      : req.nextUrl.searchParams.get("studentId");
  if (!studentId) {
    return NextResponse.json({ error: "studentId required" }, { status: 400 });
  }
  const submissions = await listSubmissionsByStudent(studentId);
  return NextResponse.json({ submissions });
}

export async function POST(req: NextRequest) {
  const user = await getCurrentUser(req);
  if (!user || user.profile.role !== "student") {
    return NextResponse.json({ error: "Only students submit homework" }, { status: 403 });
  }
  const body = (await req.json().catch(() => null)) as {
    homework_id?: string;
    note?: string | null;
  } | null;
  if (!body?.homework_id) {
    return NextResponse.json({ error: "homework_id required" }, { status: 400 });
  }
  const submission = await submitHomework(
    body.homework_id,
    user.profile.id,
    body.note ?? null,
  );
  return NextResponse.json({ submission });
}
