import { NextResponse, type NextRequest } from "next/server";
import { getCurrentUser } from "@/lib/auth/server";
import { listAvailability, setAvailability } from "@/lib/data/scheduling";

export async function GET(req: NextRequest) {
  const user = await getCurrentUser(req);
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const tutorId = req.nextUrl.searchParams.get("tutorId") ?? user.profile.id;
  const windows = await listAvailability(tutorId);
  return NextResponse.json({ windows });
}

export async function PUT(req: NextRequest) {
  const user = await getCurrentUser(req);
  if (!user || user.profile.role !== "tutor") {
    return NextResponse.json({ error: "Only tutors edit availability" }, { status: 403 });
  }
  const body = (await req.json().catch(() => null)) as {
    windows?: { weekday: number; start_minute: number; end_minute: number }[];
  } | null;
  if (!body?.windows || !Array.isArray(body.windows)) {
    return NextResponse.json({ error: "windows required" }, { status: 400 });
  }
  await setAvailability(user.profile.id, body.windows);
  return NextResponse.json({ ok: true });
}
