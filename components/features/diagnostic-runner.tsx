"use client";

import { useMemo, useState } from "react";
import { ArrowLeft, ArrowRight, CheckCircle2 } from "lucide-react";
import { Alert, Button, Card, CardBody, CardHeader, Progress } from "@/components/ui/core";
import { SUBJECT_LABELS, getDiagnosticItems } from "@/lib/diagnostics/banks";
import type { AssessmentAttempt, DiagnosticSubject } from "@/lib/types";
import { cn } from "@/lib/utils";

export function DiagnosticRunner({
  attempt,
  subject,
  busy,
  onSubmit,
}: {
  attempt: AssessmentAttempt;
  subject: DiagnosticSubject;
  busy: boolean;
  onSubmit: (answers: number[]) => void;
}) {
  const items = useMemo(
    () => {
      const byId = new Map(getDiagnosticItems(attempt.subject, attempt.grade_band)
        .map((item) => [item.id, item]));
      return attempt.item_ids.flatMap((id) => {
        const item = byId.get(id);
        return item ? [item] : [];
      });
    },
    [attempt],
  );
  const [answers, setAnswers] = useState<number[]>(() =>
    items.map(() => -1),
  );
  const [idx, setIdx] = useState(0);
  const item = items[idx];
  const answered = answers.filter((a) => a >= 0).length;

  if (!item || items.length !== attempt.item_ids.length) {
    return <Alert tone="danger">Could not load the questions. Try again.</Alert>;
  }

  function pick(choice: number) {
    setAnswers((prev) => {
      const next = [...prev];
      next[idx] = choice;
      return next;
    });
  }

  return (
    <Card className="max-w-4xl">
      <CardHeader
        title={`${SUBJECT_LABELS[subject]} diagnostic`}
        subtitle={`Question ${idx + 1} of ${items.length}`}
      />
      <CardBody>
        <Progress
          value={((idx + (answers[idx] >= 0 ? 1 : 0)) / items.length) * 100}
          className="mb-5"
        />
        <p className="text-lg font-bold leading-relaxed text-slate-900">
          {item.question}
        </p>
        <div className="mt-5 grid gap-3 sm:grid-cols-2">
          {item.choices.map((choice, i) => (
            <button
              key={i}
              type="button"
              aria-pressed={answers[idx] === i}
              onClick={() => pick(i)}
              className={cn(
                "flex w-full items-center gap-3 rounded-sm border px-4 py-3.5 text-left text-sm font-semibold transition-colors",
                answers[idx] === i
                  ? "border-indigo-500 bg-indigo-50 text-indigo-800"
                  : "border-slate-200 bg-white text-slate-700 hover:border-indigo-300",
              )}
            >
              <span
                className={cn(
                  "flex h-7 w-7 shrink-0 items-center justify-center rounded-full border text-xs font-extrabold",
                  answers[idx] === i
                    ? "border-indigo-500 bg-indigo-500 text-white"
                    : "border-slate-300 text-slate-500",
                )}
              >
                {String.fromCharCode(65 + i)}
              </span>
              {choice}
            </button>
          ))}
        </div>
        <div className="mt-6 flex items-center justify-between">
          <Button
            variant="ghost"
            onClick={() => setIdx((i) => Math.max(0, i - 1))}
            disabled={idx === 0}
          >
            <ArrowLeft className="h-4 w-4" /> Back
          </Button>
          <span className="text-xs font-semibold text-slate-400">
            {answered}/{items.length} answered
          </span>
          {idx < items.length - 1 ? (
            <Button onClick={() => setIdx((i) => Math.min(items.length - 1, i + 1))}>
              Next <ArrowRight className="h-4 w-4" />
            </Button>
          ) : (
            <Button
              loading={busy}
              disabled={answered < items.length}
              onClick={() => onSubmit(answers)}
            >
              Submit <CheckCircle2 className="h-4 w-4" />
            </Button>
          )}
        </div>
        {answered < items.length && idx === items.length - 1 && (
          <p className="mt-2 text-center text-xs text-slate-400">
            Answer every question to submit.
          </p>
        )}
      </CardBody>
    </Card>
  );
}
