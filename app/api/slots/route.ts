import { NextResponse, type NextRequest } from "next/server";
import { getCurrentUser } from "@/lib/auth/server";
import { generateSlots } from "@/lib/data/scheduling";

export async function GET(req: NextRequest) {
  const user = await getCurrentUser(req);
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const tutorId = req.nextUrl.searchParams.get("tutorId");
  const minutes = Number(req.nextUrl.searchParams.get("minutes") ?? 45);
  if (!tutorId) {
    return NextResponse.json({ error: "tutorId required" }, { status: 400 });
  }
  const slots = await generateSlots(tutorId, "America/Toronto", {
    sessionMinutes: Number.isFinite(minutes) ? minutes : 45,
    days: 14,
  });
  return NextResponse.json({ slots });
}
