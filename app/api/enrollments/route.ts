import { NextResponse, type NextRequest } from "next/server";
import { getCurrentUser } from "@/lib/auth/server";
import { listEnrollmentsForStudent } from "@/lib/data/library";

export async function GET(req: NextRequest) {
  const user = await getCurrentUser(req);
  if (!user || user.profile.role !== "student") {
    return NextResponse.json({ error: "Students only" }, { status: 403 });
  }
  const enrollments = await listEnrollmentsForStudent(user.profile.id);
  return NextResponse.json({ enrollments });
}
