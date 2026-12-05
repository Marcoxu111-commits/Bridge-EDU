import { isDemoMode, supabaseAdmin } from "@/lib/supabase/server";
import { demoStore, nextId } from "@/lib/demo/store";
import { bandForGrade, getDiagnosticItems } from "@/lib/diagnostics/banks";
import type {
  AssessmentAttempt,
  DiagnosticSubject,
  StudentProgress,
} from "@/lib/types";

function skillPct(
  skill_scores: Record<string, { correct: number; total: number }> | null,
): Record<string, number> {
  if (!skill_scores) return {};
  const out: Record<string, number> = {};
  for (const [skill, v] of Object.entries(skill_scores)) {
    out[skill] = v.total > 0 ? Math.round((v.correct / v.total) * 100) : 0;
  }
  return out;
}

export async function listAssessmentsForStudent(
  studentId: string,
): Promise<AssessmentAttempt[]> {
  if (isDemoMode()) {
    return demoStore()
      .assessments.filter((a) => a.student_id === studentId)
      .sort((a, b) => a.started_at.localeCompare(b.started_at));
  }
  const { data, error } = await supabaseAdmin()
    .from("assessment_attempts")
    .select("*")
    .eq("student_id", studentId)
    .order("started_at", { ascending: true });
  if (error) throw new Error(error.message);
  return (data ?? []) as AssessmentAttempt[];
}

export async function startAssessment(
  studentId: string,
  subject: DiagnosticSubject,
  gradeLevel: number,
): Promise<AssessmentAttempt> {
  const existing = await listAssessmentsForStudent(studentId);
  const kind = existing.some((attempt) => attempt.subject === subject && attempt.submitted_at)
    ? "followup"
    : "initial";
  const band = bandForGrade(gradeLevel);
  const items = getDiagnosticItems(subject, band.key);
  const attempt: AssessmentAttempt = {
    id: nextId("att"),
    student_id: studentId,
    subject,
    grade_band: band.key,
    kind,
    item_ids: items.map((i) => i.id),
    answers: [],
    correct: [],
    score_pct: null,
    skill_scores: null,
    started_at: new Date().toISOString(),
    submitted_at: null,
  };
  if (isDemoMode()) {
    demoStore().assessments.push(attempt);
    return attempt;
  }
  const { error } = await supabaseAdmin()
    .from("assessment_attempts")
    .insert(attempt);
  if (error) throw new Error(error.message);
  return attempt;
}

export async function submitAssessment(
  attempt: AssessmentAttempt,
  answers: number[],
): Promise<AssessmentAttempt> {
  const items = getAttemptItems(attempt);
  const correct = items.map(
    (item, i) => answers[i] === item.answer,
  );
  const skill_scores: Record<string, { correct: number; total: number }> = {};
  items.forEach((item, i) => {
    const entry = skill_scores[item.skill] ?? { correct: 0, total: 0 };
    entry.total += 1;
    if (correct[i]) entry.correct += 1;
    skill_scores[item.skill] = entry;
  });
  const scorePct = Math.round(
    (correct.filter(Boolean).length / Math.max(items.length, 1)) * 100,
  );
  const patch = {
    answers,
    correct,
    score_pct: scorePct,
    skill_scores,
    submitted_at: new Date().toISOString(),
  };
  if (isDemoMode()) {
    Object.assign(attempt, patch);
    return attempt;
  }
  const { data, error } = await supabaseAdmin()
    .from("assessment_attempts")
    .update(patch)
    .eq("id", attempt.id)
    .eq("student_id", attempt.student_id)
    .is("submitted_at", null)
    .select()
    .maybeSingle();
  if (error) throw new Error(error.message);
  const saved = (data as AssessmentAttempt | null) ?? await getAttempt(attempt.id);
  if (!saved?.submitted_at) throw new Error("Assessment could not be saved");
  return saved;
}

export async function getAttempt(
  attemptId: string,
): Promise<AssessmentAttempt | null> {
  if (isDemoMode()) {
    return demoStore().assessments.find((a) => a.id === attemptId) ?? null;
  }
  const { data } = await supabaseAdmin()
    .from("assessment_attempts")
    .select("*")
    .eq("id", attemptId)
    .maybeSingle();
  return (data as AssessmentAttempt) ?? null;
}

function getAttemptItems(attempt: AssessmentAttempt) {
  const allItems = getDiagnosticItems(
    attempt.subject,
    attempt.grade_band,
  );
  const byId = new Map(allItems.map((i) => [i.id, i]));
  return attempt.item_ids
    .map((id) => byId.get(id))
    .filter((i): i is NonNullable<typeof i> => Boolean(i));
}

export async function getStudentProgress(
  studentId: string,
  subject?: DiagnosticSubject,
): Promise<StudentProgress> {
  const attempts = (await listAssessmentsForStudent(studentId))
    .filter((a) => a.submitted_at && (subject ? a.subject === subject : true))
    .sort((a, b) => (a.submitted_at ?? "").localeCompare(b.submitted_at ?? ""));

  const initial = attempts[0] ?? null;
  const latest = attempts[attempts.length - 1] ?? null;
  const delta =
    initial && latest && initial.id !== latest.id
      ? (latest.score_pct ?? 0) - (initial.score_pct ?? 0)
      : null;

  const skill_trends: StudentProgress["skill_trends"] = {};
  const initialSkills = skillPct(initial?.skill_scores ?? null);
  const latestSkills = skillPct(latest?.skill_scores ?? null);
  for (const skill of new Set([...Object.keys(initialSkills), ...Object.keys(latestSkills)])) {
    skill_trends[skill] = {
      initial: initialSkills[skill] ?? null,
      latest: latestSkills[skill] ?? null,
    };
  }

  const store = isDemoMode() ? demoStore() : null;
  let sessions, attendance;
  if (store) {
    sessions = store.sessions.filter((s) => s.student_id === studentId || s.class_id);
    attendance = store.attendance.filter((ad) => ad.student_id === studentId);
  } else {
    const [sRes, adRes] = await Promise.all([
      supabaseAdmin().from("sessions").select("*"),
      supabaseAdmin()
        .from("attendance_records")
        .select("*")
        .eq("student_id", studentId),
    ]);
    sessions = sRes.data ?? [];
    attendance = adRes.data ?? [];
  }

  const now = Date.now();
  const pastSessions = sessions.filter(
    (s) =>
      new Date(s.starts_at).getTime() < now &&
      (s.student_id === studentId ||
        (s.class_id &&
          attendance.some(
            (ad) => ad.session_id === s.id && ad.student_id === studentId,
          ))),
  );
  const attended = attendance.filter(
    (ad) => ad.status === "present" || ad.status === "late",
  ).length;
  const attendanceRate =
    pastSessions.length > 0 ? Math.round((attended / pastSessions.length) * 100) : null;
  const participationScores = attendance
    .map((ad) => ad.participation)
    .filter((p): p is number => p !== null);
  const participationAvg = participationScores.length
    ? Math.round(
        (participationScores.reduce((a, b) => a + b, 0) /
          participationScores.length) *
          10,
      ) / 10
    : null;

  return {
    initial_score: initial?.score_pct ?? null,
    latest_score: latest?.score_pct ?? null,
    delta_growth: delta,
    attempts: attempts.map((a) => ({
      id: a.id,
      subject: a.subject,
      kind: a.kind,
      score_pct: a.score_pct ?? 0,
      submitted_at: a.submitted_at ?? a.started_at,
    })),
    skill_trends,
    attendance_rate: attendanceRate,
    participation_avg: participationAvg,
  };
}
