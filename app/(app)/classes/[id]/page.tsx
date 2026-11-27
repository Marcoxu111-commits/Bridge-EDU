"use client";

import { use, useState } from "react";
import Link from "next/link";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  BookOpen,
  ClipboardList,
  Download,
  FileAudio,
  GraduationCap,
  Headphones,
  ListChecks,
  PenLine,
  Send,
  Video,
} from "lucide-react";
import { apiGet, apiPost } from "@/lib/api-client";
import { useSession } from "@/lib/hooks/use-session";
import { useDirectory } from "@/lib/hooks/use-directory";
import { formatDateTime } from "@/lib/time";
import type { Class, HomeworkSubmission, Resource, ResourceType, Session } from "@/lib/types";
import {
  Alert,
  Avatar,
  Badge,
  Button,
  Card,
  CardBody,
  CardHeader,
  EmptyState,
  PageHeader,
  Spinner,
} from "@/components/ui/core";
import { Textarea } from "@/components/ui/form";
import { Modal, Tabs } from "@/components/ui/overlay";
import { UpcomingSessionList } from "@/components/features/session-cards";

const TYPE_LABELS: Record<ResourceType, string> = {
  lesson_material: "Lesson materials",
  homework: "Homework",
  recording: "Recordings",
  pronunciation_guide: "Pronunciation guides",
  class_note: "Class notes",
  flashcards: "Flashcards",
  worksheet: "Worksheets",
};

const TYPE_ICONS: Record<ResourceType, React.ReactNode> = {
  lesson_material: <BookOpen className="h-4 w-4" />,
  homework: <ClipboardList className="h-4 w-4" />,
  recording: <Video className="h-4 w-4" />,
  pronunciation_guide: <Headphones className="h-4 w-4" />,
  class_note: <PenLine className="h-4 w-4" />,
  flashcards: <GraduationCap className="h-4 w-4" />,
  worksheet: <ListChecks className="h-4 w-4" />,
};

export default function ClassDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const { me } = useSession();
  if (!me) return null;
  return <ClassDetail id={id} />;
}

