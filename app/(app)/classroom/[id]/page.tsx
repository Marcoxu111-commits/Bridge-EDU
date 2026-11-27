"use client";

import { use, useEffect, useRef, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  CheckCircle2,
  MonitorPlay,
  Send,
  ShieldCheck,
  Sparkles,
  Video,
} from "lucide-react";
import { apiGet, apiPatch, apiPost } from "@/lib/api-client";
import { useSession } from "@/lib/hooks/use-session";
import { useDirectory } from "@/lib/hooks/use-directory";
import type { Class, LessonPlan, Session, SessionMessage } from "@/lib/types";
import {
  Alert,
  Badge,
  Button,
  Card,
  CardBody,
  CardHeader,
  PageHeader,
  Spinner,
} from "@/components/ui/core";
import { Input } from "@/components/ui/form";
import { ReportButton } from "@/components/features/report-modal";
import { AttendanceModal } from "@/components/features/attendance-modal";
import { cn } from "@/lib/utils";

interface JoinResult {
  demo: boolean;
  roomUrl: string | null;
  token: string | null;
  role: "tutor" | "student" | "supervisor";
}

export default function ClassroomPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const { me } = useSession();
  if (!me) return null;
  return <Classroom sessionId={id} />;
}

function Classroom({ sessionId }: { sessionId: string }) {
  const { me } = useSession();
  const directory = useDirectory();
  const queryClient = useQueryClient();
  const [join, setJoin] = useState<JoinResult | null>(null);
  const [attendanceOpen, setAttendanceOpen] = useState(false);
  const [completed, setCompleted] = useState(false);

  const detail = useQuery({
    queryKey: ["session", sessionId],
    queryFn: () =>
      apiGet<{ session: Session; class: Class | null }>(`/api/sessions/${sessionId}`),
  });

  const joinMutation = useMutation({
    mutationFn: () => apiPost<JoinResult>(`/api/sessions/${sessionId}/join`),
    onSuccess: (data) => setJoin(data),
  });

  useEffect(() => {
    if (detail.data) joinMutation.mutate();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [detail.data?.session.id]);

  const messages = useQuery({
    queryKey: ["messages", sessionId],
    queryFn: () => apiGet<{ messages: SessionMessage[] }>(`/api/sessions/${sessionId}/messages`),
    refetchInterval: 3000,
  });

  if (detail.isLoading || !detail.data || (!join && joinMutation.isPending)) {
    return <Spinner className="mx-auto mt-16" />;
  }
  const { session, class: klass } = detail.data;
  if (!session) return <Alert tone="danger">Session not found.</Alert>;

  const isTutor = session.tutor_id === me?.profile.id;
  const otherId = isTutor ? session.student_id : session.tutor_id;

  async function markCompleted() {
    await apiPatch(`/api/sessions/${sessionId}`, { status: "completed" });
    setCompleted(true);
    setAttendanceOpen(true);
    queryClient.invalidateQueries({ queryKey: ["session", sessionId] });
  }

  return (
    <>
      <PageHeader
        title={session.title}
        subtitle={`${new Date(session.starts_at).toLocaleString()} · ${session.subject}`}
        action={
          <div className="flex flex-wrap gap-2">
            <ReportButton sessionId={sessionId} classId={session.class_id} />
            {isTutor && session.status === "scheduled" && (
              <Button onClick={markCompleted} loading={false}>
                <CheckCircle2 className="h-4 w-4" /> End & complete
              </Button>
            )}
          </div>
        }
      />

      <div className="mb-4 flex flex-wrap gap-2">
        <Badge tone={session.status === "scheduled" ? "indigo" : session.status === "completed" ? "green" : "rose"}>
          {session.status}
        </Badge>
        {klass && <Badge tone="violet">{klass.name}</Badge>}
        {join?.role === "supervisor" && (
          <Badge tone="amber">
            <ShieldCheck className="h-3 w-3" /> Adult supervisor
          </Badge>
        )}
        {otherId && (
          <Badge tone="sky">
            {isTutor ? "Student" : "Tutor"}: {directory.nameFor(otherId)}
          </Badge>
        )}
      </div>

      {completed && (
        <Alert tone="success" title="Session completed" >
          Attendance is open below — record it, then students get their exit
          check on the classroom page.
        </Alert>
      )}

      <div className="mt-4 grid gap-5 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-4">
          <Card className="overflow-hidden">
            <div className="relative aspect-video w-full bg-slate-900">
              {join?.demo ? (
                <DemoVideoPanel session={session} role={join.role} />
              ) : join?.roomUrl && join.token ? (
                <iframe
                  title="Virtual classroom"
                  src={`${join.roomUrl}?t=${join.token}`}
                  allow="camera; microphone; fullscreen; display-capture; autoplay"
                  className="absolute inset-0 h-full w-full border-0"
                />
              ) : (
                <div className="absolute inset-0 flex flex-col items-center justify-center text-white">
                  <Spinner className="h-8 w-8" />
                  <p className="mt-3 text-sm text-slate-300">Preparing the room…</p>
                  {joinMutation.isError && (
                    <p className="mt-2 max-w-sm text-center text-xs text-rose-300">
                      {(joinMutation.error as Error).message}
                    </p>
                  )}
                </div>
              )}
            </div>
          </Card>

          {isTutor && <LessonPlanTools session={session} />}

          {(isTutor || me?.profile.role === "admin") && session.status !== "scheduled" && (
            <Card>
              <CardHeader
                title="Attendance & participation"
                subtitle="Records volunteer hours and student progress"
                action={
                  <Button size="sm" variant="secondary" onClick={() => setAttendanceOpen(true)}>
                    {completed ? "Edit" : "Record"}
                  </Button>
                }
              />
              <CardBody>
                <p className="text-xs text-slate-500">
                  Mark each student present/late/absent, minutes attended, and a
                  1–5 participation score. This powers volunteer hour totals and
                  student progress tracking.
                </p>
              </CardBody>
            </Card>
          )}
        </div>

        <ChatPanel
          sessionId={sessionId}
          messages={messages.data?.messages ?? []}
          selfId={me?.profile.id ?? ""}
        />
      </div>

      {attendanceOpen && (
        <AttendanceModal session={session} onClose={() => setAttendanceOpen(false)} />
      )}
    </>
  );
}

function DemoVideoPanel({
  session,
  role,
}: {
  session: Session;
  role: string;
}) {
  return (
    <div className="absolute inset-0 flex flex-col items-center justify-center bg-gradient-to-br from-slate-800 to-slate-900 p-6 text-center">
      <Badge tone="indigo">
        <MonitorPlay className="h-3 w-3" /> Demo classroom
      </Badge>
      <p className="mt-3 max-w-md text-sm leading-relaxed text-slate-300">
        Video is not configured on this deployment (no Daily.co API key yet), so
        this is a preview of the supervised classroom. In the real room:{" "}
        <strong className="text-white">tutor + student video</strong>, a{" "}
        <strong className="text-white">platform-owned chat</strong> (visible in
        the panel), and an <strong className="text-white">adult supervisor</strong>{" "}
        who can join every session.
      </p>
      <div className="mt-5 flex items-center gap-3">
        {["You", role === "tutor" ? "Student" : "Tutor", "Supervisor"].map((label, i) => (
          <div key={label} className="flex flex-col items-center gap-1.5">
            <div
              className={cn(
                "flex h-20 w-28 items-center justify-center rounded-xl border text-xs font-bold",
                i === 0
                  ? "border-indigo-400 bg-indigo-500/20 text-indigo-200"
                  : i === 2
                    ? "border-amber-400/60 bg-amber-500/10 text-amber-200"
                    : "border-slate-500 bg-slate-700/50 text-slate-300",
              )}
            >
              🎥 {label}
            </div>
            <span className="text-[10px] text-slate-400">
              {i === 0 ? "camera on" : "invited"}
            </span>
          </div>
        ))}
      </div>
      <p className="mt-4 text-[11px] text-slate-500">Room: {session.id}</p>
    </div>
  );
}

function ChatPanel({
  sessionId,
  messages,
  selfId,
}: {
  sessionId: string;
  messages: SessionMessage[];
  selfId: string;
}) {
  const [draft, setDraft] = useState("");
  const bottomRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages.length]);

  async function send() {
    const content = draft.trim();
    if (!content) return;
    setDraft("");
    await apiPost(`/api/sessions/${sessionId}/messages`, { content });
  }

  return (
    <Card className="flex h-[560px] flex-col">
      <CardHeader
        title="Session chat"
        subtitle="Saved and reviewable by administrators for safety"
      />
      <div className="flex-1 space-y-2.5 overflow-y-auto px-4 py-3">
        {messages.length === 0 && (
          <p className="py-8 text-center text-sm text-slate-400">
            Say hi to get started 👋
          </p>
        )}
        {messages.map((m) => (
          <div
            key={m.id}
            className={cn(
              "flex",
              m.author_id === selfId ? "justify-end" : "justify-start",
            )}
          >
            <div
              className={cn(
                "max-w-[80%] rounded-2xl px-3.5 py-2.5 text-sm",
                m.author_id === selfId
                  ? "bg-indigo-600 text-white"
                  : "bg-slate-100 text-slate-800",
              )}
            >
              {m.author_id !== selfId && (
                <p className="mb-0.5 text-[10px] font-bold text-slate-500">
                  {m.author_name}
                  {m.author_role === "admin" && " · supervisor"}
                </p>
              )}
              <p className="whitespace-pre-wrap leading-relaxed">{m.content}</p>
            </div>
          </div>
        ))}
        <div ref={bottomRef} />
      </div>
      <div className="flex items-center gap-2 border-t border-slate-100 p-3">
        <Input
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && !e.shiftKey && send()}
          placeholder="Type a message…"
        />
        <Button onClick={send} size="md" aria-label="Send">
          <Send className="h-4 w-4" />
        </Button>
      </div>
    </Card>
  );
}

