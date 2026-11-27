"use client";

import { useQuery } from "@tanstack/react-query";
import { Clock, Trophy, Users } from "lucide-react";
import { apiGet } from "@/lib/api-client";
import { useSession } from "@/lib/hooks/use-session";
import { formatDate } from "@/lib/time";
import {
  Badge,
  Card,
  CardBody,
  CardHeader,
  EmptyState,
  LinkButton,
  PageHeader,
  Progress,
  Spinner,
  StatCard,
} from "@/components/ui/core";
import { DeltaChart, SkillTrendBars } from "@/components/features/charts";

interface ProgressPayload {
  progress: {
    initial_score: number | null;
    latest_score: number | null;
    delta_growth: number | null;
    attendance_rate: number | null;
    participation_avg: number | null;
    attempts: {
      id: string;
      subject: string;
      kind: string;
      score_pct: number;
      submitted_at: string;
    }[];
    skill_trends: Record<string, { initial: number | null; latest: number | null }>;
  };
}

export default function ProgressPage() {
  const { me } = useSession();
  if (!me) return null;
  return me.profile.role === "tutor" ? <TutorImpact /> : <StudentProgress />;
}

function StudentProgress() {
  const { me } = useSession();
  const progress = useQuery({
    queryKey: ["progress", "detail"],
    queryFn: () => apiGet<ProgressPayload>("/api/progress"),
  });
  if (!me || progress.isLoading) return <Spinner className="mt-16" />;
  const p = progress.data?.progress;
  if (!p) return null;

  const points = p.attempts.map((a) => ({
    label: `${a.kind === "initial" ? "base" : "retake"} · ${formatDate(a.submitted_at)}`,
    value: a.score_pct,
  }));
  const delta = p.delta_growth;

  return (
    <>
      <PageHeader
        title="My progress"
        subtitle="Growth measured from your diagnostics — the whole point of Bridge EDU."
      />
      <div className="space-y-6">
        <div className="grid gap-4 sm:grid-cols-3">
          <StatCard
            label="First diagnostic"
            value={p.initial_score != null ? `${p.initial_score}%` : "—"}
            hint="baseline"
          />
          <StatCard
            label="Latest diagnostic"
            value={p.latest_score != null ? `${p.latest_score}%` : "—"}
            hint="most recent"
            tone="sky"
          />
          <StatCard
            label="Delta growth"
            value={delta != null ? `${delta >= 0 ? "+" : ""}${delta}%` : "—"}
            hint={delta != null ? "first → latest" : "retake a diagnostic to measure"}
            tone="green"
          />
        </div>

        <Card>
          <CardHeader title="Growth over time" subtitle="Every diagnostic you have taken" />
          <CardBody>
            <DeltaChart points={points} />
          </CardBody>
        </Card>

        <div className="grid gap-6 lg:grid-cols-2">
          <Card>
            <CardHeader title="Skills" subtitle="Your baseline vs. latest by skill" />
            <CardBody>
              <SkillTrendBars skills={p.skill_trends} />
            </CardBody>
          </Card>
          <Card>
            <CardHeader title="Engagement" subtitle="Showing up and speaking up" />
            <CardBody className="space-y-4">
              <div>
                <div className="mb-1 flex justify-between text-sm">
                  <span className="font-bold text-slate-800">Attendance</span>
                  <span className="text-slate-500">{p.attendance_rate ?? "—"}%</span>
                </div>
                <Progress value={p.attendance_rate ?? 0} barClassName="bg-emerald-500" />
              </div>
              <div>
                <div className="mb-1 flex justify-between text-sm">
                  <span className="font-bold text-slate-800">Average participation</span>
                  <span className="text-slate-500">{p.participation_avg ?? "—"} / 5</span>
                </div>
                <Progress
                  value={(p.participation_avg ?? 0) * 20}
                  barClassName="bg-violet-500"
                />
              </div>
              <p className="text-xs leading-relaxed text-slate-500">
                Attendance and participation are recorded by your tutor after
                each session and shown to you here.
              </p>
              <LinkButton href="/assessment" variant="secondary" size="sm">
                Retake a diagnostic
              </LinkButton>
            </CardBody>
          </Card>
        </div>
      </div>
    </>
  );
}

