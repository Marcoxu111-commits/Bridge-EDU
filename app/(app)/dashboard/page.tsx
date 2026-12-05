"use client";

import Link from "next/link";
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  AlertTriangle,
  ArrowRight,
  GraduationCap,
  ShieldAlert,
  Users,
} from "lucide-react";
import { apiGet } from "@/lib/api-client";
import { useEnglishRequirement } from "@/lib/hooks/use-english-requirement";
import { useSession } from "@/lib/hooks/use-session";
import { formatDateTime } from "@/lib/time";
import { EnglishOnboarding } from "@/components/features/english-onboarding";
import { QuickFeedback } from "@/components/features/quick-feedback";
import { cn, subjectTone } from "@/lib/utils";
import type { Class, Resource, Session } from "@/lib/types";
import {
  Badge,
  Button,
  Card,
  CardBody,
  CardHeader,
  LinkButton,
  PageHeader,
  Progress,
  Spinner,
  StatCard,
} from "@/components/ui/core";
import {
  NextSessionCard,
  UpcomingSessionList,
} from "@/components/features/session-cards";

interface ProgressPayload {
  progress: {
    delta_growth: number | null;
    latest_score: number | null;
    initial_score: number | null;
    attendance_rate: number | null;
    participation_avg: number | null;
  };
}
interface ImpactPayload {
  summary: {
    total_minutes: number;
    completed_sessions: number;
    students_helped: number;
    weekly_minutes: number;
    weekly_cap_minutes: number;
  };
}
interface PeoplePayload {
  people: { id: string; full_name: string; role: string }[];
}
interface StatsPayload {
  stats: {
    students: number;
    tutors_active: number;
    tutors_pending: number;
    sessions_completed: number;
    sessions_upcoming: number;
    volunteer_hours: number;
    avg_delta_growth: number | null;
    open_reports: number;
  };
  people: PeoplePayload["people"];
}
interface HomeworkPayload {
  submissions: { homework_id: string }[];
}

export default function DashboardPage() {
  const { me } = useSession();
  if (!me) return null;
  const role = me.profile.role;
  if (role === "student") return <StudentDashboard />;
  if (role === "tutor") return <TutorDashboard />;
  return <AdminDashboard />;
}

function DashboardGreeting({ name, dashboard }: { name: string; dashboard: string }) {
  const [visible, setVisible] = useState(true);

  return (
    <>
      <h1 className="sr-only">{dashboard}</h1>
      {visible && (
        <p
          className="dashboard-greeting mb-5 text-[clamp(1.65rem,3vw,2.75rem)] font-semibold leading-tight text-[#0b1c46]"
          onAnimationEnd={() => setVisible(false)}
        >
          Welcome back, {name}
        </p>
      )}
    </>
  );
}

function useUpcomingSessions() {
  return useQuery({
    queryKey: ["sessions", "upcoming"],
    queryFn: () => apiGet<{ sessions: Session[] }>("/api/sessions"),
    select: (d) =>
      (d.sessions ?? [])
        .filter(
          (s) => s.status === "scheduled" && new Date(s.starts_at) > new Date(),
        )
        .sort((a, b) => a.starts_at.localeCompare(b.starts_at)),
  });
}

