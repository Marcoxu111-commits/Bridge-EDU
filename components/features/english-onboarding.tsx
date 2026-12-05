"use client";

import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiPost } from "@/lib/api-client";
import { ENGLISH_REQUIRED_MESSAGE } from "@/lib/diagnostics/english-requirement";
import type { AssessmentAttempt } from "@/lib/types";
import { Alert, Button, Card, CardBody } from "@/components/ui/core";
import { Modal } from "@/components/ui/overlay";
import { DiagnosticRunner } from "./diagnostic-runner";

export function EnglishOnboarding({
  unfinishedAttempt,
  studentId,
  showOnFirstVisit,
}: {
  unfinishedAttempt?: AssessmentAttempt;
  studentId: string;
  showOnFirstVisit: boolean;
}) {
  const queryClient = useQueryClient();
  const deferredKey = `bridge-english-deferred:${studentId}`;
  const [open, setOpen] = useState(
    () => showOnFirstVisit && typeof window !== "undefined" && !window.sessionStorage.getItem(deferredKey),
  );

  function defer() {
    window.sessionStorage.setItem(deferredKey, "true");
    setOpen(false);
  }
  const [attempt, setAttempt] = useState<AssessmentAttempt>();

  const start = useMutation({
    mutationFn: () => apiPost<{ attempt: AssessmentAttempt }>("/api/assessments", {
      action: "start",
      subject: "english",
    }),
    onSuccess: (result) => setAttempt(result.attempt),
  });
  const submit = useMutation({
    mutationFn: ({ attemptId, answers }: { attemptId: string; answers: number[] }) =>
      apiPost<{ attempt: AssessmentAttempt }>("/api/assessments", {
        action: "submit",
        attemptId,
        answers,
      }),
    onSuccess: ({ attempt: saved }) => {
      setOpen(false);
      queryClient.setQueryData<{ attempts: AssessmentAttempt[] }>(
        ["assessments", "mine"],
        (previous) => ({
          attempts: [...(previous?.attempts ?? []).filter((entry) => entry.id !== saved.id), saved],
        }),
      );
      void queryClient.invalidateQueries({ queryKey: ["assessments", "mine"] });
      void queryClient.invalidateQueries({ queryKey: ["progress"] });
    },
  });

  function begin() {
    if (attempt || start.isPending) return;
    if (unfinishedAttempt) setAttempt(unfinishedAttempt);
    else start.mutate();
  }

  const error = start.error ?? submit.error;

  return (
    <>
      <Card>
        <CardBody className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-xl font-semibold text-slate-900">English diagnostic</h2>
            <p className="mt-1 text-sm text-slate-600">{ENGLISH_REQUIRED_MESSAGE}</p>
          </div>
          <Button onClick={() => {
            setOpen(true);
            begin();
          }}>
            {attempt || unfinishedAttempt ? "Resume English diagnostic" : "Start English diagnostic"}
          </Button>
        </CardBody>
      </Card>
      <Modal open={open} onClose={defer} title="Your first English diagnostic" wide>
        <div className="space-y-4">
          {error && <Alert tone="danger">{error.message}</Alert>}
          {attempt ? (
            <DiagnosticRunner
              attempt={attempt}
              subject="english"
              busy={submit.isPending}
              onSubmit={(answers) => submit.mutate({ attemptId: attempt.id, answers })}
            />
          ) : (
            <>
              <p className="leading-relaxed">
                Try a short English quiz for your grade level. Your answers help
                your tutor see what to practice with you.
              </p>
              <div className="flex flex-wrap gap-3">
                <Button loading={start.isPending} onClick={begin}>
                  Start English diagnostic
                </Button>
                <Button variant="ghost" onClick={defer}>Later</Button>
              </div>
            </>
          )}
        </div>
      </Modal>
    </>
  );
}
