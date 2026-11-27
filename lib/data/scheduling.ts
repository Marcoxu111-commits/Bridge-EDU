import { isDemoMode, supabaseAdmin } from "@/lib/supabase/server";
import { demoStore, nextId } from "@/lib/demo/store";
import {
  DEFAULT_TZ,
  minutesToLabel,
  weekdayName,
  zonedParts,
  zonedToUtc,
} from "@/lib/time";
import type {
  AttendanceRecord,
  AvailabilityWindow,
  SuggestedTutor,
  Session,
  SessionMessage,
  SessionStatus,
  TutorProfile,
  Profile,
} from "@/lib/types";

export interface Slot {
  starts_at: string;
  ends_at: string;
  label: string;
}

/** REGION_URGENCY_MULTIPLIERS mirrors the funding-deficit multiplier from the
 * Bridge planning doc. Administrators can extend this map per region. */
const REGION_URGENCY_MULTIPLIERS: Record<string, number> = {
  "York Region": 1.15,
  "Toronto": 1.2,
  "Ethiopia cohort": 1.3,
};
const NEUTRAL_URGENCY = 1;

function urgencyFor(region: string | null): number {
  return (region && REGION_URGENCY_MULTIPLIERS[region]) || NEUTRAL_URGENCY;
}

export async function listAvailability(
  tutorId: string,
): Promise<AvailabilityWindow[]> {
  if (isDemoMode()) {
    return demoStore().availability.filter((a) => a.tutor_id === tutorId);
  }
  const { data, error } = await supabaseAdmin()
    .from("availability_windows")
    .select("*")
    .eq("tutor_id", tutorId)
    .order("weekday");
  if (error) throw new Error(error.message);
  return (data ?? []) as AvailabilityWindow[];
}

export async function setAvailability(
  tutorId: string,
  windows: Omit<AvailabilityWindow, "id" | "tutor_id">[],
): Promise<void> {
  if (isDemoMode()) {
    const store = demoStore();
    store.availability = store.availability.filter((a) => a.tutor_id !== tutorId);
    windows.forEach((w) =>
      store.availability.push({ id: nextId("av"), tutor_id: tutorId, ...w }),
    );
    return;
  }
  const db = supabaseAdmin();
  await db.from("availability_windows").delete().eq("tutor_id", tutorId);
  if (windows.length === 0) return;
  const { error } = await db
    .from("availability_windows")
    .insert(windows.map((w) => ({ tutor_id: tutorId, ...w })));
  if (error) throw new Error(error.message);
}

async function bookedSessionsForTutor(tutorId: string): Promise<Session[]> {
  if (isDemoMode()) {
    return demoStore().sessions.filter(
      (s) => s.tutor_id === tutorId && s.status === "scheduled",
    );
  }
  const { data, error } = await supabaseAdmin()
    .from("sessions")
    .select("*")
    .eq("tutor_id", tutorId)
    .eq("status", "scheduled");
  if (error) throw new Error(error.message);
  return (data ?? []) as Session[];
}

export async function generateSlots(
  tutorId: string,
  tutorTimezone: string,
  options: { sessionMinutes: number; days: number },
): Promise<Slot[]> {
  const windows = await listAvailability(tutorId);
  const booked = await bookedSessionsForTutor(tutorId);
  const slots: Slot[] = [];
  const now = new Date();
  const todayLocal = zonedParts(now, tutorTimezone);

  for (let dayOffset = 0; dayOffset < options.days; dayOffset++) {
    const day = new Date(
      Date.UTC(
        now.getUTCFullYear(),
        now.getUTCMonth(),
        now.getUTCDate() + dayOffset,
      ),
    );
    const localWeekday = (day.getUTCDay() + (todayLocal.weekday < 0 ? 0 : 0)) % 7;
    // Build candidate dates in the tutor's timezone.
    const dayWindows = windows.filter((w) => w.weekday === localWeekday);
    for (const w of dayWindows) {
      for (
        let start = w.start_minute;
        start + options.sessionMinutes <= w.end_minute;
        start += 60
      ) {
        const year = day.getUTCFullYear();
        const month = day.getUTCMonth() + 1;
        const dateNum = day.getUTCDate();
        const startsAt = zonedToUtc(year, month, dateNum, start, tutorTimezone);
        const endsAt = zonedToUtc(
          year,
          month,
          dateNum,
          start + options.sessionMinutes,
          tutorTimezone,
        );
        if (startsAt.getTime() <= now.getTime()) continue;

        const overlaps = booked.some(
          (s) =>
            new Date(s.starts_at) < endsAt && new Date(s.ends_at) > startsAt,
        );
        if (overlaps) continue;
        slots.push({
          starts_at: startsAt.toISOString(),
          ends_at: endsAt.toISOString(),
          label: `${weekdayName(w.weekday)} · ${minutesToLabel(start)}`,
        });
      }
    }
  }
  return slots.sort((a, b) => a.starts_at.localeCompare(b.starts_at));
}