function StudentDashboard() {
  const { me } = useSession();
  const sessions = useUpcomingSessions();
  const progress = useQuery({
    queryKey: ["progress"],
    queryFn: () => apiGet<ProgressPayload>("/api/progress"),
  });
  const enrollments = useQuery({
    queryKey: ["enrollments"],
    queryFn: () => apiGet<{ enrollments: { class_id: string }[] }>("/api/enrollments"),
  });
  const classes = useQuery({
    queryKey: ["classes"],
    queryFn: () => apiGet<{ classes: Class[] }>("/api/classes"),
  });
  const resources = useQuery({
    queryKey: ["resources", "all"],
    queryFn: () => apiGet<{ resources: Resource[] }>("/api/resources"),
  });
  const submissions = useQuery({
    queryKey: ["homework", "mine"],
    queryFn: () => apiGet<HomeworkPayload>("/api/homework"),
  });
  const { attempts, locked } = useEnglishRequirement();

  const myClassIds = new Set((enrollments.data?.enrollments ?? []).map((e) => e.class_id));
  const myClassNames = new Map(
    (classes.data?.classes ?? []).map((c) => [c.id, c.name]),
  );
  const myClassSubjects = new Map(
    (classes.data?.classes ?? []).map((c) => [c.id, c.subject]),
  );
  const submittedIds = new Set(
    (submissions.data?.submissions ?? []).map((s) => s.homework_id),
  );
  const homeworkDue = (resources.data?.resources ?? [])
    .filter(
      (r) =>
        r.type === "homework" &&
        r.due_at &&
        new Date(r.due_at) > new Date() &&
        (!r.class_id || myClassIds.has(r.class_id)) &&
        !submittedIds.has(r.id),
    )
    .sort((a, b) => (a.due_at ?? "").localeCompare(b.due_at ?? ""))
    .slice(0, 4);

  const next = sessions.data?.[0];
  const rest = (sessions.data ?? []).slice(1, 6);
  const delta = progress.data?.progress.delta_growth;

  if (!me || sessions.isLoading) {
    return <Spinner className="mx-auto mt-16" />;
  }

  return (
    <>
      <DashboardGreeting
        name={me.profile.full_name.split(" ")[0]}
        dashboard="Student dashboard"
      />
      <div className="space-y-5">
        {locked && attempts && (
          <EnglishOnboarding
            key={me.profile.id}
            studentId={me.profile.id}
            showOnFirstVisit={me.englishOnboarding}
            unfinishedAttempt={[...attempts].reverse().find((attempt) =>
              attempt.subject === "english" && !attempt.submitted_at)}
          />
        )}
        {next ? (
          <NextSessionCard session={next} role="student" />
        ) : (
          <Card>
            <CardBody className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h3 className="font-bold text-slate-900">No sessions booked yet</h3>
                <p className="text-sm text-slate-500">
                  {locked ? "Booking unlocks when you finish the English diagnostic." : "Find a tutor to book your first lesson."}
                </p>
              </div>
              {locked ? (
                <Button disabled variant="secondary" className="bg-slate-200 text-slate-700">
                  Find a tutor <ArrowRight className="h-4 w-4" />
                </Button>
              ) : (
                <LinkButton href="/find-tutor">
                  Find a tutor <ArrowRight className="h-4 w-4" />
                </LinkButton>
              )}
            </CardBody>
          </Card>
        )}

        <div className="peer-dashboard-stats grid sm:grid-cols-3">
          <StatCard
            label="Upcoming sessions"
            value={sessions.data?.length ?? 0}
            hint="scheduled"
          />
          <StatCard
            label="Latest diagnostic"
            value={
              progress.data?.progress.latest_score != null
                ? `${progress.data.progress.latest_score}%`
                : "—"
            }
            hint={
              delta != null
                ? `${delta >= 0 ? "+" : ""}${delta}% growth`
                : "take a follow-up to see growth"
            }
          />
          <StatCard
            label="My classes"
            value={myClassIds.size}
            hint="enrolled"
          />
        </div>

        <div className="grid items-start gap-5 xl:grid-cols-[1.4fr_1fr]">
          <Card>
            <CardHeader
              title="Coming up"
              subtitle="Sessions and class meetings after your next booking"
              action={
                <Link href="/schedule" className="text-xs font-bold text-indigo-600 hover:underline">
                  View calendar
                </Link>
              }
            />
            <CardBody>
              <UpcomingSessionList
                sessions={rest}
                selfId={me.profile.id}
                emptyAction={!locked && (
                  <LinkButton href="/find-tutor" variant="secondary" size="sm">
                    Find a tutor
                  </LinkButton>
                )}
              />
            </CardBody>
          </Card>

          <Card>
            <CardHeader
              title="Homework due"
              subtitle="From your classes"
              action={
                <Link href="/resources" className="text-xs font-bold text-indigo-600 hover:underline">
                  All
                </Link>
              }
            />
            <CardBody>
              {homeworkDue.length === 0 ? (
                <p className="py-2 text-sm text-slate-600">
                  Nothing due right now
                </p>
              ) : (
                <ul className="space-y-2.5">
                  {homeworkDue.map((hw) => {
                    const tone = subjectTone(
                      hw.subject ??
                        (hw.class_id ? myClassSubjects.get(hw.class_id) : null),
                    );
                    return (
                      <li
                        key={hw.id}
                        className={cn("rounded-sm border p-3", tone.bg, tone.border)}
                      >
                        <p className="text-sm font-bold text-slate-900">{hw.title}</p>
                        <p className="mt-0.5 text-xs text-slate-500">
                          {hw.class_id
                            ? myClassNames.get(hw.class_id) ?? "Class"
                            : "General"}{" "}
                          · due {formatDateTime(hw.due_at as string)}
                        </p>
                        <Link
                          href={`/classes/${hw.class_id ?? ""}`}
                          className={cn(
                            "mt-1.5 inline-block text-xs font-bold hover:underline",
                            tone.text,
                          )}
                        >
                          Open homework →
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              )}
            </CardBody>
          </Card>
        </div>

        <QuickFeedback />
      </div>
    </>
  );
}

function TutorDashboard() {
  const { me } = useSession();
  const sessions = useUpcomingSessions();
  const impact = useQuery({
    queryKey: ["impact"],
    queryFn: () => apiGet<ImpactPayload>("/api/impact"),
  });
  const availability = useQuery({
    queryKey: ["availability", me?.profile.id],
    queryFn: () =>
      apiGet<{ windows: unknown[] }>(`/api/availability?tutorId=${me?.profile.id}`),
    enabled: Boolean(me),
  });
  const classes = useQuery({
    queryKey: ["classes"],
    queryFn: () => apiGet<{ classes: Class[] }>("/api/classes"),
  });

  const next = sessions.data?.[0];
  const rest = (sessions.data ?? []).slice(1, 6);
  const summary = impact.data?.summary;
  const weeklyPct = summary
    ? Math.round((summary.weekly_minutes / Math.max(summary.weekly_cap_minutes, 1)) * 100)
    : 0;
  const myClasses = (classes.data?.classes ?? []).filter(
    (c) => c.tutor_id === me?.profile.id,
  );
  const status = me?.tutor?.status ?? "active";

  if (!me) return <Spinner className="mx-auto mt-16" />;

  return (
    <>
      <DashboardGreeting
        name={me.profile.full_name.split(" ")[0]}
        dashboard="Tutor dashboard"
      />
      <div className="space-y-5">
        {status === "pending_review" && (
          <Card className="border-amber-200 bg-amber-50/60">
            <CardBody className="text-sm text-amber-900">
              <p className="font-bold">Your application is under review</p>
              <p className="mt-1">
                An administrator will approve your registration soon. You can
                still set your availability and explore resources.
              </p>
            </CardBody>
          </Card>
        )}
        {next ? (
          <NextSessionCard session={next} role="tutor" />
        ) : (
          <Card>
            <CardBody className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h3 className="font-bold text-slate-900">No sessions booked yet</h3>
                <p className="text-sm text-slate-500">
                  Make sure your availability is up to date so students can book you.
                </p>
              </div>
              <LinkButton href="/schedule" variant="secondary">
                Set availability
              </LinkButton>
            </CardBody>
          </Card>
        )}

        {(availability.data?.windows.length ?? 0) === 0 && (
          <Card className="border-rose-200 bg-rose-50/60">
            <CardBody className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-start gap-3">
                <AlertTriangle className="mt-0.5 h-5 w-5 text-rose-600" />
                <div>
                  <h3 className="font-bold text-slate-900">Your availability is empty</h3>
                  <p className="text-sm text-slate-600">
                    Students can only book times you mark as available.
                  </p>
                </div>
              </div>
              <LinkButton href="/schedule" variant="secondary">
                Add availability
              </LinkButton>
            </CardBody>
          </Card>
        )}

        <div className="peer-dashboard-stats grid sm:grid-cols-3">
          <StatCard
            label="This week"
            value={`${summary?.weekly_minutes ?? 0} min`}
            hint={`cap ${summary?.weekly_cap_minutes ?? 0}`}
          />
          <StatCard
            label="Total volunteer time"
            value={`${Math.round((summary?.total_minutes ?? 0) / 6) / 10} h`}
            hint={`${summary?.completed_sessions ?? 0} sessions`}
          />
          <StatCard
            label="Students helped"
            value={summary?.students_helped ?? 0}
            hint="unique"
          />
        </div>

        <Card>
          <CardBody>
            <div className="mb-2 flex items-center justify-between text-sm">
              <span className="font-bold text-slate-800">Weekly goal</span>
              <span className="text-slate-500">
                {summary?.weekly_minutes ?? 0} / {summary?.weekly_cap_minutes ?? 0} min
              </span>
            </div>
            <Progress value={weeklyPct} />
          </CardBody>
        </Card>

        <div className="grid items-start gap-5 xl:grid-cols-[1.4fr_1fr]">
          <Card>
            <CardHeader title="Coming up" subtitle="Sessions you are teaching" />
            <CardBody>
              <UpcomingSessionList sessions={rest} selfId={me.profile.id} />
            </CardBody>
          </Card>
          <Card>
            <CardHeader
              title="My classes"
              subtitle="Groups you lead"
              action={
                <Link href="/classes" className="text-xs font-bold text-indigo-600 hover:underline">
                  Open
                </Link>
              }
            />
            <CardBody>
              {myClasses.length === 0 ? (
                <p className="py-2 text-sm text-slate-600">
                  No classes assigned yet.
                </p>
              ) : (
                <ul className="space-y-2.5">
                  {myClasses.map((c) => (
                    <li
                      key={c.id}
                      className="flex items-center justify-between rounded-sm border border-slate-200 px-4 py-3"
                    >
                      <div>
                        <p className="text-sm font-bold text-slate-900">{c.name}</p>
                        <p className="text-xs text-slate-500">
                          {c.subject} · {c.level}
                        </p>
                      </div>
                      <Link href={`/classes/${c.id}`}>
                        <Button size="sm" variant="secondary">
                          Open
                        </Button>
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </CardBody>
          </Card>
        </div>
      </div>
    </>
  );
}

function AdminDashboard() {
  const admin = useQuery({
    queryKey: ["admin-people"],
    queryFn: () => apiGet<StatsPayload>("/api/admin/people"),
  });
  const stats = admin.data?.stats;
  return (
    <>
      <PageHeader
        title="Platform overview"
        subtitle="The pulse of the Bridge EDU pilot."
      />
      {admin.isLoading ? (
        <Spinner className="mt-16" />
      ) : (
        <div className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <StatCard label="Students" value={stats?.students ?? 0} hint="registered" />
            <StatCard
              label="Active tutors"
              value={stats?.tutors_active ?? 0}
              hint={`${stats?.tutors_pending ?? 0} pending`}
              tone="amber"
            />
            <StatCard
              label="Sessions completed"
              value={stats?.sessions_completed ?? 0}
              hint={`${stats?.sessions_upcoming ?? 0} upcoming`}
              tone="green"
            />
            <StatCard
              label="Volunteer hours"
              value={`${stats?.volunteer_hours ?? 0}h`}
              hint="total"
              tone="violet"
            />
          </div>
          <div className="grid gap-4 sm:grid-cols-3">
            <Card className="border-amber-200 bg-amber-50/50">
              <CardBody>
                <p className="flex items-center gap-2 text-sm font-bold text-slate-900">
                  <GraduationCap className="h-4 w-4 text-amber-600" />
                  Average delta growth
                </p>
                <p className="mt-2 text-3xl font-extrabold text-slate-900">
                  {stats?.avg_delta_growth != null
                    ? `${stats.avg_delta_growth >= 0 ? "+" : ""}${stats.avg_delta_growth}%`
                    : "—"}
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  first vs. latest diagnostics, across all students
                </p>
              </CardBody>
            </Card>
            <Card className="border-rose-200 bg-rose-50/50">
              <CardBody>
                <p className="flex items-center gap-2 text-sm font-bold text-slate-900">
                  <ShieldAlert className="h-4 w-4 text-rose-600" />
                  Open safeguarding reports
                </p>
                <p className="mt-2 text-3xl font-extrabold text-slate-900">
                  {stats?.open_reports ?? 0}
                </p>
                <Link
                  href="/admin/reports"
                  className="mt-1 inline-block text-xs font-bold text-rose-700 hover:underline"
                >
                  Review queue →
                </Link>
              </CardBody>
            </Card>
            <Card>
              <CardBody>
                <p className="flex items-center gap-2 text-sm font-bold text-slate-900">
                  <Users className="h-4 w-4 text-indigo-600" />
                  Tutor approvals waiting
                </p>
                <p className="mt-2 text-3xl font-extrabold text-slate-900">
                  {stats?.tutors_pending ?? 0}
                </p>
                <Link
                  href="/admin/tutors"
                  className="mt-1 inline-block text-xs font-bold text-indigo-600 hover:underline"
                >
                  Review applications →
                </Link>
              </CardBody>
            </Card>
          </div>
          <Card>
            <CardHeader title="Recent people" subtitle="Newest registrations first" />
            <CardBody>
              <ul className="divide-y divide-slate-100">
                {(admin.data?.people ?? [])
                  .slice(-6)
                  .reverse()
                  .map((p) => (
                    <li key={p.id} className="flex items-center justify-between py-2.5">
                      <span className="text-sm font-semibold text-slate-800">
                        {p.full_name}
                      </span>
                      <Badge
                        tone={
                          p.role === "admin"
                            ? "rose"
                            : p.role === "tutor"
                              ? "amber"
                              : "indigo"
                        }
                      >
                        {p.role}
                      </Badge>
                    </li>
                  ))}
              </ul>
            </CardBody>
          </Card>
        </div>
      )}
    </>
  );
}
