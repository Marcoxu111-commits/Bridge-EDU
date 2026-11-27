import { NextResponse, type NextRequest } from "next/server";
import { getCurrentUser } from "@/lib/auth/server";
import { createReport, listReports } from "@/lib/data/community";
import type { ReportCategory, ReportSeverity } from "@/lib/types";

const CATEGORIES: ReportCategory[] = [
  "inappropriate_conduct",
  "safety_concern",
  "privacy_concern",
  "technical_issue",
  "other",
];
const SEVERITIES: ReportSeverity[] = ["low", "medium", "high", "critical"];

export async function GET(req: NextRequest) {
  const user = await getCurrentUser(req);
  if (!user || user.profile.role !== "admin") {
    return NextResponse.json({ error: "Admins only" }, { status: 403 });
  }
  const reports = await listReports();
  return NextResponse.json({ reports });
}

export async function POST(req: NextRequest) {
  const user = await getCurrentUser(req);
  const body = (await req.json().catch(() => null)) as {
    anonymous?: boolean;
    session_id?: string | null;
    class_id?: string | null;
    subject_user_id?: string | null;
    category?: string;
    severity?: string;
    details?: string;
  } | null;
  if (!body?.details?.trim() || !body.category) {
    return NextResponse.json(
      { error: "details and category are required" },
      { status: 400 },
    );
  }
  const category = CATEGORIES.includes(body.category as ReportCategory)
    ? (body.category as ReportCategory)
    : "other";
  const severity = SEVERITIES.includes(body.severity as ReportSeverity)
    ? (body.severity as ReportSeverity)
    : "medium";
  const anonymous = Boolean(body.anonymous);
  if (anonymous && !user) {
    // Anonymous public reports are allowed without an account.
  } else if (!user) {
    return NextResponse.json(
      { error: "Sign in, or choose anonymous reporting" },
      { status: 401 },
    );
  }
  const report = await createReport({
    reporter_id: anonymous ? null : (user?.profile.id ?? null),
    anonymous,
    session_id: body.session_id ?? null,
    class_id: body.class_id ?? null,
    subject_user_id: body.subject_user_id ?? null,
    category,
    severity,
    details: body.details.trim().slice(0, 4000),
  });
  return NextResponse.json({ report });
}
