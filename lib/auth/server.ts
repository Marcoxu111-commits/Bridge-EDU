import type { NextRequest } from "next/server";
import type { Profile, StudentProfile, TutorProfile } from "@/lib/types";
import { isDemoMode, supabaseAdmin } from "@/lib/supabase/server";

export const DEMO_COOKIE = "bridge_demo_uid";

export interface CurrentUser {
  profile: Profile;
  student: StudentProfile | null;
  tutor: TutorProfile | null;
  englishOnboarding: boolean;
}

export async function getCurrentUser(
  req: NextRequest,
): Promise<CurrentUser | null> {
  if (isDemoMode()) return null;

  const header = req.headers.get("authorization") ?? "";
  const token = header.startsWith("Bearer ") ? header.slice(7) : null;
  if (!token) return null;

  const { data, error } = await supabaseAdmin().auth.getUser(token);
  if (error || !data.user) return null;

  const uid = data.user.id;
  const [profileRes, studentRes, tutorRes] = await Promise.all([
    supabaseAdmin().from("profiles").select("*").eq("id", uid).single(),
    supabaseAdmin()
      .from("student_profiles")
      .select("*")
      .eq("user_id", uid)
      .maybeSingle(),
    supabaseAdmin()
      .from("tutor_profiles")
      .select("*")
      .eq("user_id", uid)
      .maybeSingle(),
  ]);
  if (profileRes.error || !profileRes.data) return null;

  return {
    profile: profileRes.data as Profile,
    englishOnboarding: data.user.app_metadata.english_onboarding === true,
    student: (studentRes.data as StudentProfile) ?? null,
    tutor: (tutorRes.data as TutorProfile) ?? null,
  };
}

export function requireRole(
  user: CurrentUser | null,
  roles: Role[],
): CurrentUser | null {
  return user && roles.includes(user.profile.role) ? user : null;
}

type Role = Profile["role"];