function ClassDetail({ id }: { id: string }) {
  const { me } = useSession();
  const directory = useDirectory();
  const queryClient = useQueryClient();
  const [tab, setTab] = useState("materials");
  const [hwOpen, setHwOpen] = useState<Resource | null>(null);
  const [hwNote, setHwNote] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const detail = useQuery({
    queryKey: ["class", id],
    queryFn: () =>
      apiGet<{
        class: Class;
        roster: { student_id: string; student_name: string | null }[];
        myEnrollment: unknown | null;
      }>(`/api/classes/${id}`),
  });
  const resources = useQuery({
    queryKey: ["resources", "class", id],
    queryFn: () => apiGet<{ resources: Resource[] }>(`/api/resources?classId=${id}`),
  });
  const sessions = useQuery({
    queryKey: ["sessions", "class", id],
    queryFn: () => apiGet<{ sessions: Session[] }>(`/api/sessions?from=2000-01-01`),
    select: (d) => (d.sessions ?? []).filter((s) => s.class_id === id),
  });
  const submissions = useQuery({
    queryKey: ["homework", "mine"],
    queryFn: () => apiGet<{ submissions: HomeworkSubmission[] }>("/api/homework"),
    enabled: me?.profile.role === "student",
  });

  const submitHw = useMutation({
    mutationFn: (homeworkId: string) =>
      apiPost("/api/homework", { homework_id: homeworkId, note: hwNote || null }),
    onSuccess: () => {
      setSubmitted(true);
      queryClient.invalidateQueries({ queryKey: ["homework"] });
    },
  });

  if (detail.isLoading) return <Spinner className="mt-16" />;
  const klass = detail.data?.class;
  if (!klass) return <Alert tone="danger">Class not found.</Alert>;

  const roster = detail.data?.roster ?? [];
  const all = resources.data?.resources ?? [];
  const submittedIds = new Set(
    (submissions.data?.submissions ?? []).map((s) => s.homework_id),
  );

  const grouped: Partial<Record<ResourceType, Resource[]>> = {};
  for (const r of all) grouped[r.type] = [...(grouped[r.type] ?? []), r];

  const upcoming = (sessions.data ?? [])
    .filter((s) => s.status === "scheduled")
    .sort((a, b) => a.starts_at.localeCompare(b.starts_at));
  const past = (sessions.data ?? [])
    .filter((s) => s.status !== "scheduled")
    .sort((a, b) => b.starts_at.localeCompare(a.starts_at));

  return (
    <>
      <PageHeader
        title={klass.name}
        subtitle={klass.description ?? undefined}
      />
      <div className="mb-5 flex flex-wrap gap-2">
        {klass.curriculum_tag && <Badge tone="violet">{klass.curriculum_tag}</Badge>}
        <Badge tone="sky">{klass.subject}</Badge>
        <Badge>{klass.level}</Badge>
        <Badge tone="green">
          Tutor: {directory.nameFor(klass.tutor_id) ?? "Unassigned"}
        </Badge>
        <Badge tone="amber">
          Supervisor: {directory.nameFor(klass.supervisor_id) ?? "None assigned"}
        </Badge>
      </div>

      <Tabs
        tabs={[
          { key: "materials", label: "Materials" },
          { key: "homework", label: "Homework" },
          { key: "sessions", label: "Sessions" },
          { key: "students", label: "Students" },
        ]}
        active={tab}
        onChange={setTab}
      />

      {tab === "materials" && (
        <div className="space-y-5">
          {(["lesson_material", "recording", "class_note", "pronunciation_guide", "flashcards", "worksheet"] as ResourceType[]).map(
            (type) =>
              (grouped[type] ?? []).length > 0 && (
                <Card key={type}>
                  <CardHeader
                    title={TYPE_LABELS[type]}
                    subtitle={`${grouped[type]!.length} item${grouped[type]!.length > 1 ? "s" : ""}`}
                  />
                  <CardBody className="space-y-2.5">
                    {grouped[type]!.map((r) => (
                      <ResourceRow key={r.id} resource={r} />
                    ))}
                  </CardBody>
                </Card>
              ),
          )}
          {all.filter((r) => r.type !== "homework").length === 0 && (
            <EmptyState
              icon={<BookOpen className="h-8 w-8" />}
              title="No materials yet"
              description="Your tutor will post lesson materials, recordings and notes here."
            />
          )}
        </div>
      )}

      {tab === "homework" && (
        <div className="space-y-3">
          {(grouped.homework ?? []).length === 0 ? (
            <EmptyState
              icon={<ClipboardList className="h-8 w-8" />}
              title="No homework posted"
              description="When homework is assigned it will show up here with a due date."
            />
          ) : (
            (grouped.homework ?? []).map((hw) => {
              const isSubmitted = submittedIds.has(hw.id);
              const overdue = hw.due_at ? new Date(hw.due_at) < new Date() : false;
              return (
                <Card key={hw.id}>
                  <CardBody className="flex flex-wrap items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="font-bold text-slate-900">{hw.title}</p>
                      <p className="mt-0.5 text-xs text-slate-500">
                        {hw.due_at
                          ? `Due ${formatDateTime(hw.due_at)}`
                          : "No due date"}{" "}
                        {hw.low_data && "· low data"}
                      </p>
                      {isSubmitted && (
                        <Badge tone="green" className="mt-2">
                          Submitted ✓
                        </Badge>
                      )}
                      {overdue && !isSubmitted && (
                        <Badge tone="rose" className="mt-2">
                          Overdue
                        </Badge>
                      )}
                    </div>
                    <div className="flex gap-2">
                      <Button size="sm" variant="outline" onClick={() => {
                        setHwOpen(hw);
                        setHwNote("");
                        setSubmitted(false);
                      }}>
                        View
                      </Button>
                      {me?.profile.role === "student" && !isSubmitted && (
                        <Button size="sm" onClick={() => {
                          setHwOpen(hw);
                          setHwNote("");
                          setSubmitted(false);
                        }}>
                          <Send className="h-3.5 w-3.5" /> Turn in
                        </Button>
                      )}
                    </div>
                  </CardBody>
                </Card>
              );
            })
          )}
        </div>
      )}

      {tab === "sessions" && (
        <div className="space-y-6">
          <Card>
            <CardHeader title="Upcoming class sessions" />
            <CardBody>
              <UpcomingSessionList sessions={upcoming} selfId={me?.profile.id ?? ""} />
            </CardBody>
          </Card>
          <Card>
            <CardHeader title="Past sessions" />
            <CardBody>
              <UpcomingSessionList sessions={past} selfId={me?.profile.id ?? ""} />
            </CardBody>
          </Card>
        </div>
      )}

      {tab === "students" && (
        <Card>
          <CardHeader title="Roster" subtitle={`${roster.length} students enrolled`} />
          <CardBody>
            {roster.length === 0 ? (
              <p className="py-6 text-center text-sm text-slate-400">
                No students enrolled yet.
              </p>
            ) : (
              <ul className="divide-y divide-slate-100">
                {roster.map((s) => (
                  <li key={s.student_id} className="flex items-center gap-3 py-2.5">
                    <Avatar
                      name={s.student_name ?? directory.nameFor(s.student_id) ?? "Student"}
                      seed={directory.avatarFor(s.student_id)}
                    />
                    <span className="text-sm font-semibold text-slate-800">
                      {s.student_name ?? directory.nameFor(s.student_id) ?? "Student"}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </CardBody>
        </Card>
      )}

      {hwOpen && (
        <Modal open onClose={() => setHwOpen(null)} title={hwOpen.title}>
          <p className="whitespace-pre-wrap text-sm leading-relaxed text-slate-700">
            {hwOpen.content ?? "See the attached link."}
          </p>
          {hwOpen.url && (
            <a
              href={hwOpen.url}
              target="_blank"
              className="mt-3 inline-flex items-center gap-1.5 text-sm font-bold text-indigo-600 hover:underline"
            >
              <Download className="h-4 w-4" /> Open attachment
            </a>
          )}
          {me?.profile.role === "student" && !submittedIds.has(hwOpen.id) && (
            <div className="mt-4">
              <Textarea
                placeholder="Write your answers or a note for your tutor…"
                value={hwNote}
                onChange={(e) => setHwNote(e.target.value)}
              />
              {submitted ? (
                <Alert tone="success" >
                  Turned in! Your tutor can see it now.
                </Alert>
              ) : (
                <Button
                  className="mt-3 w-full"
                  loading={submitHw.isPending}
                  onClick={() => submitHw.mutate(hwOpen.id)}
                >
                  Turn in homework
                </Button>
              )}
            </div>
          )}
          {me?.profile.role === "student" && submittedIds.has(hwOpen.id) && !submitted && (
            <Alert tone="success" >
              You already turned this in.
            </Alert>
          )}
        </Modal>
      )}
    </>
  );
}

export function ResourceRow({ resource }: { resource: Resource }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 px-4 py-3">
      <div className="flex min-w-0 items-center gap-3">
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600">
          {TYPE_ICONS[resource.type]}
        </span>
        <div className="min-w-0">
          <p className="truncate text-sm font-bold text-slate-900">
            {resource.title}
          </p>
          <p className="text-xs text-slate-500">
            {resource.description}
            {resource.low_data && " · low data"}
            {resource.size_kb ? ` · ~${Math.round(resource.size_kb / 10) / 100} MB` : ""}
          </p>
        </div>
      </div>
      {resource.url ? (
        <a href={resource.url} target="_blank" rel="noreferrer">
          <Button size="sm" variant="secondary">
            <FileAudio className="h-3.5 w-3.5" /> Open
          </Button>
        </a>
      ) : resource.content ? (
        <Link
          href={`/resources?focus=${resource.id}`}
          className="text-xs font-bold text-indigo-600 hover:underline"
        >
          Read
        </Link>
      ) : null}
    </div>
  );
}


