"use client";

import { CalendarDays, Clock, MonitorPlay, Video } from "lucide-react";
import { formatDateTime } from "@/lib/time";
import type { Session } from "@/lib/types";
import { useEnglishRequirement } from "@/lib/hooks/use-english-requirement";
import { useDirectory } from "@/lib/hooks/use-directory";
import { Avatar, Badge, Button, Card, CardBody, EmptyState, LinkButton } from "@/components/ui/core";
import { cn, subjectTone } from "@/lib/utils";

export function SessionStatusBadge({ status }: { status: Session["status"] }) {
  const tone =
    status === "completed"
      ? "green"
      : status === "scheduled"
        ? "indigo"
        : status === "cancelled"
          ? "rose"
          : "amber";
  const label =
    status === "no_show"
      ? "No show"
      : status.charAt(0).toUpperCase() + status.slice(1);
  return <Badge tone={tone as "green" | "indigo" | "rose" | "amber"}>{label}</Badge>;
}

export function NextSessionCard({
  session,
  role,
}: {
  session: Session;
  role: "student" | "tutor";
}) {
  const directory = useDirectory();
  const otherId = role === "student" ? session.tutor_id : session.student_id;
  const other = otherId ? directory.nameFor(otherId) : null;
  const tone = subjectTone(session.subject);
  return (
    <Card className={cn("overflow-hidden", tone.bg, tone.border)}>
      <CardBody className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className={cn("text-xs font-bold uppercase tracking-wide", tone.text)}>
            Next session · {session.subject}
          </p>
          <h3 className="mt-1 text-xl font-extrabold text-slate-900">
            {session.title}
          </h3>
          <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-slate-600">
            <span className="inline-flex items-center gap-1">
              <CalendarDays className="h-4 w-4" />
              {formatDateTime(session.starts_at, Intl.DateTimeFormat().resolvedOptions().timeZone)}
            </span>
            <span className="inline-flex items-center gap-1">
              <Clock className="h-4 w-4" />
              {Math.round(
                (new Date(session.ends_at).getTime() -
                  new Date(session.starts_at).getTime()) /
                  60000,
              )}{" "}
              min
            </span>
            {other && (
              <span className="inline-flex items-center gap-1.5">
                <Avatar
                  name={other}
                  seed={directory.avatarFor(otherId)}
                  className="h-6 w-6 text-[10px]"
                />
                {role === "student" ? "with" : "tutoring"} {other}
              </span>
            )}
          </p>
        </div>
        <ClassroomButton sessionId={session.id} size="lg">
          <Video className="h-5 w-5" /> Join classroom
        </ClassroomButton>
      </CardBody>
    </Card>
  );
}

export function UpcomingSessionList({
  sessions,
  selfId,
  emptyAction,
}: {
  sessions: Session[];
  selfId: string;
  emptyAction?: React.ReactNode;
}) {
  const directory = useDirectory();
  if (sessions.length === 0) {
    return (
      <EmptyState
        icon={<MonitorPlay className="h-8 w-8" />}
        title="Nothing scheduled yet"
        description="Once a session is booked it will appear here with a join button."
        action={emptyAction}
      />
    );
  }
  return (
    <ul className="space-y-2.5">
      {sessions.map((s) => {
        const isTutor = s.tutor_id === selfId;
        const otherId = isTutor ? s.student_id : s.tutor_id;
        const other = otherId ? directory.nameFor(otherId) : "Whole class";
        const tone = subjectTone(s.subject);
        return (
          <li
            key={s.id}
            className={cn(
              "flex flex-wrap items-center justify-between gap-3 rounded-xl border px-4 py-3",
              tone.bg,
              tone.border,
              s.status !== "scheduled" && "opacity-70",
            )}
          >
            <div className="min-w-0">
              <p className="truncate text-sm font-bold text-slate-900">{s.title}</p>
              <p className="mt-0.5 text-xs text-slate-500">
                {formatDateTime(s.starts_at, Intl.DateTimeFormat().resolvedOptions().timeZone)}
                {other ? ` · ${isTutor ? "Student" : "Tutor"}: ${other}` : ""}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <SessionStatusBadge status={s.status} />
              {s.status === "scheduled" && (
                <ClassroomButton sessionId={s.id} size="sm" variant="secondary">
                  Open
                </ClassroomButton>
              )}
            </div>
          </li>
        );
      })}
    </ul>
  );
}

function ClassroomButton({
  sessionId,
  size,
  variant,
  children,
}: {
  sessionId: string;
  size: "sm" | "lg";
  variant?: "secondary";
  children: React.ReactNode;
}) {
  const { locked } = useEnglishRequirement();

  if (locked) {
    return (
      <Button disabled size={size} variant="secondary" className="bg-slate-200 text-slate-700">
        {children}
      </Button>
    );
  }

  return (
    <LinkButton href={`/classroom/${sessionId}`} size={size} variant={variant}>
      {children}
    </LinkButton>
  );
}
