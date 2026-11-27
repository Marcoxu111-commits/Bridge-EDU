import { NextResponse, type NextRequest } from "next/server";
import { getCurrentUser } from "@/lib/auth/server";
import { updateReportStatus } from "@/lib/data/community";
import type { ReportStatus } from "@/lib/types";

const STATUSES: ReportStatus[] = [
  "open",
  "under_review",
  "action_taken",
  "escalated",
  "closed",
];

export async function PATCH(
  req: NextRequest,
  ctx: { params: Promise<{ id: string }> },
) {
  const user = await getCurrentUser(req);
  if (!user || user.profile.role !== "admin") {
    return NextResponse.json({ error: "Admins only" }, { status: 403 });
  }
  const { id } = await ctx.params;
  const body = (await req.json().catch(() => null)) as {
    status?: string;
    review_notes?: string;
  } | null;
  if (!body?.status || !STATUSES.includes(body.status as ReportStatus)) {
    return NextResponse.json({ error: "Invalid status" }, { status: 400 });
  }
  await updateReportStatus(
    id,
    body.status as ReportStatus,
    body.review_notes ?? "",
    user.profile.id,
  );
  return NextResponse.json({ ok: true });
}
