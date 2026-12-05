"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  BadgeCheck,
  CalendarPlus,
  CheckCircle2,
  Languages,
  Repeat,
  School,
  Sparkles,
} from "lucide-react";
import { apiGet, apiPost } from "@/lib/api-client";
import { useEnglishRequirement } from "@/lib/hooks/use-english-requirement";
import { ENGLISH_REQUIRED_MESSAGE } from "@/lib/diagnostics/english-requirement";
import { useSession } from "@/lib/hooks/use-session";
import { minutesToLabel, zonedParts } from "@/lib/time";
import type { Session, SuggestedTutor } from "@/lib/types";
import {
  Alert,
  Badge,
  Button,
  Card,
  CardBody,
  LinkButton,
  PageHeader,
  Spinner,
} from "@/components/ui/core";
import { Label, Toggle } from "@/components/ui/form";
import { cn } from "@/lib/utils";

interface Slot {
  starts_at: string;
  ends_at: string;
  label: string;
}

export default function FindTutorPage() {
  const { me } = useSession();
  const { locked } = useEnglishRequirement();
  const suggestions = useQuery({
    queryKey: ["suggestions"],
    queryFn: () => apiGet<{ suggestions: SuggestedTutor[] }>("/api/suggest"),
  });

  if (!me || me.profile.role !== "student") {
    return (
      <EmptyState
        icon={<Sparkles className="h-8 w-8" />}
        title="Students only"
        description="Tutor matching is a student feature. Tutors appear in suggestions when students search."
      />
    );
  }
  if (suggestions.isLoading) {
    return <Spinner className="mt-16" />;
  }
  const list = suggestions.data?.suggestions ?? [];
  return (
    <>
      <PageHeader
        title="Find a tutor"
        subtitle="We matched you with trained volunteer tutors based on your grade, language and availability. You always choose who you work with."
      />
      {locked && (
        <div className="mb-4">
          <Alert tone="info">
            {ENGLISH_REQUIRED_MESSAGE}{" "}
            <LinkButton href="/dashboard" variant="secondary" size="sm">Go to dashboard</LinkButton>
          </Alert>
        </div>
      )}
      {list.length === 0 ? (
        <Alert tone="warning" title="No tutors available yet">
          No trained tutors are accepting students right now. Check back soon.
        </Alert>
      ) : (
        <div className="grid gap-5 lg:grid-cols-3">
          {list.map((s, i) => (
            <TutorCard key={s.tutor.id} suggestion={s} rank={i} studentId={me.profile.id} locked={locked} />
          ))}
        </div>
      )}
    </>
  );
}

function TutorCard({
  suggestion,
  rank,
  studentId,
  locked,
}: {
  suggestion: SuggestedTutor;
  rank: number;
  studentId: string;
  locked: boolean;
}) {
  const [open, setOpen] = useState(false);
  const t = suggestion.tutor;
  return (
    <Card className="flex flex-col">
      <CardBody className="flex flex-1 flex-col">
        <div className="flex items-start justify-between">
          <Badge tone={rank === 0 ? "indigo" : "neutral"}>
            {rank === 0 ? "Best match" : `Match #${rank + 1}`}
          </Badge>
          <span className="text-xs font-bold text-slate-400">
            {suggestion.score} pts
          </span>
        </div>
        <div className="mt-3 flex items-center gap-3">
          <Avatarish name={t.full_name} seed={t.avatar_seed} />
          <div>
            <p className="font-bold text-slate-900">{t.full_name}</p>
            <p className="flex items-center gap-1 text-xs text-slate-500">
              <School className="h-3.5 w-3.5" />
              {t.tutor.school ?? "Volunteer tutor"} · grade {t.tutor.grade_level}
            </p>
          </div>
        </div>
        <p className="mt-3 flex-1 text-sm leading-relaxed text-slate-600">
          {t.tutor.bio}
        </p>
        <div className="mt-3 flex flex-wrap gap-1.5">
          <Badge tone="sky">
            <BadgeCheck className="h-3 w-3" /> English
          </Badge>
          <Badge tone="violet">
            <Languages className="h-3 w-3" /> {t.tutor.languages.join(", ")}
          </Badge>
        </div>
        <ul className="mt-3 space-y-1 text-xs text-slate-500">
          {suggestion.reasons.map((r) => (
            <li key={r} className="flex items-start gap-1.5">
              <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-500" />
              {r}
            </li>
          ))}
        </ul>
        <Button
          className={cn("mt-4 w-full", locked && "bg-slate-200 text-slate-700")}
          disabled={locked}
          onClick={() => setOpen(true)}
        >
          <CalendarPlus className="h-4 w-4" /> Book a session
        </Button>
      </CardBody>
      {open && !locked && (
        <BookingPanel
          tutor={suggestion.tutor}
          studentId={studentId}
          onClose={() => setOpen(false)}
        />
      )}
    </Card>
  );
}

