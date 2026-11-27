import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { getCurrentUser } from "@/lib/auth/server";
import {
  listAssessmentsForStudent,
  startAssessment,
  submitAssessment,
} from "@/lib/data/learning";
import { getDiagnosticItems } from "@/lib/diagnostics/banks";
import { generateAssessmentSummary } from "@/lib/ai/generate";

export async function GET(req: NextRequest) {
  const user = await getCurrentUser(req);
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const studentId =
    user.profile.role === "student"
      ? user.profile.id
      : (req.nextUrl.searchParams.get("studentId") ?? null);
  if (!studentId) {
    return NextResponse.json({ error: "studentId required" }, { status: 400 });
  }
  const attempts = await listAssessmentsForStudent(studentId);
  const withItems = attempts.map((a) => ({
    ...a,
    items: getDiagnosticItems(a.subject, a.grade_band).filter((i) =>
      a.item_ids.includes(i.id),
    ),
  }));
  return NextResponse.json({ attempts: withItems });
}

const submitSchema = z.object({
  action: z.literal("submit"),
  attemptId: z.string().min(1),
  answers: z.array(z.number().int()),
});
const startSchema = z.object({
  action: z.literal("start"),
  subject: z.enum(["math", "english"]),
});
const bodySchema = z.union([submitSchema, startSchema]);

export async function POST(req: NextRequest) {
  const user = await getCurrentUser(req);
  if (!user || user.profile.role !== "student") {
    return NextResponse.json(
      { error: "Only students take diagnostics" },
      { status: 403 },
    );
  }
  const parsed = bodySchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid body" }, { status: 400 });
  }

  if (parsed.data.action === "start") {
    const attempt = await startAssessment(
      user.profile.id,
      parsed.data.subject,
      user.student?.grade_level ?? 9,
    );
    return NextResponse.json({ attempt });
  }

  const attempt = await submitAssessment(parsed.data.attemptId, parsed.data.answers);
  const skillScores = attempt.skill_scores ?? {};
  const missedSkills = Object.entries(skillScores)
    .filter(([, v]) => v.correct < v.total)
    .map(([skill]) => skill);
  const improvedSkills = Object.entries(skillScores)
    .filter(([, v]) => v.correct === v.total)
    .map(([skill]) => skill);
  const summary = await generateAssessmentSummary({
    subject: attempt.subject === "math" ? "math" : "English",
    scorePct: attempt.score_pct ?? 0,
    missedSkills,
    improvedSkills,
  });
  return NextResponse.json({ attempt, summary });
}