export async function createSession(input: {
  title: string;
  subject: string;
  tutor_id: string;
  student_id: string | null;
  class_id: string | null;
  starts_at: string;
  duration_minutes: number;
  repeat_weeks: number;
}): Promise<Session[]> {
  const created: Session[] = [];
  const firstStart = new Date(input.starts_at);
  const seriesId =
    input.repeat_weeks > 1
      ? nextId("series")
      : null;

  for (let i = 0; i < input.repeat_weeks; i++) {
    const startsAt = new Date(
      firstStart.getTime() + i * 7 * 24 * 60 * 60 * 1000,
    );
    const endsAt = new Date(startsAt.getTime() + input.duration_minutes * 60000);
    const session: Session = {
      id: nextId("s"),
      title: input.repeat_weeks > 1 ? `${input.title} — week ${i + 1}` : input.title,
      subject: input.subject,
      tutor_id: input.tutor_id,
      student_id: input.student_id,
      class_id: input.class_id,
      starts_at: startsAt.toISOString(),
      ends_at: endsAt.toISOString(),
      status: "scheduled",
      series_id: seriesId,
      daily_room_name: null,
      notes: null,
      created_at: new Date().toISOString(),
    };
    created.push(session);
  }

  if (isDemoMode()) {
    demoStore().sessions.push(...created);
    return created;
  }
  const { data, error } = await supabaseAdmin()
    .from("sessions")
    .insert(created)
    .select();
  if (error) throw new Error(error.message);
  return (data ?? []) as Session[];
}

export interface SessionFilter {
  tutor_id?: string;
  student_id?: string;
  class_ids?: string[];
  from?: string;
  to?: string;
  status?: SessionStatus;
}

export async function listSessions(filter: SessionFilter): Promise<Session[]> {
  if (isDemoMode()) {
    let rows = demoStore().sessions;
    if (filter.tutor_id) rows = rows.filter((s) => s.tutor_id === filter.tutor_id);
    if (filter.student_id)
      rows = rows.filter((s) => s.student_id === filter.student_id);
    if (filter.class_ids)
      rows = rows.filter(
        (s) => s.class_id && filter.class_ids!.includes(s.class_id),
      );
    if (filter.status) rows = rows.filter((s) => s.status === filter.status);
    if (filter.from)
      rows = rows.filter((s) => s.starts_at >= filter.from!);
    if (filter.to) rows = rows.filter((s) => s.starts_at <= filter.to!);
    return [...rows].sort((a, b) => a.starts_at.localeCompare(b.starts_at));
  }
  let query = supabaseAdmin().from("sessions").select("*");
  if (filter.tutor_id) query = query.eq("tutor_id", filter.tutor_id);
  if (filter.student_id) query = query.eq("student_id", filter.student_id);
  if (filter.class_ids?.length)
    query = query.in("class_id", filter.class_ids);
  if (filter.status) query = query.eq("status", filter.status);
  if (filter.from) query = query.gte("starts_at", filter.from);
  if (filter.to) query = query.lte("starts_at", filter.to);
  const { data, error } = await query.order("starts_at");
  if (error) throw new Error(error.message);
  return (data ?? []) as Session[];
}

