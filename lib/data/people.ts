import { isDemoMode, supabaseAdmin } from "@/lib/supabase/server";
import { demoStore, nextId } from "@/lib/demo/store";
import type { Profile, Role, StudentProfile, TutorProfile } from "@/lib/types";

export interface RegisterStudentInput {
  full_name: string;
  email: string;
  password: string;
  phone: string | null;
  grade_level: number;
  school: string | null;
  school_board: string | null;
  region: string | null;
  subjects_needed: string[];
  languages: string[];
  weekly_minutes_target: number;
  connection_quality: StudentProfile["connection_quality"];
  learning_needs: string | null;
  guardian_name: string | null;
  guardian_email: string | null;
  guardian_phone: string | null;
  consent_status: "granted" | "pending";
}

export interface RegisterTutorInput {
  full_name: string;
  email: string;
  password: string;
  phone: string | null;
  school: string | null;
  grade_level: number | null;
  bio: string | null;
  subjects: string[];
  teach_grade_levels: number[];
  languages: string[];
  daily_cap_minutes: number;
  weekly_cap_minutes: number;
}

async function insertLive(
  profile: Profile,
  student: StudentProfile | null,
  tutor: TutorProfile | null,
): Promise<void> {
  const db = supabaseAdmin();
  const { error: profileError } = await db.from("profiles").insert(profile);
  if (profileError) throw new Error(profileError.message);
  if (student) {
    const { error } = await db.from("student_profiles").insert(student);
    if (error) throw new Error(error.message);
  }
  if (tutor) {
    const { error } = await db.from("tutor_profiles").insert(tutor);
    if (error) throw new Error(error.message);
  }
}

export async function registerStudent(
  input: RegisterStudentInput,
): Promise<{ id: string }> {
  if (isDemoMode()) {
    const id = nextId("u-demo-student");
    const store = demoStore();
    store.profiles.push({
      id,
      role: "student",
      full_name: input.full_name,
      email: input.email,
      phone: input.phone,
      avatar_seed: input.full_name
        .split(" ")
        .map((p) => p[0])
        .join("")
        .slice(0, 2)
        .toUpperCase(),
      created_at: new Date().toISOString(),
    });
    store.students.push({
      user_id: id,
      grade_level: input.grade_level,
      school: input.school,
      school_board: input.school_board,
      region: input.region,
      subjects_needed: input.subjects_needed,
      languages: input.languages,
      weekly_minutes_target: input.weekly_minutes_target,
      connection_quality: input.connection_quality,
      learning_needs: input.learning_needs,
      guardian_name: input.guardian_name,
      guardian_email: input.guardian_email,
      guardian_phone: input.guardian_phone,
      consent_status: input.consent_status,
      consent_signed_at:
        input.consent_status === "granted" ? new Date().toISOString() : null,
    });
    return { id };
  }

  const { data, error } = await supabaseAdmin().auth.admin.createUser({
    email: input.email,
    password: input.password,
    email_confirm: true,
    user_metadata: { full_name: input.full_name },
  });
  if (error || !data.user) throw new Error(error?.message ?? "Signup failed");

  const profile: Profile = {
    id: data.user.id,
    role: "student",
    full_name: input.full_name,
    email: input.email,
    phone: input.phone,
    avatar_seed: input.full_name
      .split(" ")
      .map((p) => p[0])
      .join("")
      .slice(0, 2)
      .toUpperCase(),
    created_at: new Date().toISOString(),
  };
  const student: StudentProfile = {
    user_id: data.user.id,
    grade_level: input.grade_level,
    school: input.school,
    school_board: input.school_board,
    region: input.region,
    subjects_needed: input.subjects_needed,
    languages: input.languages,
    weekly_minutes_target: input.weekly_minutes_target,
    connection_quality: input.connection_quality,
    learning_needs: input.learning_needs,
    guardian_name: input.guardian_name,
    guardian_email: input.guardian_email,
    guardian_phone: input.guardian_phone,
    consent_status: input.consent_status,
    consent_signed_at:
      input.consent_status === "granted" ? new Date().toISOString() : null,
  };
  await insertLive(profile, student, null);
  return { id: data.user.id };
}