interface ImpactPayload {
  summary: {
    total_minutes: number;
    completed_sessions: number;
    students_helped: number;
    weekly_minutes: number;
    weekly_cap_minutes: number;
    recent_entries: { date: string; minutes: number; session_title: string }[];
  };
}

function TutorImpact() {
  const impact = useQuery({
    queryKey: ["impact", "detail"],
    queryFn: () => apiGet<ImpactPayload>("/api/impact"),
  });
  if (impact.isLoading) return <Spinner className="mt-16" />;
  const s = impact.data?.summary;
  if (!s) return null;

  return (
    <>
      <PageHeader
        title="My impact"
        subtitle="Your volunteer record — sessions, hours and students helped. Print this page for applications."
        action={
          <Badge tone="green">
            <Trophy className="h-3 w-3" /> Volunteer record
          </Badge>
        }
      />
      <div className="space-y-6">
        <div className="grid gap-4 sm:grid-cols-3">
          <StatCard
            label="Total volunteer hours"
            value={`${Math.round((s.total_minutes / 60) * 10) / 10}h`}
            hint={`${s.total_minutes} minutes`}
            tone="violet"
          />
          <StatCard
            label="Sessions completed"
            value={s.completed_sessions}
            hint="teaching"
            tone="green"
          />
          <StatCard
            label="Students helped"
            value={s.students_helped}
            hint="unique students"
            tone="sky"
          />
        </div>

        <Card>
          <CardHeader title="Weekly goal" subtitle="Progress toward your weekly cap" />
          <CardBody>
            <div className="mb-2 flex justify-between text-sm">
              <span className="font-bold text-slate-800">
                {s.weekly_minutes} / {s.weekly_cap_minutes} minutes this week
              </span>
              <span className="text-slate-500">
                {Math.round((s.weekly_minutes / Math.max(s.weekly_cap_minutes, 1)) * 100)}%
              </span>
            </div>
            <Progress
              value={(s.weekly_minutes / Math.max(s.weekly_cap_minutes, 1)) * 100}
              barClassName="bg-indigo-500"
            />
          </CardBody>
        </Card>

        <Card>
          <CardHeader title="Recent sessions" subtitle="Your last teaching entries" />
          <CardBody>
            {s.recent_entries.length === 0 ? (
              <EmptyState
                icon={<Clock className="h-8 w-8" />}
                title="No completed sessions yet"
                description="Once you complete sessions, they count toward your volunteer record here."
              />
            ) : (
              <ul className="divide-y divide-slate-100">
                {s.recent_entries.map((e, i) => (
                  <li key={i} className="flex items-center justify-between py-3">
                    <div>
                      <p className="text-sm font-bold text-slate-900">{e.session_title}</p>
                      <p className="text-xs text-slate-500">{formatDate(e.date)}</p>
                    </div>
                    <Badge tone="indigo">
                      <Clock className="h-3 w-3" /> {e.minutes} min
                    </Badge>
                  </li>
                ))}
              </ul>
            )}
          </CardBody>
        </Card>

        <Card className="border-indigo-100 bg-indigo-50/40">
          <CardBody className="flex items-start gap-3">
            <Users className="mt-0.5 h-5 w-5 text-indigo-600" />
            <p className="text-sm leading-relaxed text-slate-600">
              This record is measured by Bridge EDU itself: attendance you record,
              hours from completed sessions, and delta growth from student
              diagnostics. It is honest data — it does not claim outside
              verification.
            </p>
          </CardBody>
        </Card>
      </div>
    </>
  );
}
