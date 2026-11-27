import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { getCurrentUser } from "@/lib/auth/server";
import { listPeople, setTutorStatus } from "@/lib/data/people";
import { getOrgStats } from "@/lib/data/community";

export async function GET(req: NextRequest) {
  const user = await getCurrentUser(req);
  if (!user || user.profile.role !== "admin") {
    return NextResponse.json({ error: "Admins only" }, { status: 403 });
  }
  const [people, stats] = await Promise.all([listPeople(), getOrgStats()]);
  return NextResponse.json({ people, stats });
}

const patchSchema = z.object({
  tutor_id: z.string().min(1),
  status: z.enum(["pending_review", "active", "suspended"]),
  review_notes: z.string().nullable().optional(),
});

export async function PATCH(req: NextRequest) {
  const user = await getCurrentUser(req);
  if (!user || user.profile.role !== "admin") {
    return NextResponse.json({ error: "Admins only" }, { status: 403 });
  }
  const parsed = patchSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid body" }, { status: 400 });
  }
  await setTutorStatus(
    parsed.data.tutor_id,
    parsed.data.status,
    parsed.data.review_notes ?? null,
  );
  return NextResponse.json({ ok: true });
}
