import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { registerStudent } from "@/lib/data/people";
import { isDemoMode } from "@/lib/supabase/server";

import { ageFromBirthDate } from "@/lib/student-birth-date";

const schema = z.object({
  full_name: z.string().trim().min(2),
  date_of_birth: z.string(),
  email: z.string().email(),
  password: z.string().min(8),
  phone: z.string().nullable().optional(),
  grade_level: z.number().int().min(1).max(12),
  school: z.string().nullable().optional(),
  school_board: z.string().nullable().optional(),
  region: z.string().nullable().optional(),
  subjects_needed: z.array(z.literal("English")).length(1),
  languages: z.array(z.string()).min(1),
  weekly_minutes_target: z.number().int().min(15).max(600),
  connection_quality: z.enum(["good", "limited", "low_data"]),
  learning_needs: z.string().nullable().optional(),
  guardian_name: z.string().nullable().optional(),
  guardian_email: z.string().nullable().optional(),
  guardian_phone: z.string().nullable().optional(),
  consent_status: z.enum(["granted", "pending"]),
});

export async function POST(req: NextRequest) {
  if (isDemoMode()) {
    return NextResponse.json({ error: "Registration is unavailable until Bridge EDU is connected to its account service." }, { status: 503 });
  }
  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid registration data" },
      { status: 400 },
    );
  }
  const { date_of_birth, ...registration } = parsed.data;
  const age = ageFromBirthDate(date_of_birth);
  if (age === null) {
    return NextResponse.json({ error: "Enter a valid date of birth." }, { status: 400 });
  }
  if (registration.consent_status !== "granted" || (age < 16 && (
    (registration.guardian_name?.trim().length ?? 0) < 2 ||
    !z.string().email().safeParse(registration.guardian_email?.trim()).success
  ))) {
    return NextResponse.json({ error: "Complete the required consent and guardian information." }, { status: 400 });
  }
  try {
    const input = {
      ...registration,
      phone: parsed.data.phone ?? null,
      school: parsed.data.school ?? null,
      school_board: parsed.data.school_board ?? null,
      region: parsed.data.region ?? null,
      learning_needs: parsed.data.learning_needs ?? null,
      guardian_name: parsed.data.guardian_name ?? null,
      guardian_email: parsed.data.guardian_email ?? null,
      guardian_phone: parsed.data.guardian_phone ?? null,
    };
    const result = await registerStudent(input);
    return NextResponse.json(result);
  } catch (e) {
    return NextResponse.json(
      { error: e instanceof Error ? e.message : "Registration failed" },
      { status: 500 },
    );
  }
}
