"use client";

import { useMemo, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  ChevronRight,
  CircleHelp,
  Sigma,
  Sparkles,
  Trophy,
  XCircle,
} from "lucide-react";
import { apiGet, apiPost } from "@/lib/api-client";
import { useSession } from "@/lib/hooks/use-session";
import { SUBJECT_LABELS, getDiagnosticItems } from "@/lib/diagnostics/banks";
import { formatDate } from "@/lib/time";
import type {
  AssessmentAttempt,
  DiagnosticItem,
  DiagnosticSubject,
} from "@/lib/types";
import {
  Alert,
  Badge,
  Button,
  Card,
  CardBody,
  CardHeader,
  EmptyState,
  PageHeader,
  Progress,
  Spinner,
} from "@/components/ui/core";
import { Modal, Tabs } from "@/components/ui/overlay";
import { cn } from "@/lib/utils";

interface SubmitResponse {
  attempt: AssessmentAttempt;
  summary: { strengths: string[]; focus_areas: string[]; next_steps: string[] };
}

export default function AssessmentPage() {
  const [tab, setTab] = useState("take");
  const { me } = useSession();
  if (!me || me.profile.role !== "student") {
    return (
      <EmptyState
        icon={<Sigma className="h-8 w-8" />}
        title="Diagnostics are for students"
        description="Tutors and admins can see student results on the progress pages."
      />
    );
  }
  return (
    <>
      <PageHeader
        title="Diagnostics"
        subtitle="Short math and English checks that show exactly where you stand — and how far you have come."
      />
      <Tabs
        tabs={[
          { key: "take", label: "Take a diagnostic" },
          { key: "results", label: "My results" },
        ]}
        active={tab}
        onChange={setTab}
      />
      {tab === "take" ? <TakePanel /> : <ResultsPanel />}
    </>
  );
}

function TakePanel() {
  const queryClient = useQueryClient();
  const [subject, setSubject] = useState<DiagnosticSubject | null>(null);
  const [attempt, setAttempt] = useState<AssessmentAttempt | null>(null);
  const [result, setResult] = useState<SubmitResponse | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const attempts = useQuery({
    queryKey: ["assessments", "mine"],
    queryFn: () => apiGet<{ attempts: AssessmentAttempt[] }>("/api/assessments"),
  });

  async function start(subj: DiagnosticSubject) {
    setBusy(true);
    setError(null);
    try {
      const res = await apiPost<{ attempt: AssessmentAttempt }>(
        "/api/assessments",
        { action: "start", subject: subj },
      );
      setSubject(subj);
      setAttempt(res.attempt);
      setResult(null);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not start");
    } finally {
      setBusy(false);
    }
  }

  async function submit(answers: number[]) {
    if (!attempt) return;
    setBusy(true);
    try {
      const res = await apiPost<SubmitResponse>("/api/assessments", {
        action: "submit",
        attemptId: attempt.id,
        answers,
      });
      setResult(res);
      setAttempt(null);
      queryClient.invalidateQueries({ queryKey: ["assessments", "mine"] });
      queryClient.invalidateQueries({ queryKey: ["progress"] });
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not submit");
    } finally {
      setBusy(false);
    }
  }

  if (attempt && subject) {
    return (
      <DiagnosticRunner
        attempt={attempt}
        subject={subject}
        busy={busy}
        onSubmit={submit}
      />
    );
  }

  if (result) {
    return <ResultSummary result={result} onDone={() => setResult(null)} />;
  }

  return (
    <div className="space-y-4">
      {error && <Alert tone="danger">{error}</Alert>}
      <div className="grid gap-4 sm:grid-cols-2">
        <SubjectCard
          title="Math diagnostic"
          description="Number sense, fractions, algebra, geometry and word problems — matched to your grade."
          icon={<Sigma className="h-6 w-6" />}
          tone="sky"
          onPick={() => start("math")}
          attempts={attempts.data?.attempts.filter((a) => a.subject === "math").length ?? 0}
        />
        <SubjectCard
          title="English diagnostic"
          description="Reading, vocabulary, grammar, punctuation and writing structure — matched to your grade."
          icon={<CircleHelp className="h-6 w-6" />}
          tone="violet"
          onPick={() => start("english")}
          attempts={attempts.data?.attempts.filter((a) => a.subject === "english").length ?? 0}
        />
      </div>
      <Alert tone="info" title="How it works">
        8 multiple-choice questions picked for your grade level. Wrong answers
        are completely fine — they are what tell your tutor what to focus on.
        You can retake it later to measure your growth.
      </Alert>
    </div>
  );
}