function Avatarish({ name, seed }: { name: string; seed: string }) {
  const initials = (seed || name)
    .split(" ")
    .map((p) => p[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
  return (
    <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-100 text-sm font-extrabold text-indigo-700">
      {initials}
    </span>
  );
}

function BookingPanel({
  tutor,
  studentId,
  onClose,
}: {
  tutor: SuggestedTutor["tutor"];
  studentId: string;
  onClose: () => void;
}) {
  const slots = useQuery({
    queryKey: ["slots", tutor.id],
    queryFn: () => apiGet<{ slots: Slot[] }>(`/api/slots?tutorId=${tutor.id}&minutes=45`),
  });
  const [selected, setSelected] = useState<Slot | null>(null);
  const [repeat, setRepeat] = useState("1");
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState<Session[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function book() {
    if (!selected) return;
    setBusy(true);
    setError(null);
    try {
      const res = await apiPost<{ sessions: Session[] }>("/api/sessions", {
        title: `English tutoring with ${tutor.full_name.split(" ")[0]}`,
        subject: "English",
        tutor_id: tutor.id,
        student_id: studentId,
        starts_at: selected.starts_at,
        duration_minutes: 45,
        repeat_weeks: Number(repeat),
      });
      setDone(res.sessions);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Booking failed");
    } finally {
      setBusy(false);
    }
  }

  if (done) {
    return (
      <CardBody>
        <Alert tone="success" title="Booked!">
          {done.length === 1
            ? "Your session is scheduled."
            : `${done.length} weekly sessions are scheduled.`}{" "}
          You will find it on your schedule and dashboard.
        </Alert>
        <div className="mt-4 flex gap-2">
          <LinkButton href="/schedule" size="sm">
            View calendar
          </LinkButton>
          <Button size="sm" variant="ghost" onClick={onClose}>
            Close
          </Button>
        </div>
      </CardBody>
    );
  }

  const timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone;
  const byDay = new Map<string, Slot[]>();
  for (const slot of slots.data?.slots ?? []) {
    const parts = zonedParts(new Date(slot.starts_at), timeZone);
    const key = parts.dateKey;
    byDay.set(key, [...(byDay.get(key) ?? []), slot]);
  }

  return (
    <CardBody className="border-t border-slate-100 bg-slate-50/60">
      <h4 className="mb-3 text-sm font-bold text-slate-900">
        Pick a time with {tutor.full_name.split(" ")[0]}
      </h4>
      {slots.isLoading ? (
        <Spinner />
      ) : (slots.data?.slots.length ?? 0) === 0 ? (
        <p className="text-sm text-slate-500">
          No open times in the next two weeks. Try another tutor or check back later.
        </p>
      ) : (
        <div className="max-h-64 space-y-3 overflow-y-auto pr-1">
          {[...byDay.entries()].map(([day, daySlots]) => (
            <div key={day}>
              <p className="mb-1.5 text-xs font-bold uppercase tracking-wide text-slate-400">
                {day}
              </p>
              <div className="flex flex-wrap gap-1.5">
                {daySlots.map((slot) => (
                  <button
                    key={slot.starts_at}
                    onClick={() => setSelected(slot)}
                    className={cn(
                      "rounded-lg border px-2.5 py-1.5 text-xs font-bold transition-colors",
                      selected?.starts_at === slot.starts_at
                        ? "border-indigo-500 bg-indigo-500 text-white"
                        : "border-slate-200 bg-white text-slate-600 hover:border-indigo-300",
                    )}
                  >
                    {minutesToLabel(zonedParts(new Date(slot.starts_at), timeZone).minute)}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
      <div className="mt-4 space-y-3">
        <div>
          <Label>Repeat</Label>
          <Toggle
            options={[
              { value: "1", label: "Just once" },
              { value: "4", label: "Weekly × 4" },
              { value: "8", label: "Weekly × 8" },
            ]}
            value={repeat}
            onChange={setRepeat}
          />
          {repeat !== "1" && (
            <p className="mt-1.5 flex items-center gap-1 text-xs text-slate-500">
              <Repeat className="h-3.5 w-3.5" />
              Same time every week. Cancel any session individually.
            </p>
          )}
        </div>
        {error && <Alert tone="danger">{error}</Alert>}
        <div className="flex gap-2">
          <Button
            className="flex-1"
            disabled={!selected}
            loading={busy}
            onClick={book}
          >
            Confirm booking
          </Button>
          <Button variant="ghost" onClick={onClose}>
            Cancel
          </Button>
        </div>
        <p className="text-center text-xs text-slate-400">
          Your local time · free
        </p>
      </div>
    </CardBody>
  );
}

function EmptyState({ icon, title, description }: { icon: React.ReactNode; title: string; description: string }) {
  return (
    <Card>
      <CardBody className="flex flex-col items-center py-12 text-center">
        <span className="text-slate-400">{icon}</span>
        <p className="mt-3 font-bold text-slate-900">{title}</p>
        <p className="mt-1 max-w-sm text-sm text-slate-500">{description}</p>
        <LinkButton href="/dashboard" variant="secondary" className="mt-4">
          Back to dashboard
        </LinkButton>
      </CardBody>
    </Card>
  );
}
