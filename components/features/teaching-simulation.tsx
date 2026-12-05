"use client";

import { useEffect, useRef, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Loader2, Send, Sparkles } from "lucide-react";
import { apiGet, apiPost } from "@/lib/api-client";
import type { RubricScores, TutorAssessment } from "@/lib/types";
import {
  Alert,
  Badge,
  Button,
  Card,
  CardBody,
  CardHeader,
  Progress,
} from "@/components/ui/core";
import { Input } from "@/components/ui/form";
import { cn } from "@/lib/utils";

const MAX_TURNS = 8;

export function TeachingSimulation({
  onPassed,
  compact = false,
}: {
  onPassed?: (scores: RubricScores) => void;
  compact?: boolean;
}) {
  const [assessment, setAssessment] = useState<TutorAssessment | null>(null);
  const [draft, setDraft] = useState("");
  const [busy, setBusy] = useState(false);
  const [finishing, setFinishing] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  const history = useQuery({
    queryKey: ["simulations", "mine"],
    queryFn: () =>
      apiGet<{ assessments: TutorAssessment[] }>("/api/simulation"),
  });

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [assessment?.messages.length]);

  async function start() {
    setBusy(true);
    try {
      const res = await apiPost<{ assessment: TutorAssessment }>("/api/simulation", {
        subject: "English",
        topic: null,
      });
      setAssessment(res.assessment);
    } finally {
      setBusy(false);
    }
  }

  async function send() {
    if (!current || !draft.trim()) return;
    const content = draft.trim();
    setDraft("");
    setBusy(true);
    try {
      const res = await apiPost<{ assessment: TutorAssessment }>(
        `/api/simulation/${current.id}`,
        { action: "respond", content },
      );
      setAssessment(res.assessment);
    } finally {
      setBusy(false);
    }
  }

  async function finish() {
    if (!current) return;
    setFinishing(true);
    try {
      const res = await apiPost<{ assessment: TutorAssessment }>(
        `/api/simulation/${current.id}`,
        { action: "finish" },
      );
      setAssessment(res.assessment);
      if (res.assessment.passed && onPassed && res.assessment.scores) {
        onPassed(res.assessment.scores);
      }
    } finally {
      setFinishing(false);
    }
  }

  const inProgress = history.data?.assessments
    ?.filter((a) => !a.completed_at)
    .slice(-1)[0] ?? null;
  const current = assessment ?? inProgress;
  const tutorTurns =
    current?.messages.filter((m) => m.role === "tutor").length ?? 0;

  if (!current) {
    return (
      <Card>
        <CardHeader
          title="AI teaching simulation"
          subtitle="Our AI plays a struggling student. You teach — it scores how clearly you explain, check understanding, and structure the lesson."
          action={
            <Badge tone="violet">
              <Sparkles className="h-3 w-3" /> Required
            </Badge>
          }
        />
        <CardBody>
          <ul className="mb-4 space-y-1.5 text-sm text-slate-600">
            <li>• Explain like you would to a real student: simple words, examples, patience.</li>
            <li>• Ask questions to check they understand — this matters a lot in the score.</li>
            <li>• {MAX_TURNS - 1} messages minimum, then get your rubric score out of 100.</li>
            <li>• 70/100 passes. You can retake it as many times as you like.</li>
          </ul>
          <Button onClick={start} loading={busy} className="w-full">
            Start the simulation
          </Button>
        </CardBody>
      </Card>
    );
  }

  if (current.completed_at && current.scores) {
    const s = current.scores;
    return (
      <Card>
        <CardHeader
          title="Your simulation result"
          subtitle={current.scenario}
          action={
            <Badge tone={current.passed ? "green" : "rose"}>
              {s.total}/100 {current.passed ? "· passed" : "· not passed"}
            </Badge>
          }
        />
        <CardBody className="space-y-4">
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            <ScoreCell label="Knowledge" value={s.knowledge} max={20} />
            <ScoreCell label="Quality" value={s.quality} max={40} />
            <ScoreCell label="Teaching" value={s.teaching} max={20} />
            <ScoreCell label="Organization" value={s.organization} max={20} />
          </div>
          <div>
            <p className="mb-1 text-sm font-bold text-emerald-700">Strengths</p>
            <ul className="space-y-1 text-sm text-slate-700">
              {current.feedback?.strengths.map((x, i) => (
                <li key={i}>• {x}</li>
              ))}
            </ul>
          </div>
          <div>
            <p className="mb-1 text-sm font-bold text-amber-700">To improve</p>
            <ul className="space-y-1 text-sm text-slate-700">
              {current.feedback?.improvements.map((x, i) => (
                <li key={i}>• {x}</li>
              ))}
            </ul>
          </div>
          {!current.passed && (
            <Alert tone="warning">
              Not quite there yet — that is completely normal. Read the
              improvements, then try a fresh scenario.
            </Alert>
          )}
          <div className="flex gap-2">
            <Button
              variant="secondary"
              onClick={() => {
                setAssessment(null);
                start();
              }}
              loading={busy}
            >
              Try a new scenario
            </Button>
            {onPassed && current.passed && (
              <Button onClick={() => onPassed(s)}>Continue registration</Button>
            )}
          </div>
        </CardBody>
      </Card>
    );
  }

  return (
    <Card className={cn(compact ? "h-[480px]" : "h-[560px]", "flex flex-col")}>
      <CardHeader
        title="Teaching simulation — live"
        subtitle={`Scenario: ${current.scenario}`}
        action={
          <Badge tone="indigo">
            Turn {tutorTurns}/{MAX_TURNS}
          </Badge>
        }
      />
      <div className="flex-1 space-y-2.5 overflow-y-auto px-4 py-3">
        {current.messages.map((m, i) => (
          <div
            key={i}
            className={cn("flex", m.role === "tutor" ? "justify-end" : "justify-start")}
          >
            <div
              className={cn(
                "max-w-[85%] rounded-2xl px-3.5 py-2.5 text-sm",
                m.role === "tutor"
                  ? "bg-indigo-600 text-white"
                  : "bg-slate-100 text-slate-800",
              )}
            >
              {m.role === "ai_student" && (
                <p className="mb-0.5 text-[10px] font-bold text-slate-500">
                  AI student
                </p>
              )}
              <p className="whitespace-pre-wrap leading-relaxed">{m.content}</p>
            </div>
          </div>
        ))}
        {busy && (
          <div className="flex justify-start">
            <span className="rounded-2xl bg-slate-100 px-3.5 py-2.5 text-slate-400">
              <Loader2 className="h-4 w-4 animate-spin" />
            </span>
          </div>
        )}
        <div ref={bottomRef} />
      </div>
      <div className="border-t border-slate-100 p-3">
        <div className="flex items-center gap-2">
          <Input
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && !e.shiftKey && send()}
            placeholder="Explain the concept to your student…"
            disabled={busy || tutorTurns >= MAX_TURNS}
          />
          <Button onClick={send} disabled={busy || tutorTurns >= MAX_TURNS} aria-label="Send">
            <Send className="h-4 w-4" />
          </Button>
        </div>
        <div className="mt-2 flex items-center justify-between">
          <Progress
            value={(tutorTurns / MAX_TURNS) * 100}
            className="mr-3 w-32"
          />
          <Button size="sm" variant="outline" onClick={finish} loading={finishing}>
            Finish & get my score
          </Button>
        </div>
      </div>
    </Card>
  );
}

function ScoreCell({ label, value, max }: { label: string; value: number; max: number }) {
  return (
    <div className="rounded-xl bg-slate-50 p-3 text-center">
      <p className="text-lg font-extrabold text-slate-900">
        {value}
        <span className="text-xs font-semibold text-slate-400">/{max}</span>
      </p>
      <p className="text-[10px] font-bold uppercase tracking-wide text-slate-500">
        {label}
      </p>
    </div>
  );
}
