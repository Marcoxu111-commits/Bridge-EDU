import { NextResponse, type NextRequest } from "next/server";
import { getCurrentUser } from "@/lib/auth/server";
import {
  finishSimulation,
  getSimulation,
  respondSimulation,
} from "@/lib/data/simulation";

export async function GET(
  req: NextRequest,
  ctx: { params: Promise<{ id: string }> },
) {
  const user = await getCurrentUser(req);
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await ctx.params;
  const sim = await getSimulation(id);
  if (!sim) return NextResponse.json({ error: "Not found" }, { status: 404 });
  if (sim.tutor_id !== user.profile.id && user.profile.role !== "admin") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  return NextResponse.json({ assessment: sim });
}

export async function POST(
  req: NextRequest,
  ctx: { params: Promise<{ id: string }> },
) {
  const user = await getCurrentUser(req);
  if (!user || user.profile.role !== "tutor") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  const { id } = await ctx.params;
  const body = (await req.json().catch(() => null)) as {
    action?: "respond" | "finish";
    content?: string;
  } | null;
  if (body?.action === "finish") {
    const assessment = await finishSimulation(id);
    return NextResponse.json({ assessment });
  }
  if (!body?.content?.trim()) {
    return NextResponse.json({ error: "content required" }, { status: 400 });
  }
  const assessment = await respondSimulation(id, body.content.trim().slice(0, 2000));
  return NextResponse.json({ assessment });
}