export async function getSession(id: string): Promise<Session | null> {
  if (isDemoMode()) {
    return demoStore().sessions.find((s) => s.id === id) ?? null;
  }
  const { data } = await supabaseAdmin()
    .from("sessions")
    .select("*")
    .eq("id", id)
    .maybeSingle();
  return (data as Session) ?? null;
}

export async function updateSessionStatus(
  id: string,
  status: SessionStatus,
  notes?: string | null,
): Promise<void> {
  if (isDemoMode()) {
    const session = demoStore().sessions.find((s) => s.id === id);
    if (!session) throw new Error("Session not found");
    session.status = status;
    if (notes !== undefined) session.notes = notes;
    return;
  }
  const { error } = await supabaseAdmin()
    .from("sessions")
    .update({ status, ...(notes !== undefined ? { notes } : {}) })
    .eq("id", id);
  if (error) throw new Error(error.message);
}

export async function setDailyRoom(id: string, roomName: string): Promise<void> {
  if (isDemoMode()) {
    const session = demoStore().sessions.find((s) => s.id === id);
    if (session) session.daily_room_name = roomName;
    return;
  }
  const { error } = await supabaseAdmin()
    .from("sessions")
    .update({ daily_room_name: roomName })
    .eq("id", id);
  if (error) throw new Error(error.message);
}

export async function listAttendance(
  sessionId: string,
): Promise<AttendanceRecord[]> {
  if (isDemoMode()) {
    return demoStore().attendance.filter((a) => a.session_id === sessionId);
  }
  const { data, error } = await supabaseAdmin()
    .from("attendance_records")
    .select("*")
    .eq("session_id", sessionId);
  if (error) throw new Error(error.message);
  return (data ?? []) as AttendanceRecord[];
}

export async function setAttendance(
  sessionId: string,
  rows: Omit<AttendanceRecord, "id">[],
): Promise<void> {
  if (isDemoMode()) {
    const store = demoStore();
    store.attendance = store.attendance.filter(
      (a) => a.session_id !== sessionId,
    );
    rows.forEach((row) =>
      store.attendance.push({ id: nextId("ad"), ...row }),
    );
    return;
  }
  const db = supabaseAdmin();
  await db.from("attendance_records").delete().eq("session_id", sessionId);
  if (rows.length === 0) return;
  const { error } = await db.from("attendance_records").insert(rows);
  if (error) throw new Error(error.message);
}

export async function listSessionMessages(
  sessionId: string,
): Promise<SessionMessage[]> {
  if (isDemoMode()) {
    return demoStore()
      .sessionMessages.filter((m) => m.session_id === sessionId)
      .sort((a, b) => a.created_at.localeCompare(b.created_at));
  }
  const { data, error } = await supabaseAdmin()
    .from("session_messages")
    .select("*")
    .eq("session_id", sessionId)
    .order("created_at");
  if (error) throw new Error(error.message);
  return (data ?? []) as SessionMessage[];
}

export async function addSessionMessage(
  sessionId: string,
  author: { id: string; role: Profile["role"]; name: string },
  content: string,
): Promise<SessionMessage> {
  const message: SessionMessage = {
    id: nextId("msg"),
    session_id: sessionId,
    author_id: author.id,
    author_role: author.role,
    author_name: author.name,
    content,
    created_at: new Date().toISOString(),
  };
  if (isDemoMode()) {
    demoStore().sessionMessages.push(message);
    return message;
  }
  const { data, error } = await supabaseAdmin()
    .from("session_messages")
    .insert(message)
    .select()
    .single();
  if (error) throw new Error(error.message);
  return data as SessionMessage;
}

export interface SuggestInput {
  subjects: string[];
  gradeLevel: number;
  languages: string[];
  region: string | null;
}

