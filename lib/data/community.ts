import { isDemoMode, supabaseAdmin } from "@/lib/supabase/server";
import { demoStore, nextId } from "@/lib/demo/store";
import type {
  AssessmentAttempt,
  FeedbackEntry,
  OrgStats,
  Profile,
  ReportCategory,
  ReportSeverity,
  ReportStatus,
  SafeguardingReport,
  Session,
} from "@/lib/types";

export async function createFeedback(
  entry: Omit<FeedbackEntry, "id" | "created_at">,
): Promise<FeedbackEntry> {
  const full: FeedbackEntry = {
    ...entry,
    id: nextId("fb"),
    created_at: new Date().toISOString(),
  };
  if (isDemoMode()) {
    demoStore().feedback.push(full);
    return full;
  }
  const { data, error } = await supabaseAdmin()
    .from("feedback_entries")
    .insert(full)
    .select()
    .single();
  if (error) throw new Error(error.message);
  return data as FeedbackEntry;
}

export async function listFeedback(): Promise<FeedbackEntry[]> {
  if (isDemoMode()) {
    return [...demoStore().feedback].sort((a, b) =>
      b.created_at.localeCompare(a.created_at),
    );
  }
  const { data, error } = await supabaseAdmin()
    .from("feedback_entries")
    .select("*")
    .order("created_at", { ascending: false });
  if (error) throw new Error(error.message);
  return (data ?? []) as FeedbackEntry[];
}

export async function listSessionFeedback(
  sessionId: string,
  fromUserId: string,
): Promise<FeedbackEntry[]> {
  if (isDemoMode()) {
    return demoStore().feedback.filter(
      (f) => f.session_id === sessionId && f.from_user_id === fromUserId,
    );
  }
  const { data, error } = await supabaseAdmin()
    .from("feedback_entries")
    .select("*")
    .eq("session_id", sessionId)
    .eq("from_user_id", fromUserId);
  if (error) throw new Error(error.message);
  return (data ?? []) as FeedbackEntry[];
}

export async function createReport(
  input: {
    reporter_id: string | null;
    anonymous: boolean;
    session_id: string | null;
    class_id: string | null;
    subject_user_id: string | null;
    category: ReportCategory;
    severity: ReportSeverity;
    details: string;
  },
): Promise<SafeguardingReport> {
  const now = new Date().toISOString();
  const report: SafeguardingReport = {
    ...input,
    id: nextId("rep"),
    status: "open",
    review_notes: null,
    reviewed_by: null,
    created_at: now,
    updated_at: now,
  };
  if (isDemoMode()) {
    demoStore().reports.push(report);
    return report;
  }
  const { data, error } = await supabaseAdmin()
    .from("safeguarding_reports")
    .insert(report)
    .select()
    .single();
  if (error) throw new Error(error.message);
  return data as SafeguardingReport;
}

export async function listReports(): Promise<SafeguardingReport[]> {
  if (isDemoMode()) {
    return [...demoStore().reports].sort((a, b) =>
      b.created_at.localeCompare(a.created_at),
    );
  }
  const { data, error } = await supabaseAdmin()
    .from("safeguarding_reports")
    .select("*")
    .order("created_at", { ascending: false });
  if (error) throw new Error(error.message);
  return (data ?? []) as SafeguardingReport[];
}

export async function updateReportStatus(
  id: string,
  status: ReportStatus,
  reviewNotes: string,
  reviewedBy: string,
): Promise<void> {
  if (isDemoMode()) {
    const store = demoStore();
    const report = store.reports.find((r) => r.id === id);
    if (!report) throw new Error("Report not found");
    report.status = status;
    report.review_notes = reviewNotes;
    report.reviewed_by = reviewedBy;
    report.updated_at = new Date().toISOString();
    return;
  }
  const { error } = await supabaseAdmin()
    .from("safeguarding_reports")
    .update({
      status,
      review_notes: reviewNotes,
      reviewed_by: reviewedBy,
      updated_at: new Date().toISOString(),
    })
    .eq("id", id);
  if (error) throw new Error(error.message);
}

export async function getOrgStats(): Promise<OrgStats> {
  const store = isDemoMode() ? demoStore() : null;
  type AttemptRow = Pick<
    AssessmentAttempt,
    "id" | "student_id" | "submitted_at" | "score_pct" | "kind" | "subject"
  >;
  let profiles: Profile[];
  let sessions: Session[];
  let reports: SafeguardingReport[];
  let feedback: FeedbackEntry[];
  let assessments: AttemptRow[];

  if (store) {
    profiles = store.profiles;
    sessions = store.sessions;
    reports = store.reports;
    feedback = store.feedback;
    assessments = store.assessments;
  } else {
    const db = supabaseAdmin();
    const [pRes, sRes, rRes, fRes, aRes] = await Promise.all([
      db.from("profiles").select("*"),
      db.from("sessions").select("*"),
      db.from("safeguarding_reports").select("*"),
      db.from("feedback_entries").select("*"),
      db.from("assessment_attempts").select("id,student_id,submitted_at,score_pct,kind,subject"),
    ]);
    profiles = (pRes.data ?? []) as Profile[];
    sessions = (sRes.data ?? []) as Session[];
    reports = (rRes.data ?? []) as SafeguardingReport[];
    feedback = (fRes.data ?? []) as FeedbackEntry[];
    assessments = (aRes.data ?? []) as AttemptRow[];
  }

  const completed = sessions.filter((s) => s.status === "completed");
  const volunteerMinutes = completed.reduce((sum, s) => {
    const end = new Date(s.ends_at).getTime();
    const start = new Date(s.starts_at).getTime();
    return sum + Math.round((end - start) / 60000);
  }, 0);

  const deltas: number[] = [];
  const byStudentSubject = new Map<string, typeof assessments>();
  for (const a of assessments) {
    if (!a.submitted_at || a.score_pct === null) continue;
    const key = `${a.student_id}:${a.subject}`;
    const list = byStudentSubject.get(key) ?? [];
    list.push(a);
    byStudentSubject.set(key, list);
  }
  for (const list of byStudentSubject.values()) {
    if (list.length < 2) continue;
    list.sort((a, b) => (a.submitted_at ?? "").localeCompare(b.submitted_at ?? ""));
    const initial = list[0];
    const latest = list[list.length - 1];
    if (initial.id !== latest.id && initial.score_pct !== null && latest.score_pct !== null) {
      deltas.push(latest.score_pct - initial.score_pct);
    }
  }

  return {
    students: profiles.filter((p) => p.role === "student").length,
    tutors_active: profiles.filter(
      (p) =>
        p.role === "tutor" &&
        (store?.tutors.find((t) => t.user_id === p.id) ?? { status: "active" as const })
          .status === "active",
    ).length,
    tutors_pending: profiles.filter(
      (p) =>
        p.role === "tutor" &&
        (store?.tutors.find((t) => t.user_id === p.id) ?? { status: "pending_review" as const })
          .status === "pending_review",
    ).length,
    sessions_completed: completed.length,
    sessions_upcoming: sessions.filter(
      (s) => s.status === "scheduled" && new Date(s.starts_at) > new Date(),
    ).length,
    volunteer_hours: Math.round((volunteerMinutes / 60) * 10) / 10,
    avg_delta_growth: deltas.length
      ? Math.round((deltas.reduce((a, b) => a + b, 0) / deltas.length) * 10) / 10
      : null,
    open_reports: reports.filter(
      (r) => r.status === "open" || r.status === "under_review",
    ).length,
    open_feedback: feedback.filter((f) => f.kind === "platform").length,
  };
}