function LessonPlanTools({ session }: { session: Session }) {
  const [topic, setTopic] = useState("");
  const [plan, setPlan] = useState<LessonPlan | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function generate() {
    setBusy(true);
    setError(null);
    try {
      const res = await apiPost<{ plan: LessonPlan }>("/api/ai/lesson-plan", {
        subject: session.subject,
        topic: topic || session.title,
        grade_level: 9,
        student_context: null,
      });
      setPlan(res.plan);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not generate a plan");
    } finally {
      setBusy(false);
    }
  }

  return (
    <Card>
      <CardHeader
        title="Teaching assistant"
        subtitle="Draft a lesson plan you can edit and make your own — AI assists, you teach"
        action={<Badge tone="violet"><Sparkles className="h-3 w-3" /> AI assist</Badge>}
      />
      <CardBody className="space-y-3">
        <div className="flex gap-2">
          <Input
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            placeholder={`What are you covering? e.g. "slope from two points"`}
          />
          <Button onClick={generate} loading={busy}>
            Draft plan
          </Button>
        </div>
        {error && <Alert tone="danger">{error}</Alert>}
        {plan && (
          <div className="space-y-3 rounded-xl bg-indigo-50/60 p-4 text-sm text-slate-700">
            <p>
              <strong>Objective:</strong> {plan.objective}
            </p>
            <p>
              <strong>Warm-up:</strong> {plan.warm_up}
            </p>
            <div>
              <strong>Lesson steps:</strong>
              <ol className="mt-1 list-decimal space-y-1 pl-5">
                {plan.lesson_steps.map((s, i) => (
                  <li key={i}>{s}</li>
                ))}
              </ol>
            </div>
            <div>
              <strong>Practice:</strong>
              <ul className="mt-1 list-disc space-y-1 pl-5">
                {plan.practice.map((s, i) => (
                  <li key={i}>{s}</li>
                ))}
              </ul>
            </div>
            <div>
              <strong>Check for understanding:</strong>
              <ul className="mt-1 list-disc space-y-1 pl-5">
                {plan.check_for_understanding.map((s, i) => (
                  <li key={i}>{s}</li>
                ))}
              </ul>
            </div>
            {plan.notes && <p className="text-xs text-slate-500">{plan.notes}</p>}
            <div className="flex gap-2 pt-1">
              <Button size="sm" variant="secondary" onClick={generate} loading={busy}>
                <Video className="h-3.5 w-3.5" /> Regenerate
              </Button>
              <Button
                size="sm"
                variant="outline"
                onClick={async () => {
                  const res = await apiPost<{ pkg: import("@/lib/types").OfflinePackage }>(
                    "/api/ai/offline-package",
                    {
                      subject: session.subject,
                      topic: topic || session.title,
                      grade_level: 9,
                    },
                  );
                  const blob = new Blob(
                    [
                      `${res.pkg.title}\n\n${res.pkg.summary}\n\nFILL-IN NOTES\n${res.pkg.fill_in_notes.map((n) => `- ${n}`).join("\n")}\n\nFLASHCARDS\n${res.pkg.flashcards.map((f) => `- ${f.front} → ${f.back}`).join("\n")}\n\nPRACTICE\n${res.pkg.practice.map((n) => `- ${n}`).join("\n")}\n\nNEXT STEPS\n${res.pkg.next_steps.map((n) => `- ${n}`).join("\n")}`,
                    ],
                    { type: "text/plain" },
                  );
                  const url = URL.createObjectURL(blob);
                  const a = document.createElement("a");
                  a.href = url;
                  a.download = `${res.pkg.title.replace(/[^a-z0-9]+/gi, "-").toLowerCase()}.txt`;
                  a.click();
                  URL.revokeObjectURL(url);
                }}
              >
                <Sparkles className="h-3.5 w-3.5" /> Offline study pack
              </Button>
            </div>
          </div>
        )}
      </CardBody>
    </Card>
  );
}
