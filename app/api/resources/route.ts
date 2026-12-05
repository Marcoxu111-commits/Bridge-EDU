import { NextResponse, type NextRequest } from "next/server";
import { getCurrentUser } from "@/lib/auth/server";
import {
  createResource,
  listHomeworkSubmissions,
  listResources,
} from "@/lib/data/library";
import type { ResourceType } from "@/lib/types";

const TYPES: ResourceType[] = [
  "lesson_material",
  "homework",
  "recording",
  "pronunciation_guide",
  "class_note",
  "flashcards",
  "worksheet",
];

export async function GET(req: NextRequest) {
  const user = await getCurrentUser(req);
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const p = req.nextUrl.searchParams;
  const type = p.get("type");
  const submissionsFor = p.get("submissionsFor");
  const filter: Parameters<typeof listResources>[0] = {
    class_id: p.get("classId") ?? undefined,
    type: type && TYPES.includes(type as ResourceType) ? (type as ResourceType) : undefined,
    subject: "English",
    curriculum_tag: p.get("curriculumTag") ?? undefined,
    search: p.get("q") ?? undefined,
    only_low_data: p.get("lowData") === "1",
  };
  const resources = await listResources(filter);
  let submissions = null;
  if (submissionsFor) {
    submissions = await listHomeworkSubmissions(submissionsFor);
  }
  return NextResponse.json({ resources, submissions });
}

export async function POST(req: NextRequest) {
  const user = await getCurrentUser(req);
  if (!user || (user.profile.role !== "tutor" && user.profile.role !== "admin")) {
    return NextResponse.json(
      { error: "Only tutors and admins can add resources" },
      { status: 403 },
    );
  }
  const body = (await req.json().catch(() => null)) as {
    title?: string;
    description?: string | null;
    type?: ResourceType;
    subject?: string | null;
    level?: string | null;
    curriculum_tag?: string | null;
    class_id?: string | null;
    url?: string | null;
    content?: string | null;
    low_data?: boolean;
    size_kb?: number | null;
    due_at?: string | null;
  } | null;
  if (!body?.title || !body.type || !TYPES.includes(body.type)) {
    return NextResponse.json(
      { error: "title and a valid type are required" },
      { status: 400 },
    );
  }
  if (body.subject != null && body.subject !== "English") {
    return NextResponse.json({ error: "Resources must be for English tutoring." }, { status: 400 });
  }
  const resource = await createResource({
    id: `r-${Math.random().toString(36).slice(2, 10)}`,
    title: body.title,
    description: body.description ?? null,
    type: body.type,
    subject: "English",
    level: body.level ?? null,
    curriculum_tag: body.curriculum_tag ?? null,
    class_id: body.class_id ?? null,
    url: body.url ?? null,
    content: body.content ?? null,
    low_data: body.low_data ?? true,
    size_kb: body.size_kb ?? null,
    due_at: body.due_at ?? null,
    created_by: user.profile.id,
  });
  return NextResponse.json({ resource });
}
