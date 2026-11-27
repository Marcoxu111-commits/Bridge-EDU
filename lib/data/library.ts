import { isDemoMode, supabaseAdmin } from "@/lib/supabase/server";
import { demoStore, nextId } from "@/lib/demo/store";
import type {
  Class,
  ClassEnrollment,
  HomeworkSubmission,
  Resource,
  ResourceType,
} from "@/lib/types";

export async function listClasses(): Promise<Class[]> {
  if (isDemoMode()) {
    return [...demoStore().classes].sort((a, b) =>
      a.created_at.localeCompare(b.created_at),
    );
  }
  const { data, error } = await supabaseAdmin()
    .from("classes")
    .select("*")
    .order("created_at");
  if (error) throw new Error(error.message);
  return (data ?? []) as Class[];
}

export async function getClass(id: string): Promise<Class | null> {
  if (isDemoMode()) {
    return demoStore().classes.find((c) => c.id === id) ?? null;
  }
  const { data } = await supabaseAdmin()
    .from("classes")
    .select("*")
    .eq("id", id)
    .maybeSingle();
  return (data as Class) ?? null;
}

export async function createClass(input: Omit<Class, "created_at">): Promise<Class> {
  const klass: Class = { ...input, created_at: new Date().toISOString() };
  if (isDemoMode()) {
    demoStore().classes.push(klass);
    return klass;
  }
  const { data, error } = await supabaseAdmin()
    .from("classes")
    .insert(klass)
    .select()
    .single();
  if (error) throw new Error(error.message);
  return data as Class;
}

export async function listEnrollmentsForStudent(
  studentId: string,
): Promise<ClassEnrollment[]> {
  if (isDemoMode()) {
    return demoStore().enrollments.filter((e) => e.student_id === studentId);
  }
  const { data, error } = await supabaseAdmin()
    .from("class_enrollments")
    .select("*")
    .eq("student_id", studentId);
  if (error) throw new Error(error.message);
  return (data ?? []) as ClassEnrollment[];
}

export async function listEnrollmentsForClass(
  classId: string,
): Promise<(ClassEnrollment & { student_name?: string | null })[]> {
  if (isDemoMode()) {
    const store = demoStore();
    return store.enrollments
      .filter((e) => e.class_id === classId)
      .map((e) => ({
        ...e,
        student_name:
          store.profiles.find((p) => p.id === e.student_id)?.full_name ?? null,
      }));
  }
  const { data, error } = await supabaseAdmin()
    .from("class_enrollments")
    .select("*, profile:profiles!class_enrollments_student_id_fkey(full_name)")
    .eq("class_id", classId);
  if (error) throw new Error(error.message);
  return ((data ?? []) as ClassEnrollment[]).map((row, i) => ({
    ...row,
    student_name:
      (data as unknown as { profile?: { full_name?: string } }[])[i]?.profile
        ?.full_name ?? null,
  }));
}

export async function enrollStudent(
  classId: string,
  studentId: string,
): Promise<void> {
  const enrollment: ClassEnrollment = {
    id: nextId("en"),
    class_id: classId,
    student_id: studentId,
    joined_at: new Date().toISOString(),
  };
  if (isDemoMode()) {
    demoStore().enrollments.push(enrollment);
    return;
  }
  const { error } = await supabaseAdmin()
    .from("class_enrollments")
    .insert(enrollment);
  if (error) throw new Error(error.message);
}

export interface ResourceFilter {
  class_id?: string;
  type?: ResourceType;
  subject?: string;
  curriculum_tag?: string;
  search?: string;
  only_low_data?: boolean;
}

export async function listResources(
  filter: ResourceFilter = {},
): Promise<Resource[]> {
  if (isDemoMode()) {
    let rows = [...demoStore().resources];
    if (filter.class_id) rows = rows.filter((r) => r.class_id === filter.class_id);
    if (filter.type) rows = rows.filter((r) => r.type === filter.type);
    if (filter.subject)
      rows = rows.filter(
        (r) => r.subject?.toLowerCase() === filter.subject!.toLowerCase(),
      );
    if (filter.curriculum_tag)
      rows = rows.filter((r) => r.curriculum_tag === filter.curriculum_tag);
    if (filter.only_low_data) rows = rows.filter((r) => r.low_data);
    if (filter.search) {
      const q = filter.search.toLowerCase();
      rows = rows.filter(
        (r) =>
          r.title.toLowerCase().includes(q) ||
          (r.description ?? "").toLowerCase().includes(q) ||
          (r.curriculum_tag ?? "").toLowerCase().includes(q),
      );
    }
    return rows.sort((a, b) => b.created_at.localeCompare(a.created_at));
  }
  let query = supabaseAdmin().from("resources").select("*");
  if (filter.class_id) query = query.eq("class_id", filter.class_id);
  if (filter.type) query = query.eq("type", filter.type);
  if (filter.subject) query = query.eq("subject", filter.subject);
  if (filter.curriculum_tag)
    query = query.eq("curriculum_tag", filter.curriculum_tag);
  if (filter.only_low_data) query = query.eq("low_data", true);
  if (filter.search)
    query = query.or(
      `title.ilike.%${filter.search}%,description.ilike.%${filter.search}%`,
    );
  const { data, error } = await query.order("created_at", { ascending: false });
  if (error) throw new Error(error.message);
  return (data ?? []) as Resource[];
}

export async function createResource(
  input: Omit<Resource, "created_at">,
): Promise<Resource> {
  const resource: Resource = { ...input, created_at: new Date().toISOString() };
  if (isDemoMode()) {
    demoStore().resources.push(resource);
    return resource;
  }
  const { data, error } = await supabaseAdmin()
    .from("resources")
    .insert(resource)
    .select()
    .single();
  if (error) throw new Error(error.message);
  return data as Resource;
}

export async function listHomeworkSubmissions(
  homeworkId: string,
): Promise<HomeworkSubmission[]> {
  if (isDemoMode()) {
    return demoStore().homeworkSubmissions.filter(
      (h) => h.homework_id === homeworkId,
    );
  }
  const { data, error } = await supabaseAdmin()
    .from("homework_submissions")
    .select("*")
    .eq("homework_id", homeworkId);
  if (error) throw new Error(error.message);
  return (data ?? []) as HomeworkSubmission[];
}

export async function listSubmissionsByStudent(
  studentId: string,
): Promise<HomeworkSubmission[]> {
  if (isDemoMode()) {
    return demoStore().homeworkSubmissions.filter(
      (h) => h.student_id === studentId,
    );
  }
  const { data, error } = await supabaseAdmin()
    .from("homework_submissions")
    .select("*")
    .eq("student_id", studentId);
  if (error) throw new Error(error.message);
  return (data ?? []) as HomeworkSubmission[];
}

export async function submitHomework(
  homeworkId: string,
  studentId: string,
  note: string | null,
): Promise<HomeworkSubmission> {
  const existing = await listSubmissionsByStudent(studentId);
  const prior = existing.find((h) => h.homework_id === homeworkId);
  if (prior) return prior;
  const submission: HomeworkSubmission = {
    id: nextId("hs"),
    homework_id: homeworkId,
    student_id: studentId,
    note,
    submitted_at: new Date().toISOString(),
  };
  if (isDemoMode()) {
    demoStore().homeworkSubmissions.push(submission);
    return submission;
  }
  const { data, error } = await supabaseAdmin()
    .from("homework_submissions")
    .insert(submission)
    .select()
    .single();
  if (error) throw new Error(error.message);
  return data as HomeworkSubmission;
}
