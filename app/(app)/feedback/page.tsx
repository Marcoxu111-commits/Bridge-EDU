"use client";

import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Heart, Star } from "lucide-react";
import { apiGet, apiPost } from "@/lib/api-client";
import { useSession } from "@/lib/hooks/use-session";
import { useDirectory } from "@/lib/hooks/use-directory";
import { formatDateTime } from "@/lib/time";
import type { FeedbackEntry, Session } from "@/lib/types";
import {
  Alert,
  Button,
  Card,
  CardBody,
  PageHeader,
  Spinner,
} from "@/components/ui/core";
import { Textarea } from "@/components/ui/form";
import { Tabs } from "@/components/ui/overlay";
import { cn } from "@/lib/utils";

const PLATFORM_TAGS = [
  "easy to use",
  "clear registration",
  "helpful diagnostics",
  "good scheduling",
  "video quality",
  "resources useful",
  "felt safe",
  "needs improvement",
];
const SESSION_TAGS = [
  "patient",
  "clear explanations",
  "encouraging",
  "well prepared",
  "good pace",
  "asked good questions",
];

export default function FeedbackPage() {
  const [tab, setTab] = useState("platform");
  return (
    <>
      <PageHeader
        title="Feedback"
        subtitle="Tell us what works and what doesn't — every piece of feedback is read by a person, and it shapes the pilot."
      />
      <Tabs
        tabs={[
          { key: "platform", label: "Rate the platform" },
          { key: "session", label: "Rate a session" },
        ]}
        active={tab}
        onChange={setTab}
      />
      {tab === "platform" ? <PlatformForm /> : <SessionForm />}
    </>
  );
}

function Stars({
  value,
  onChange,
}: {
  value: number;
  onChange: (v: number) => void;
}) {
  return (
    <div className="flex gap-1">
      {[1, 2, 3, 4, 5].map((v) => (
        <button key={v} type="button" onClick={() => onChange(v)}>
          <Star
            className={cn(
              "h-7 w-7 transition-colors",
              v <= value ? "fill-amber-400 text-amber-400" : "text-slate-300",
            )}
          />
        </button>
      ))}
    </div>
  );
}

function TagPicker({
  tags,
  selected,
  onToggle,
}: {
  tags: string[];
  selected: string[];
  onToggle: (tag: string) => void;
}) {
  return (
    <div className="flex flex-wrap gap-1.5">
      {tags.map((t) => (
        <button
          key={t}
          type="button"
          onClick={() => onToggle(t)}
          className={cn(
            "rounded-full border px-3 py-1 text-xs font-semibold transition-colors",
            selected.includes(t)
              ? "border-indigo-500 bg-indigo-50 text-indigo-700"
              : "border-slate-200 text-slate-500 hover:border-slate-300",
          )}
        >
          {t}
        </button>
      ))}
    </div>
  );
}

function PlatformForm() {
  const { me } = useSession();
  const queryClient = useQueryClient();
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState("");
  const [tags, setTags] = useState<string[]>([]);
  const [done, setDone] = useState(false);
  const mutation = useMutation({
    mutationFn: () =>
      apiPost("/api/feedback", {
        kind: "platform",
        rating,
        comment: comment || null,
        tags,
      }),
    onSuccess: () => {
      setDone(true);
      queryClient.invalidateQueries({ queryKey: ["feedback", "mine"] });
    },
  });

  if (!me) return null;
  if (done) {
    return (
      <Alert tone="success" title="Thank you!">
        Your feedback was recorded. It goes straight to the Bridge EDU team.
      </Alert>
    );
  }
  return (
    <Card className="max-w-4xl">
      <CardBody className="space-y-4">
        <div>
          <p className="mb-2 text-sm font-bold text-slate-800">
            How is Bridge EDU working for you?
          </p>
          <Stars value={rating} onChange={setRating} />
        </div>
        <div>
          <p className="mb-2 text-sm font-bold text-slate-800">
            What stands out? (optional)
          </p>
          <TagPicker
            tags={PLATFORM_TAGS}
            selected={tags}
            onToggle={(t) =>
              setTags((prev) =>
                prev.includes(t) ? prev.filter((x) => x !== t) : [...prev, t],
              )
            }
          />
        </div>
        <Textarea
          rows={4}
          placeholder="Anything else? Ideas, bugs, worries — all welcome."
          value={comment}
          onChange={(e) => setComment(e.target.value)}
        />
        {mutation.isError && (
          <Alert tone="danger">{(mutation.error as Error).message}</Alert>
        )}
        <Button
          className="w-full"
          disabled={rating === 0}
          loading={mutation.isPending}
          onClick={() => mutation.mutate()}
        >
          <Heart className="h-4 w-4" /> Send feedback
        </Button>
      </CardBody>
    </Card>
  );
}

