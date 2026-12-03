"use client";

import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import {
  AlertTriangle,
  BookOpen,
  GraduationCap,
  HeartHandshake,
  ShieldAlert,
  UserCheck,
  Users,
} from "lucide-react";
import { apiGet } from "@/lib/api-client";
import {
  Badge,
  Card,
  CardBody,
  CardHeader,
  PageHeader,
  Spinner,
  StatCard,
} from "@/components/ui/core";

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
    open_feedback: number;
  };
}

export default function AdminOverviewPage() {
  const data = useQuery({
    queryKey: ["admin-stats"],
    queryFn: () => apiGet<StatsPayload>("/api/impact"),
  });
  if (data.isLoading) return <Spinner className="mt-16" />;
  const s = data.data?.stats;
  return (
    <>
      <PageHeader
        title="Administration"
        subtitle="Approvals, safeguarding, classes and feedback — everything a human needs to run the pilot responsibly."
      />
      <div className="space-y-6">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard label="Students" value={s?.students ?? 0} hint="registered" />
          <StatCard
            label="Active tutors"
            value={s?.tutors_active ?? 0}
            hint={`${s?.tutors_pending ?? 0} awaiting approval`}
            tone="amber"
          />
          <StatCard
            label="Open reports"
            value={s?.open_reports ?? 0}
            hint="safeguarding"
            tone="rose"
          />
          <StatCard
            label="Volunteer hours"
            value={`${s?.volunteer_hours ?? 0}h`}
            hint={`${s?.sessions_completed ?? 0} sessions done`}
            tone="violet"
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <QueueCard
            href="/admin/tutors"
            icon={<UserCheck className="h-5 w-5" />}
            title="Tutor approvals"
            count={s?.tutors_pending ?? 0}
            description="Review registrations, simulation scores and approve or suspend tutors."
            tone="amber"
          />
          <QueueCard
            href="/admin/reports"
            icon={<ShieldAlert className="h-5 w-5" />}
            title="Safeguarding"
            count={s?.open_reports ?? 0}
            description="Review reports from students, tutors and anonymous visitors."
            tone="rose"
          />
          <QueueCard
            href="/admin/classes"
            icon={<Users className="h-5 w-5" />}
            title="Classes"
            count={0}
            description="Create classes, assign tutors and supervisors, enroll students."
            tone="sky"
          />
          <QueueCard
            href="/admin/feedback"
            icon={<HeartHandshake className="h-5 w-5" />}
            title="Feedback"
            count={s?.open_feedback ?? 0}
            description="Read what students and tutors say about the platform."
            tone="violet"
          />
        </div>

        <Card>
          <CardHeader title="Impact at a glance" />
          <CardBody className="grid gap-4 sm:grid-cols-3">
            <div className="rounded-xl bg-slate-50 p-4">
              <p className="flex items-center gap-2 text-xs font-bold uppercase text-slate-500">
                <GraduationCap className="h-4 w-4" /> Avg delta growth
              </p>
              <p className="mt-2 text-2xl font-extrabold">
                {s?.avg_delta_growth != null
                  ? `${s.avg_delta_growth >= 0 ? "+" : ""}${s.avg_delta_growth}%`
                  : "—"}
              </p>
            </div>
            <div className="rounded-xl bg-slate-50 p-4">
              <p className="flex items-center gap-2 text-xs font-bold uppercase text-slate-500">
                <BookOpen className="h-4 w-4" /> Upcoming sessions
              </p>
              <p className="mt-2 text-2xl font-extrabold">{s?.sessions_upcoming ?? 0}</p>
            </div>
            <div className="rounded-xl bg-slate-50 p-4">
              <p className="flex items-center gap-2 text-xs font-bold uppercase text-slate-500">
                <AlertTriangle className="h-4 w-4" /> Reports (all time)
              </p>
              <p className="mt-2 text-2xl font-extrabold">{s?.open_reports ?? 0} open</p>
            </div>
          </CardBody>
        </Card>
      </div>
    </>
  );
}

function QueueCard({
  href,
  icon,
  title,
  count,
  description,
  tone,
}: {
  href: string;
  icon: React.ReactNode;
  title: string;
  count: number;
  description: string;
  tone: "amber" | "rose" | "sky" | "violet";
}) {
  const tones = {
    amber: "border-amber-200 bg-amber-50/40",
    rose: "border-rose-200 bg-rose-50/40",
    sky: "border-sky-200 bg-sky-50/40",
    violet: "border-violet-200 bg-violet-50/40",
  };
  return (
    <Link href={href}>
      <Card className={`${tones[tone]} h-full transition-colors hover:border-[#4169e1]`}>
        <CardBody>
          <div className="flex items-center justify-between">
            <span className="text-slate-600">{icon}</span>
            {count > 0 && <Badge tone={tone}>{count} to review</Badge>}
          </div>
          <h3 className="mt-3 font-bold text-slate-900">{title}</h3>
          <p className="mt-1 text-xs leading-relaxed text-slate-600">{description}</p>
          <p className="mt-2 text-xs font-bold text-indigo-600">Open →</p>
        </CardBody>
      </Card>
    </Link>
  );
}
