import { NextResponse, type NextRequest } from "next/server";
import { getCurrentUser } from "@/lib/auth/server";
import {
  listAllSimulations,
  listSimulationsForTutor,
  startSimulation,
} from "@/lib/data/simulation";

export async function GET(req: NextRequest) {
  const user = await getCurrentUser(req);
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (user.profile.role === "admin") {
    const all = await listAllSimulations();
    return NextResponse.json({ assessments: all });
  }
  const mine = await listSimulationsForTutor(user.profile.id);
  return NextResponse.json({ assessments: mine });
}

export async function POST(req: NextRequest) {
  const user = await getCurrentUser(req);
  if (!user || user.profile.role !== "tutor") {
    return NextResponse.json(
      { error: "Only tutors can start a teaching simulation" },
      { status: 403 },
    );
  }
  const body = (await req.json().catch(() => null)) as {
    subject?: string;
    topic?: string | null;
  } | null;
  if (body?.subject !== "English") {
    return NextResponse.json({ error: "The teaching simulation is available in English." }, { status: 400 });
  }
  const assessment = await startSimulation(
    user.profile.id,
    body.subject,
    body.topic ?? null,
  );
  return NextResponse.json({ assessment });
}
