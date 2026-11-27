"use client";

import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ShieldAlert } from "lucide-react";
import { apiGet, apiPatch } from "@/lib/api-client";
import { useDirectory } from "@/lib/hooks/use-directory";
import { formatDateTime } from "@/lib/time";
import type { SafeguardingReport, ReportStatus } from "@/lib/types";
import {
  Alert,
  Badge,
  Button,
  Card,
  CardBody,
  CardHeader,
  EmptyState,
  PageHeader,
  Spinner,
} from "@/components/ui/core";
import { Select, Textarea, Label } from "@/components/ui/form";

const STATUS_OPTIONS: { value: ReportStatus; label: string }[] = [
  { value: "open", label: "Open" },
  { value: "under_review", label: "Under review" },
  { value: "action_taken", label: "Action taken" },
  { value: "escalated", label: "Escalated to safeguarding lead" },
  { value: "closed", label: "Closed" },
];

const CATEGORY_LABELS: Record<string, string> = {
  inappropriate_conduct: "Inappropriate conduct",
  safety_concern: "Safety concern",
  privacy_concern: "Privacy concern",
  technical_issue: "Technical issue",
  other: "Other",
};

const SEVERITY_TONES: Record<string, "amber" | "rose" | "neutral"> = {
  low: "neutral",
  medium: "amber",
  high: "rose",
  critical: "rose",
};

export default function AdminReportsPage() {
  const reports = useQuery({
    queryKey: ["reports"],
    queryFn: () => apiGet<{ reports: SafeguardingReport[] }>("/api/reports"),
  });
  const directory = useDirectory();
  if (reports.isLoading) return <Spinner className="mt-16" />;
  const list = reports.data?.reports ?? [];
  if (list.length === 0) {
    return (
      <>
        <PageHeader
          title="Safeguarding"
          subtitle="Reports from students, tutors and anonymous visitors. Every report is reviewed by a person."
        />
        <EmptyState
          icon={<ShieldAlert className="h-8 w-8" />}
          title="No reports — keep it that way"
          description="When a report arrives through a session, class or the public page, it appears here."
        />
      </>
    );
  }
  const sorted = [...list].sort((a, b) => {
    const order: ReportStatus[] = ["open", "under_review", "escalated", "action_taken", "closed"];
    return order.indexOf(a.status) - order.indexOf(b.status);
  });
  return (
    <>
      <PageHeader
        title="Safeguarding"
        subtitle="Reports from students, tutors and anonymous visitors. Every report is reviewed by a person."
      />
      <div className="space-y-4">
        {sorted.map((r) => (
          <ReportCard key={r.id} report={r} directory={directory} />
        ))}
      </div>
    </>
  );
}

function ReportCard({
  report,
  directory,
}: {
  report: SafeguardingReport;
  directory: ReturnType<typeof useDirectory>;
}) {
  const [status, setStatus] = useState<ReportStatus>(report.status);
  const [notes, setNotes] = useState(report.review_notes ?? "");
  const queryClient = useQueryClient();
  const mutation = useMutation({
    mutationFn: () =>
      apiPatch(`/api/reports/${report.id}`, { status, review_notes: notes }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["reports"] }),
  });

  return (
    <Card className={report.severity === "critical" ? "border-rose-300" : undefined}>
      <CardHeader
        title={
          <span className="flex items-center gap-2">
            {CATEGORY_LABELS[report.category] ?? report.category}
          </span>
        }
        subtitle={`Reported ${formatDateTime(report.created_at)} · ${
          report.anonymous
            ? "anonymous"
            : report.reporter_id
              ? (directory.nameFor(report.reporter_id) ?? "a user")
              : "unknown reporter"
        }`}
        action={
          <div className="flex gap-1.5">
            <Badge tone={SEVERITY_TONES[report.severity] ?? "amber"}>
              {report.severity}
            </Badge>
            <Badge tone={report.status === "open" ? "rose" : "neutral"}>
              {report.status.replace("_", " ")}
            </Badge>
          </div>
        }
      />
      <CardBody className="space-y-3">
        <p className="whitespace-pre-wrap rounded-xl bg-slate-50 p-4 text-sm leading-relaxed text-slate-700">
          {report.details}
        </p>
        {(report.session_id || report.class_id) && (
          <p className="text-xs text-slate-500">
            {report.session_id && `Session: ${report.session_id} `}
            {report.class_id && `· Class: ${directory.nameFor(report.class_id) ?? report.class_id}`}
          </p>
        )}
        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <Label>Decision</Label>
            <Select
              value={status}
              onChange={(e) => setStatus(e.target.value as ReportStatus)}
            >
              {STATUS_OPTIONS.map((s) => (
                <option key={s.value} value={s.value}>
                  {s.label}
                </option>
              ))}
            </Select>
          </div>
          <div>
            <Label>Review notes</Label>
            <Textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="What action was taken? Who was contacted?"
            />
          </div>
        </div>
        {mutation.isError && <Alert tone="danger">{(mutation.error as Error).message}</Alert>}
        <div className="flex justify-end">
          <Button size="sm" loading={mutation.isPending} onClick={() => mutation.mutate()}>
            Save review
          </Button>
        </div>
      </CardBody>
    </Card>
  );
}
