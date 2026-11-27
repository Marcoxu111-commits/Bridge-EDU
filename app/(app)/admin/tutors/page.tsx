"use client";

import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { CheckCircle2, PauseCircle } from "lucide-react";
import { apiGet, apiPatch } from "@/lib/api-client";
import type { Profile, RubricScores, TutorProfile } from "@/lib/types";
import {
  Alert,
  Avatar,
  Badge,
  Button,
  Card,
  CardBody,
  PageHeader,
  Spinner,
} from "@/components/ui/core";
import { Input } from "@/components/ui/form";
import { Tabs } from "@/components/ui/overlay";

type Person = Profile & { student?: unknown; tutor?: TutorProfile | null };
type SimMap = Record<string, RubricScores | null>;

export default function AdminTutorsPage() {
  const [tab, setTab] = useState("pending");
  const data = useQuery({
    queryKey: ["admin-people"],
    queryFn: () => apiGet<{ people: Person[] }>("/api/admin/people"),
  });
  const sims = useQuery({
    queryKey: ["simulations", "all"],
    queryFn: () =>
      apiGet<{ assessments: { tutor_id: string; scores: RubricScores | null }[] }>(
        "/api/simulation",
      ),
  });

  if (data.isLoading) return <Spinner className="mt-16" />;
  const tutors = (data.data?.people ?? []).filter((p) => p.role === "tutor");
  const simMap: SimMap = {};
  for (const a of sims.data?.assessments ?? []) {
    if (!simMap[a.tutor_id] || a.scores) simMap[a.tutor_id] = a.scores;
  }

  const pending = tutors.filter((t) => t.tutor?.status === "pending_review");
  const active = tutors.filter((t) => t.tutor?.status === "active");
  const suspended = tutors.filter((t) => t.tutor?.status === "suspended");

  return (
    <>
      <PageHeader
        title="Tutor approvals"
        subtitle="Every tutor is approved by a human before teaching. The AI simulation score is advisory — you decide."
      />
      <Tabs
        tabs={[
          { key: "pending", label: "Pending", badge: pending.length },
          { key: "active", label: "Active", badge: active.length },
          { key: "suspended", label: "Suspended", badge: suspended.length },
        ]}
        active={tab}
        onChange={setTab}
      />
      <div className="space-y-3">
        {tab === "pending" &&
          (pending.length === 0 ? (
            <Alert tone="success" title="All caught up">
              No tutor applications waiting for review.
            </Alert>
          ) : (
            pending.map((t) => (
              <TutorReviewCard key={t.id} person={t} simScore={simMap[t.id] ?? null} />
            ))
          ))}
        {tab === "active" &&
          active.map((t) => (
            <TutorReviewCard
              key={t.id}
              person={t}
              simScore={simMap[t.id] ?? null}
            />
          ))}
        {tab === "suspended" &&
          suspended.map((t) => (
            <TutorReviewCard
              key={t.id}
              person={t}
              simScore={simMap[t.id] ?? null}
            />
          ))}
      </div>
    </>
  );
}

function TutorReviewCard({
  person,
  simScore,
}: {
  person: Person;
  simScore: RubricScores | null;
}) {
  const [notes, setNotes] = useState(person.tutor?.review_notes ?? "");
  const tutor = person.tutor;
  const queryClient = useQueryClient();
  const mutation = useMutation({
    mutationFn: (status: "active" | "suspended" | "pending_review") =>
      apiPatch("/api/admin/people", {
        tutor_id: person.id,
        status,
        review_notes: notes || null,
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-people"] });
    },
  });

  const status = tutor?.status ?? "pending_review";
  return (
    <Card>
      <CardBody className="space-y-3">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <Avatar name={person.full_name} seed={person.avatar_seed} className="h-11 w-11" />
            <div>
              <p className="font-bold text-slate-900">{person.full_name}</p>
              <p className="text-xs text-slate-500">{person.email}</p>
            </div>
          </div>
          <Badge
            tone={
              status === "active" ? "green" : status === "suspended" ? "rose" : "amber"
            }
          >
            {status.replace("_", " ")}
          </Badge>
        </div>

        {tutor && (
          <div className="grid gap-3 rounded-xl bg-slate-50 p-4 text-sm sm:grid-cols-2">
            <p>
              <span className="font-semibold text-slate-500">School:</span>{" "}
              {tutor.school ?? "—"} (grade {tutor.grade_level ?? "—"})
            </p>
            <p>
              <span className="font-semibold text-slate-500">Subjects:</span>{" "}
              {tutor.subjects.join(", ")}
            </p>
            <p>
              <span className="font-semibold text-slate-500">Grades taught:</span>{" "}
              {tutor.teach_grade_levels.join(", ")}
            </p>
            <p>
              <span className="font-semibold text-slate-500">Languages:</span>{" "}
              {tutor.languages.join(", ")}
            </p>
            <p>
              <span className="font-semibold text-slate-500">Caps:</span>{" "}
              {tutor.daily_cap_minutes} min/day · {tutor.weekly_cap_minutes} min/week
            </p>
            <p>
              <span className="font-semibold text-slate-500">Teaching simulation:</span>{" "}
              {simScore ? (
                <Badge tone={simScore.total >= 70 ? "green" : "rose"}>
                  {simScore.total}/100
                </Badge>
              ) : (
                <Badge tone="amber">not completed</Badge>
              )}
            </p>
            {tutor.bio && (
              <p className="sm:col-span-2">
                <span className="font-semibold text-slate-500">Bio:</span> {tutor.bio}
              </p>
            )}
          </div>
        )}

        <Input
          placeholder="Review note (visible to admins only)…"
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
        />
        <div className="flex flex-wrap gap-2">
          {status !== "active" && (
            <Button
              size="sm"
              onClick={() => mutation.mutate("active")}
              loading={mutation.isPending}
            >
              <CheckCircle2 className="h-4 w-4" /> Approve
            </Button>
          )}
          {status === "active" && (
            <Button
              size="sm"
              variant="danger"
              onClick={() => mutation.mutate("suspended")}
              loading={mutation.isPending}
            >
              <PauseCircle className="h-4 w-4" /> Suspend
            </Button>
          )}
          {status === "suspended" && (
            <Button size="sm" variant="outline" onClick={() => mutation.mutate("pending_review")}>
              Back to review
            </Button>
          )}
        </div>
        {mutation.isError && (
          <Alert tone="danger">{(mutation.error as Error).message}</Alert>
        )}
      </CardBody>
    </Card>
  );
}
