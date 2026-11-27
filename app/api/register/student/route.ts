import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { registerStudent } from "@/lib/data/people";
import { DEMO_COOKIE } from "@/lib/auth/server";
import { isDemoMode } from "@/lib/supabase/server";

const schema = z.object({
  full_name: z.string().min(2),
  email: z.string().email(),
  password: z.string().min(8),
  phone: z.string().nullable().optional(),
  grade_level: z.number().int().min(1).max(12),
  school: z.string().nullable().optional(),
  school_board: z.string().nullable().optional(),
  region: z.string().nullable().optional(),
  subjects_needed: z.array(z.string()).min(1),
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
  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid registration data" },
      { status: 400 },
    );
  }
  try {
    const input = {
      ...parsed.data,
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
    const res = NextResponse.json(result);
    if (isDemoMode()) {
      res.cookies.set(DEMO_COOKIE, result.id, {
        httpOnly: true,
        sameSite: "lax",
        path: "/",
        maxAge: 60 * 60 * 24 * 7,
      });
    }
    return res;
  } catch (e) {
    return NextResponse.json(
      { error: e instanceof Error ? e.message : "Registration failed" },
      { status: 500 },
    );
  }
}
