import { NextResponse, type NextRequest } from "next/server";
import { getCurrentUser } from "@/lib/auth/server";
import { suggestTutors } from "@/lib/data/scheduling";

export async function GET(req: NextRequest) {
  const user = await getCurrentUser(req);
  if (!user || user.profile.role !== "student") {
    return NextResponse.json(
      { error: "Only students can request tutor suggestions" },
      { status: 403 },
    );
  }
  const student = user.student;
  const suggestions = await suggestTutors({
    subjects: student?.subjects_needed ?? [],
    gradeLevel: student?.grade_level ?? 9,
    languages: student?.languages ?? ["English"],
    region: student?.region ?? null,
  });
  return NextResponse.json({ suggestions });
}
