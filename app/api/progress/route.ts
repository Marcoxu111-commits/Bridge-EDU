import { NextResponse, type NextRequest } from "next/server";
import { getCurrentUser } from "@/lib/auth/server";
import { getStudentProgress } from "@/lib/data/learning";

export async function GET(req: NextRequest) {
  const user = await getCurrentUser(req);
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const param = req.nextUrl.searchParams.get("studentId");
  const studentId =
    user.profile.role === "student" ? user.profile.id : param;
  if (!studentId) {
    return NextResponse.json({ error: "studentId required" }, { status: 400 });
  }
  const subjectParam = req.nextUrl.searchParams.get("subject");
  const subject =
    subjectParam === "math" || subjectParam === "english" ? subjectParam : undefined;
  const progress = await getStudentProgress(studentId, subject);
  return NextResponse.json({ progress });
}
