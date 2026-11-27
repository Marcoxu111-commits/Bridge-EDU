import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { registerTutor } from "@/lib/data/people";
import { DEMO_COOKIE } from "@/lib/auth/server";
import { isDemoMode } from "@/lib/supabase/server";

const schema = z.object({
  full_name: z.string().min(2),
  email: z.string().email(),
  password: z.string().min(8),
  phone: z.string().nullable().optional(),
  school: z.string().nullable().optional(),
  grade_level: z.number().int().min(9).max(12).nullable().optional(),
  bio: z.string().nullable().optional(),
  subjects: z.array(z.string()).min(1),
  teach_grade_levels: z.array(z.number().int()).min(1),
  languages: z.array(z.string()).min(1),
  daily_cap_minutes: z.number().int().min(15).max(600),
  weekly_cap_minutes: z.number().int().min(15).max(1200),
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
      grade_level: parsed.data.grade_level ?? null,
      bio: parsed.data.bio ?? null,
    };
    const result = await registerTutor(input);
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
