import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { getCurrentUser } from "@/lib/auth/server";
import { generateLessonPlan } from "@/lib/ai/generate";

const schema = z.object({
  subject: z.string().min(1),
  topic: z.string().min(1),
  grade_level: z.number().int().min(1).max(12),
  student_context: z.string().nullable().optional(),
});

export async function POST(req: NextRequest) {
  const user = await getCurrentUser(req);
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid body" }, { status: 400 });
  }
  const plan = await generateLessonPlan({
    subject: parsed.data.subject,
    topic: parsed.data.topic,
    gradeLevel: parsed.data.grade_level,
    studentContext: parsed.data.student_context ?? null,
  });
  return NextResponse.json({ plan });
}