function SubjectCard({
  title,
  description,
  icon,
  tone,
  onPick,
  attempts,
}: {
  title: string;
  description: string;
  icon: React.ReactNode;
  tone: "sky" | "violet";
  onPick: () => void;
  attempts: number;
}) {
  return (
    <Card className="flex flex-col">
      <CardBody className="flex flex-1 flex-col">
        <span
          className={cn(
            "inline-flex h-12 w-12 items-center justify-center rounded-xl",
            tone === "sky" ? "bg-sky-50 text-sky-600" : "bg-violet-50 text-violet-600",
          )}
        >
          {icon}
        </span>
        <h3 className="mt-3 font-bold text-slate-900">{title}</h3>
        <p className="mt-1 flex-1 text-sm leading-relaxed text-slate-600">
          {description}
        </p>
        <p className="mt-2 text-xs text-slate-400">
          {attempts === 0 ? "First time — this is your baseline" : `${attempts} taken so far`}
        </p>
        <Button onClick={onPick} className="mt-4 w-full" loading={false}>
          Start diagnostic
        </Button>
      </CardBody>
    </Card>
  );
}

function DiagnosticRunner({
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
    () => getDiagnosticItems(attempt.subject, attempt.grade_band),
    [attempt],
  );
  const [answers, setAnswers] = useState<number[]>(() =>
    items.map(() => -1),
  );
  const [idx, setIdx] = useState(0);
  const item = items[idx];
  const answered = answers.filter((a) => a >= 0).length;

  if (!item) {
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
    <Card className="mx-auto max-w-2xl">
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
        <div className="mt-5 space-y-2.5">
          {item.choices.map((choice, i) => (
            <button
              key={i}
              onClick={() => pick(i)}
              className={cn(
                "flex w-full items-center gap-3 rounded-xl border-2 px-4 py-3.5 text-left text-sm font-semibold transition-colors",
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

function ResultSummary({
  result,
  onDone,
}: {
  result: SubmitResponse;
  onDone: () => void;
}) {
  const items = result.attempt;
  const correctCount = items.correct.filter(Boolean).length;
  const total = items.correct.length;
  return (
    <div className="mx-auto max-w-2xl space-y-5">
      <Card className="text-center">
        <CardBody>
          <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
            <Trophy className="h-8 w-8" />
          </span>
          <p className="mt-3 text-4xl font-extrabold text-slate-900">
            {items.score_pct}%
          </p>
          <p className="text-sm text-slate-500">
            {correctCount} of {total} correct ·{" "}
            {items.kind === "initial" ? "your baseline" : "follow-up check"}
          </p>
          <div className="mt-5 space-y-3 rounded-xl bg-slate-50 p-4 text-left">
            <p className="flex items-start gap-2 text-sm text-slate-700">
              <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-indigo-500" />
              <span>
                <strong>Strengths:</strong>{" "}
                {result.summary.strengths.join(" ")}
              </span>
            </p>
            <p className="flex items-start gap-2 text-sm text-slate-700">
              <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-500" />
              <span>
                <strong>Focus on:</strong>{" "}
                {result.summary.focus_areas.join(" ")}
              </span>
            </p>
            <ul className="space-y-1 text-sm text-slate-600">
              {result.summary.next_steps.map((s, i) => (
                <li key={i} className="flex gap-2">
                  <ChevronRight className="mt-0.5 h-4 w-4 shrink-0 text-indigo-500" />
                  {s}
                </li>
              ))}
            </ul>
          </div>
          <Button className="mt-5" onClick={onDone}>
            Done
          </Button>
        </CardBody>
      </Card>
    </div>
  );
}

function ResultsPanel() {
  const { me } = useSession();
  const [openId, setOpenId] = useState<string | null>(null);
  const attempts = useQuery({
    queryKey: ["assessments", "mine"],
    queryFn: () =>
      apiGet<{ attempts: (AssessmentAttempt & { items: DiagnosticItem[] })[] }>(
        "/api/assessments",
      ),
  });

  if (!me) return null;
  if (attempts.isLoading) return <Spinner className="mt-16" />;
  const list = (attempts.data?.attempts ?? []).filter(
    (a) => a.submitted_at && a.score_pct !== null,
  );
  if (list.length === 0) {
    return (
      <EmptyState
        icon={<Sigma className="h-8 w-8" />}
        title="No results yet"
        description="Take your first diagnostic to see your baseline scores here."
      />
    );
  }
  return (
    <>
      <ul className="space-y-2.5">
        {list
          .slice()
          .reverse()
          .map((a) => (
            <li key={a.id}>
              <button
                onClick={() => setOpenId(a.id)}
                className="flex w-full items-center justify-between rounded-xl border border-slate-200 bg-white px-4 py-3.5 text-left hover:border-indigo-300"
              >
                <div>
                  <p className="text-sm font-bold text-slate-900">
                    {SUBJECT_LABELS[a.subject]} · {a.score_pct}%
                  </p>
                  <p className="mt-0.5 text-xs text-slate-500">
                    {a.submitted_at ? formatDate(a.submitted_at) : "In progress"} ·{" "}
                    {a.kind === "initial" ? "baseline" : "follow-up"}
                  </p>
                </div>
                <Badge
                  tone={
                    (a.score_pct ?? 0) >= 70
                      ? "green"
                      : (a.score_pct ?? 0) >= 50
                        ? "amber"
                        : "rose"
                  }
                >
                  {a.score_pct ?? 0}% correct
                </Badge>
              </button>
            </li>
          ))}
      </ul>
      {openId && (
        <ResultDetail
          attempt={list.find((a) => a.id === openId)!}
          onClose={() => setOpenId(null)}
        />
      )}
    </>
  );
}

function ResultDetail({
  attempt,
  onClose,
}: {
  attempt: AssessmentAttempt & { items: DiagnosticItem[] };
  onClose: () => void;
}) {
  const skillRows = Object.entries(attempt.skill_scores ?? {});
  return (
    <Modal open onClose={onClose} title={`${SUBJECT_LABELS[attempt.subject]} diagnostic review`} wide>
      <div className="mb-4 grid grid-cols-3 gap-2 text-center">
        <div className="rounded-xl bg-slate-50 p-3">
          <p className="text-2xl font-extrabold text-slate-900">{attempt.score_pct}%</p>
          <p className="text-xs text-slate-500">score</p>
        </div>
        <div className="rounded-xl bg-slate-50 p-3">
          <p className="text-2xl font-extrabold text-slate-900">
            {attempt.correct.filter(Boolean).length}/{attempt.correct.length}
          </p>
          <p className="text-xs text-slate-500">correct</p>
        </div>
        <div className="rounded-xl bg-slate-50 p-3">
          <p className="text-2xl font-extrabold text-slate-900">
            {attempt.kind === "initial" ? "base" : "follow"}
          </p>
          <p className="text-xs text-slate-500">type</p>
        </div>
      </div>

      <h4 className="mb-2 text-sm font-bold text-slate-900">Skills</h4>
      <div className="mb-6 space-y-2">
        {skillRows.map(([skill, v]) => {
          const pct = Math.round((v.correct / v.total) * 100);
          return (
            <div key={skill}>
              <div className="mb-1 flex justify-between text-xs">
                <span className="font-semibold text-slate-700">{skill}</span>
                <span className={pct === 100 ? "text-emerald-600" : "text-amber-600"}>
                  {pct}%
                </span>
              </div>
              <Progress
                value={pct}
                barClassName={pct === 100 ? "bg-emerald-500" : "bg-amber-500"}
              />
            </div>
          );
        })}
      </div>

      <h4 className="mb-2 text-sm font-bold text-slate-900">Question by question</h4>
      <ul className="space-y-3">
        {attempt.items.map((item, i) => {
          const picked = attempt.answers[i];
          const ok = attempt.correct[i];
          return (
            <li key={item.id} className="rounded-xl border border-slate-200 p-3.5">
              <p className="flex items-start gap-2 text-sm font-semibold text-slate-900">
                {ok ? (
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" />
                ) : (
                  <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-500" />
                )}
                {item.question}
              </p>
              <p className="mt-1.5 text-xs text-slate-500">
                Your answer:{" "}
                <span className={ok ? "font-bold text-emerald-600" : "font-bold text-rose-600"}>
                  {picked >= 0 ? item.choices[picked] : "—"}
                </span>
                {!ok && (
                  <>
                    {" "}· Correct:{" "}
                    <span className="font-bold text-emerald-600">
                      {item.choices[item.answer]}
                    </span>
                  </>
                )}
              </p>
              <p className="mt-1 text-xs text-slate-500">{item.explanation}</p>
            </li>
          );
        })}
      </ul>
    </Modal>
  );
}