function SessionForm() {
  const { me } = useSession();
  const directory = useDirectory();
  const [sessionId, setSessionId] = useState<string | null>(null);
  const sessions = useQuery({
    queryKey: ["sessions", "feedback"],
    queryFn: () => apiGet<{ sessions: Session[] }>("/api/sessions?from=2000-01-01"),
    select: (d) =>
      (d.sessions ?? [])
        .filter(
          (s) =>
            s.status === "completed" &&
            (s.tutor_id === me?.profile.id || s.student_id === me?.profile.id),
        )
        .sort((a, b) => b.starts_at.localeCompare(a.starts_at)),
  });

  if (!me) return null;
  const list = sessions.data ?? [];
  const current = list.find((s) => s.id === sessionId) ?? null;

  return (
    <div className="max-w-4xl space-y-4">
      {list.length === 0 ? (
        <Alert tone="info" title="No completed sessions yet">
          After a session ends, you can rate the experience here.
        </Alert>
      ) : (
        <Card>
          <CardBody className="space-y-4">
            <div>
              <p className="mb-2 text-sm font-bold text-slate-800">
                Which session?
              </p>
              <div className="space-y-2">
                {list.slice(0, 6).map((s) => {
                  const otherId =
                    s.tutor_id === me.profile.id ? s.student_id : s.tutor_id;
                  const other = otherId ? directory.nameFor(otherId) : null;
                  return (
                    <button
                      key={s.id}
                      onClick={() => setSessionId(s.id)}
                      className={cn(
                        "flex w-full items-center justify-between rounded-xl border px-4 py-2.5 text-left text-sm",
                        sessionId === s.id
                          ? "border-indigo-500 bg-indigo-50"
                          : "border-slate-200 hover:border-indigo-300",
                      )}
                    >
                      <span className="font-bold text-slate-800">{s.title}</span>
                      <span className="text-xs text-slate-500">
                        {formatDateTime(s.starts_at)}
                        {other ? ` · with ${other}` : ""}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
            {current && <SessionRating session={current} me={me.profile} />}
          </CardBody>
        </Card>
      )}
    </div>
  );
}

function SessionRating({
  session,
  me,
}: {
  session: Session;
  me: { id: string; role: string };
}) {
  const directory = useDirectory();
  const queryClient = useQueryClient();
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState("");
  const [tags, setTags] = useState<string[]>([]);
  const [done, setDone] = useState(false);
  const aboutId = session.tutor_id === me.id ? session.student_id : session.tutor_id;
  const existing = useQuery({
    queryKey: ["session-feedback", session.id, me.id],
    queryFn: () =>
      apiGet<{ entries: FeedbackEntry[] }>(`/api/feedback?sessionId=${session.id}`),
  });
  const mutation = useMutation({
    mutationFn: () =>
      apiPost("/api/feedback", {
        kind: "session",
        session_id: session.id,
        about_user_id: aboutId,
        rating,
        comment: comment || null,
        tags,
      }),
    onSuccess: () => {
      setDone(true);
      queryClient.invalidateQueries({ queryKey: ["session-feedback"] });
    },
  });

  if (existing.isLoading) return <Spinner />;
  if ((existing.data?.entries.length ?? 0) > 0 || done) {
    return (
      <Alert tone="success" title="Already rated">
        Thanks — your feedback for this session is saved.
      </Alert>
    );
  }
  const otherName = aboutId ? directory.nameFor(aboutId) : "your partner";
  return (
    <div className="space-y-4 rounded-xl bg-slate-50 p-4">
      <p className="text-sm font-bold text-slate-800">
        How was {session.tutor_id === me.id ? "tutoring" : "learning with"}{" "}
        {otherName}?
      </p>
      <Stars value={rating} onChange={setRating} />
      <TagPicker
        tags={SESSION_TAGS}
        selected={tags}
        onToggle={(t) =>
          setTags((prev) =>
            prev.includes(t) ? prev.filter((x) => x !== t) : [...prev, t],
          )
        }
      />
      <Textarea
        rows={3}
        placeholder="What went well? What could be better next time?"
        value={comment}
        onChange={(e) => setComment(e.target.value)}
      />
      {mutation.isError && (
        <Alert tone="danger">{(mutation.error as Error).message}</Alert>
      )}
      <Button
        className="w-full"
        disabled={rating === 0}
        loading={mutation.isPending}
        onClick={() => mutation.mutate()}
      >
        Submit session feedback
      </Button>
    </div>
  );
}