export async function registerTutor(
  input: RegisterTutorInput,
): Promise<{ id: string }> {
  if (isDemoMode()) {
    const id = nextId("u-demo-tutor");
    const store = demoStore();
    store.profiles.push({
      id,
      role: "tutor",
      full_name: input.full_name,
      email: input.email,
      phone: input.phone,
      avatar_seed: input.full_name
        .split(" ")
        .map((p) => p[0])
        .join("")
        .slice(0, 2)
        .toUpperCase(),
      created_at: new Date().toISOString(),
    });
    store.tutors.push({
      user_id: id,
      school: input.school,
      grade_level: input.grade_level,
      bio: input.bio,
      subjects: input.subjects,
      teach_grade_levels: input.teach_grade_levels,
      languages: input.languages,
      timezone: "America/Toronto",
      daily_cap_minutes: input.daily_cap_minutes,
      weekly_cap_minutes: input.weekly_cap_minutes,
      status: "pending_review",
      review_notes: null,
      approved_at: null,
    });
    return { id };
  }

  const { data, error } = await supabaseAdmin().auth.admin.createUser({
    email: input.email,
    password: input.password,
    email_confirm: true,
    user_metadata: { full_name: input.full_name },
  });
  if (error || !data.user) throw new Error(error?.message ?? "Signup failed");

  const profile: Profile = {
    id: data.user.id,
    role: "tutor",
    full_name: input.full_name,
    email: input.email,
    phone: input.phone,
    avatar_seed: input.full_name
      .split(" ")
      .map((p) => p[0])
      .join("")
      .slice(0, 2)
      .toUpperCase(),
    created_at: new Date().toISOString(),
  };
  const tutor: TutorProfile = {
    user_id: data.user.id,
    school: input.school,
    grade_level: input.grade_level,
    bio: input.bio,
    subjects: input.subjects,
    teach_grade_levels: input.teach_grade_levels,
    languages: input.languages,
    timezone: "America/Toronto",
    daily_cap_minutes: input.daily_cap_minutes,
    weekly_cap_minutes: input.weekly_cap_minutes,
    status: "pending_review",
    review_notes: null,
    approved_at: null,
  };
  await insertLive(profile, null, tutor);
  return { id: data.user.id };
}

export async function getProfile(id: string): Promise<Profile | null> {
  if (isDemoMode()) {
    return demoStore().profiles.find((p) => p.id === id) ?? null;
  }
  const { data } = await supabaseAdmin()
    .from("profiles")
    .select("*")
    .eq("id", id)
    .maybeSingle();
  return (data as Profile) ?? null;
}

export async function listPeople(
  role?: Role,
): Promise<(Profile & { student?: StudentProfile | null; tutor?: TutorProfile | null })[]> {
  if (isDemoMode()) {
    const store = demoStore();
    return store.profiles
      .filter((p) => (role ? p.role === role : true))
      .map((p) => ({
        ...p,
        student: store.students.find((s) => s.user_id === p.id) ?? null,
        tutor: store.tutors.find((t) => t.user_id === p.id) ?? null,
      }));
  }
  let query = supabaseAdmin().from("profiles").select(
    "*, student:student_profiles(*), tutor:tutor_profiles(*)",
  );
  if (role) query = query.eq("role", role);
  const { data, error } = await query;
  if (error) throw new Error(error.message);
  return (data ?? []) as (Profile & {
    student?: StudentProfile | null;
    tutor?: TutorProfile | null;
  })[];
}

export async function setTutorStatus(
  tutorId: string,
  status: TutorProfile["status"],
  reviewNotes: string | null,
): Promise<void> {
  if (isDemoMode()) {
    const tutor = demoStore().tutors.find((t) => t.user_id === tutorId);
    if (!tutor) throw new Error("Tutor not found");
    tutor.status = status;
    tutor.review_notes = reviewNotes;
    tutor.approved_at = status === "active" ? new Date().toISOString() : null;
    return;
  }
  const { error } = await supabaseAdmin()
    .from("tutor_profiles")
    .update({
      status,
      review_notes: reviewNotes,
      approved_at: status === "active" ? new Date().toISOString() : null,
    })
    .eq("user_id", tutorId);
  if (error) throw new Error(error.message);
}
