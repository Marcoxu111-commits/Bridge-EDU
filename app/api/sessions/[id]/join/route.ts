import { NextResponse, type NextRequest } from "next/server";
import { getCurrentUser } from "@/lib/auth/server";
import { listAssessmentsForStudent } from "@/lib/data/learning";
import { ENGLISH_REQUIRED_MESSAGE, hasCompletedEnglish } from "@/lib/diagnostics/english-requirement";
import {
  getSession,
  setDailyRoom,
} from "@/lib/data/scheduling";
import { getClass } from "@/lib/data/library";
import { createRoom, createMeetingToken, roomUrl } from "@/lib/video/daily";
import { isVideoConfigured } from "@/lib/supabase/server";

/** Joins the virtual classroom for a session. Lazily provisions the Daily
 * room and mints a short-lived server-side meeting token. */
export async function POST(
  req: NextRequest,
  ctx: { params: Promise<{ id: string }> },
) {
  const user = await getCurrentUser(req);
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await ctx.params;
  const session = await getSession(id);
  if (!session) return NextResponse.json({ error: "Not found" }, { status: 404 });
  const klass = session.class_id ? await getClass(session.class_id) : null;
  const isTutor = session.tutor_id === user.profile.id;
  const isStudent = session.student_id === user.profile.id;
  const isClassTutor = klass?.tutor_id === user.profile.id;
  const isSupervisor =
    user.profile.role === "admin" || klass?.supervisor_id === user.profile.id;
  if (!(isTutor || isStudent || isClassTutor || isSupervisor)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  if (user.profile.role === "student" &&
    !hasCompletedEnglish(await listAssessmentsForStudent(user.profile.id))) {
    return NextResponse.json({ error: ENGLISH_REQUIRED_MESSAGE }, { status: 403 });
  }

  const role: "tutor" | "student" | "supervisor" = isTutor || isClassTutor
    ? "tutor"
    : isSupervisor
      ? "supervisor"
      : "student";

  if (!isVideoConfigured()) {
    return NextResponse.json({
      demo: true,
      roomUrl: null,
      token: null,
      role,
      roomName: `bridge-edu-${session.id}`,
    });
  }

  try {
    const exp = new Date(new Date(session.ends_at).getTime() + 2 * 60 * 60 * 1000);
    const roomName =
      session.daily_room_name ?? `bridge-edu-${session.id.replace(/[^a-z0-9-]/gi, "")}`;
    if (!session.daily_room_name) {
      await createRoom(roomName, exp);
      await setDailyRoom(session.id, roomName);
    }
    const displayName = `${user.profile.full_name}${role === "supervisor" ? " (supervisor)" : ""}`;
    const token = await createMeetingToken(
      roomName,
      displayName,
      role !== "student",
      exp,
    );
    return NextResponse.json({
      demo: false,
      roomUrl: roomUrl(roomName),
      token,
      role,
      roomName,
    });
  } catch (e) {
    return NextResponse.json(
      {
        error: e instanceof Error ? e.message : "Could not create the video room",
      },
      { status: 502 },
    );
  }
}