export async function suggestTutors(
  input: SuggestInput,
): Promise<SuggestedTutor[]> {
  const store = isDemoMode() ? demoStore() : null;
  let tutorRows: { profile: Profile; tutor: TutorProfile }[];
  if (store) {
    tutorRows = store.tutors
      .filter((t) => t.status === "active")
      .map((t) => ({
        profile: store.profiles.find((p) => p.id === t.user_id)!,
        tutor: t,
      }));
  } else {
    const [tutorRes, profileRes] = await Promise.all([
      supabaseAdmin().from("tutor_profiles").select("*").eq("status", "active"),
      supabaseAdmin().from("profiles").select("id,full_name,role,avatar_seed"),
    ]);
    if (tutorRes.error) throw new Error(tutorRes.error.message);
    const profileMap = new Map(
      ((profileRes.data ?? []) as Profile[]).map((p) => [p.id, p]),
    );
    tutorRows = ((tutorRes.data ?? []) as TutorProfile[])
      .map((tutor) => ({
        tutor,
        profile: profileMap.get(tutor.user_id),
      }))
      .filter(
        (row): row is { profile: Profile; tutor: TutorProfile } =>
          Boolean(row.profile),
      );
  }

  const urgency = urgencyFor(input.region);
  const suggestions: SuggestedTutor[] = [];

  for (const { profile, tutor } of tutorRows) {
    let score = 10 * urgency;
    const reasons: string[] = [];
    const norm = (s: string) => s.trim().toLowerCase();

    const subjectMatch = input.subjects.some((s) =>
      tutor.subjects.some((t) => norm(t) === norm(s)),
    );
    if (subjectMatch) {
      score += 40;
      reasons.push(`Teaches ${tutor.subjects.join(" & ")}`);
    }
    if (tutor.teach_grade_levels.includes(input.gradeLevel)) {
      score += 20;
      reasons.push(`Comfortable with grade ${input.gradeLevel}`);
    }
    const langMatch = input.languages.some((l) =>
      tutor.languages.some((t) => norm(t) === norm(l)),
    );
    if (langMatch) {
      score += 15;
      reasons.push(`Speaks ${tutor.languages.join(", ")}`);
    }
    const slots = await generateSlots(tutor.user_id, tutor.timezone, {
      sessionMinutes: 45,
      days: 14,
    });
    if (slots.length > 0) {
      score += 10;
      reasons.push(`First opening: ${slots[0].label}`);
    } else {
      score -= 15;
    }
    suggestions.push({
      tutor: { ...profile, tutor },
      score: Math.round(score),
      reasons,
    });
  }

  return suggestions.sort((a, b) => b.score - a.score).slice(0, 3);
}

export async function getVolunteerSummary(
  tutorId: string,
  weeklyCapMinutes: number,
): Promise<import("@/lib/types").VolunteerSummary> {
  const sessions = await listSessions({ tutor_id: tutorId, status: "completed" });
  const totalMinutes = sessions.reduce((sum, s) => {
    const end = new Date(s.ends_at).getTime();
    const start = new Date(s.starts_at).getTime();
    return sum + Math.round((end - start) / 60000);
  }, 0);
  const now = new Date();
  const weekStart = new Date(now);
  weekStart.setDate(now.getDate() - ((now.getDay() + 6) % 7));
  weekStart.setHours(0, 0, 0, 0);
  const weeklyMinutes = sessions
    .filter((s) => new Date(s.starts_at) >= weekStart)
    .reduce((sum, s) => {
      const end = new Date(s.ends_at).getTime();
      const start = new Date(s.starts_at).getTime();
      return sum + Math.round((end - start) / 60000);
    }, 0);
  const studentIds = new Set(
    sessions.map((s) => s.student_id).filter(Boolean) as string[],
  );
  return {
    total_minutes: totalMinutes,
    completed_sessions: sessions.length,
    students_helped: studentIds.size,
    weekly_minutes: weeklyMinutes,
    weekly_cap_minutes: weeklyCapMinutes,
    recent_entries: sessions
      .sort((a, b) => b.starts_at.localeCompare(a.starts_at))
      .slice(0, 8)
      .map((s) => ({
        date: s.starts_at,
        minutes: Math.round(
          (new Date(s.ends_at).getTime() - new Date(s.starts_at).getTime()) /
            60000,
        ),
        session_title: s.title,
      })),
  };
}

export { DEFAULT_TZ };
