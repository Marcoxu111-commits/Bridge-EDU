"use client";

import { useQuery } from "@tanstack/react-query";
import { HeartHandshake } from "lucide-react";
import { apiGet } from "@/lib/api-client";
import { useDirectory } from "@/lib/hooks/use-directory";
import { formatDateTime } from "@/lib/time";
import type { FeedbackEntry } from "@/lib/types";
import {
  Badge,
  Card,
  CardBody,
  EmptyState,
  PageHeader,
  Spinner,
} from "@/components/ui/core";

export default function AdminFeedbackPage() {
  const feedback = useQuery({
    queryKey: ["feedback", "all"],
    queryFn: () => apiGet<{ entries: FeedbackEntry[] }>("/api/feedback"),
  });
  const directory = useDirectory();
  if (feedback.isLoading) return <Spinner className="mt-16" />;
  const list = feedback.data?.entries ?? [];
  if (list.length === 0) {
    return (
      <>
        <PageHeader title="Feedback" subtitle="What students and tutors are saying." />
        <EmptyState
          icon={<HeartHandshake className="h-8 w-8" />}
          title="No feedback yet"
          description="Feedback submitted by students and tutors appears here."
        />
      </>
    );
  }
  const avg = list.reduce((sum, f) => sum + f.rating, 0) / list.length;
  return (
    <>
      <PageHeader
        title="Feedback"
        subtitle={`Average rating: ${avg.toFixed(1)} / 5 across ${list.length} submissions.`}
      />
      <div className="space-y-3">
        {list.map((f) => (
          <Card key={f.id}>
            <CardBody>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="text-lg font-extrabold text-amber-500">
                    {"★".repeat(f.rating)}
                    <span className="text-slate-200">{"★".repeat(5 - f.rating)}</span>
                  </span>
                  <Badge tone={f.kind === "session" ? "sky" : "violet"}>
                    {f.kind === "session" ? "session feedback" : "platform feedback"}
                  </Badge>
                </div>
                <p className="text-xs text-slate-400">
                  {directory.nameFor(f.from_user_id) ?? "Anonymous"} ·{" "}
                  {formatDateTime(f.created_at)}
                </p>
              </div>
              {f.comment && (
                <p className="mt-2 text-sm leading-relaxed text-slate-700">{f.comment}</p>
              )}
              <div className="mt-2 flex flex-wrap gap-1.5">
                {f.tags.map((t) => (
                  <Badge key={t}>{t}</Badge>
                ))}
              </div>
            </CardBody>
          </Card>
        ))}
      </div>
    </>
  );
}
