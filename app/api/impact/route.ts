import { NextResponse, type NextRequest } from "next/server";
import { getCurrentUser } from "@/lib/auth/server";
import { getVolunteerSummary } from "@/lib/data/scheduling";
import { getOrgStats } from "@/lib/data/community";

export async function GET(req: NextRequest) {
  const user = await getCurrentUser(req);
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  if (user.profile.role === "tutor") {
    const summary = await getVolunteerSummary(
      user.profile.id,
      user.tutor?.weekly_cap_minutes ?? 240,
    );
    return NextResponse.json({ summary });
  }
  if (user.profile.role === "admin") {
    const tutorId = req.nextUrl.searchParams.get("tutorId");
    if (tutorId) {
      const summary = await getVolunteerSummary(tutorId, 300);
      return NextResponse.json({ summary });
    }
    const stats = await getOrgStats();
    return NextResponse.json({ stats });
  }
  return NextResponse.json({ error: "Forbidden" }, { status: 403 });
}
