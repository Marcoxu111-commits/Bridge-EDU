import type { NextRequest } from "next/server";
import type { Profile, StudentProfile, TutorProfile } from "@/lib/types";
import { isDemoMode, supabaseAdmin } from "@/lib/supabase/server";
import { demoStore } from "@/lib/demo/store";

export const DEMO_COOKIE = "bridge_demo_uid";

export interface CurrentUser {
  profile: Profile;
  student: StudentProfile | null;
  tutor: TutorProfile | null;
}

export async function getCurrentUser(
  req: NextRequest,
): Promise<CurrentUser | null> {
  if (isDemoMode()) {
    const uid = req.cookies.get(DEMO_COOKIE)?.value;
    if (!uid) return null;
    const store = demoStore();
    const profile = store.profiles.find((p) => p.id === uid);
    if (!profile) return null;
    return {
      profile,
      student:
        store.students.find((s) => s.user_id === uid) ?? null,
      tutor: store.tutors.find((t) => t.user_id === uid) ?? null,
    };
  }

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
