"use client";

import Link from "next/link";
import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Clock,
  GraduationCap,
  HandHeart,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { apiPost, apiPut } from "@/lib/api-client";
import { supabaseBrowser } from "@/lib/supabase/client";
import { useSession } from "@/lib/hooks/use-session";
import {
  Alert,
  Badge,
  Button,
  Card,
  CardBody,
  LinkButton,
  Progress,
} from "@/components/ui/core";
import { Checkbox, Field, Input, Select, Textarea } from "@/components/ui/form";
import { TeachingSimulation } from "@/components/features/teaching-simulation";
import { ChipToggle } from "@/components/features/chip-toggle";
import { minutesToLabel } from "@/lib/time";
import { cn } from "@/lib/utils";

const STEPS = ["About you", "Teaching profile", "Availability", "Teaching simulation", "Done"];
const SUBJECTS = ["Math", "English", "Science", "French", "Other"];
const LANGUAGES = ["English", "French", "Spanish", "Amharic", "Somali", "Korean", "Mandarin", "Arabic", "Other"];
const GRADE_LEVELS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
const HOURS = Array.from({ length: 24 }, (_, i) => i * 60);

interface WindowDraft {
  weekday: number;
  start_minute: number;
  end_minute: number;
}

export default function TutorRegisterPage() {
  const { me } = useSession();
  const queryClient = useQueryClient();
  const [step, setStep] = useState(0);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [passed, setPassed] = useState(false);
  const [userId, setUserId] = useState<string | null>(null);
  const [form, setForm] = useState({
    full_name: "",
    email: "",
    password: "",
    phone: "",
    school: "",
    grade_level: 11,
    bio: "",
    subjects: [] as string[],
    teach_grade_levels: [7, 8, 9] as number[],
    languages: ["English"] as string[],
    daily_cap_minutes: 120,
    weekly_cap_minutes: 240,
    agree_safeguarding: false,
    agree_standards: false,
  });
  const [windows, setWindows] = useState<WindowDraft[]>([
    { weekday: 1, start_minute: 17 * 60, end_minute: 20 * 60 },
    { weekday: 3, start_minute: 17 * 60, end_minute: 20 * 60 },
  ]);

  if (me) {
    return (
      <div className="flex min-h-screen items-center justify-center px-4">
        <Card className="w-full max-w-md text-center">
          <CardBody>
            <p className="font-bold">You are already signed in.</p>
            <LinkButton href="/dashboard" className="mt-4">
              Go to dashboard
            </LinkButton>
          </CardBody>
        </Card>
      </div>
    );
  }

  function toggleIn(list: number[], item: number): number[] {
    return list.includes(item) ? list.filter((x) => x !== item) : [...list, item];
  }

  const canNext = [
    form.full_name.trim().length >= 2 &&
      form.email.includes("@") &&
      form.password.length >= 8,
    form.subjects.length > 0 && form.teach_grade_levels.length > 0 && form.bio.trim().length >= 20,
    windows.length > 0 && form.agree_safeguarding && form.agree_standards,
    passed,
    true,
  ][step];

  async function submit() {
    setBusy(true);
    setError(null);
    try {
      const res = await apiPost<{ id: string }>("/api/register/tutor", {
        full_name: form.full_name.trim(),
        email: form.email.trim(),
        password: form.password,
        phone: form.phone.trim() || null,
        school: form.school.trim() || null,
        grade_level: form.grade_level,
        bio: form.bio.trim(),
        subjects: form.subjects,
        teach_grade_levels: form.teach_grade_levels,
        languages: form.languages,
        daily_cap_minutes: form.daily_cap_minutes,
        weekly_cap_minutes: form.weekly_cap_minutes,
      });
      setUserId(res.id);
      if (!me?.demoMode) {
        const client = supabaseBrowser();
        if (client) {
          await client.auth.signInWithPassword({
            email: form.email.trim(),
            password: form.password,
          });
        }
      }
      await apiPut("/api/availability", { windows });
      queryClient.clear();
      setStep(4);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Registration failed");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-amber-50 via-white to-white px-4 py-10">
      <div className="mx-auto max-w-2xl">
        <Link href="/" className="mb-8 flex items-center justify-center gap-2">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-600 font-extrabold text-white">
            B
          </span>
          <span className="text-xl font-extrabold tracking-tight">Bridge EDU</span>
        </Link>

        <div className="mb-6">
          <div className="mb-2 flex items-center justify-between text-xs font-bold text-slate-500">
            <span>
              Step {Math.min(step + 1, 4)} of 4 · {STEPS[step]}
            </span>
            <Badge tone="amber">
              <HandHeart className="h-3 w-3" /> Tutor registration
            </Badge>
          </div>
          <Progress value={(step / 4) * 100} barClassName="bg-amber-500" />
        </div>

        <Card>
          <CardBody className="space-y-5">
            {error && <Alert tone="danger">{error}</Alert>}

            {step === 0 && (
              <>
                <StepIntro
                  icon={<GraduationCap className="h-5 w-5" />}
                  title="Join as a volunteer tutor"
                  text="Tutoring on Bridge EDU counts toward volunteer hours and builds real teaching skills — with training and supervision built in."
                />
                <Field label="Full name" required>
                  <Input
                    value={form.full_name}
                    onChange={(e) => setForm({ ...form, full_name: e.target.value })}
                  />
                </Field>
                <Field label="Email" required>
                  <Input
                    type="email"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    placeholder="you@school.ca"
                  />
                </Field>
                <Field label="Password" required hint="At least 8 characters.">
                  <Input
                    type="password"
                    value={form.password}
                    onChange={(e) => setForm({ ...form, password: e.target.value })}
                  />
                </Field>
                <Field label="Phone (optional)">
                  <Input
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  />
                </Field>
              </>
            )}

            {step === 1 && (
              <>
                <StepIntro
                  icon={<Sparkles className="h-5 w-5" />}
                  title="Your teaching profile"
                  text="Students and coordinators see this like a mini-resume. Be specific and friendly."
                />
                <Field label="School" required>
                  <Input
                    value={form.school}
                    onChange={(e) => setForm({ ...form, school: e.target.value })}
                    placeholder="e.g. Richmond Green S.S."
                  />
                </Field>
                <Field label="Your grade level">
                  <Select
                    value={form.grade_level}
                    onChange={(e) => setForm({ ...form, grade_level: Number(e.target.value) })}
                  >
                    {[9, 10, 11, 12].map((g) => (
                      <option key={g} value={g}>
                        Grade {g}
                      </option>
                    ))}
                  </Select>
                </Field>
                <Field label="Subjects you can tutor" required>
                  <div className="flex flex-wrap gap-2">
                    {SUBJECTS.map((s) => (
                      <ChipToggle
                        key={s}
                        active={form.subjects.includes(s)}
                        onClick={() =>
                          setForm({ ...form, subjects: toggleInStr(form.subjects, s) })
                        }
                      >
                        {s}
                      </ChipToggle>
                    ))}
                  </div>
                </Field>
                <Field label="Grade levels you want to teach" required>
                  <div className="flex flex-wrap gap-2">
                    {GRADE_LEVELS.map((g) => (
                      <ChipToggle
                        key={g}
                        active={form.teach_grade_levels.includes(g)}
                        onClick={() =>
                          setForm({
                            ...form,
                            teach_grade_levels: toggleIn(form.teach_grade_levels, g),
                          })
                        }
                      >
                        {g}
                      </ChipToggle>
                    ))}
                  </div>
                </Field>
                <Field label="Languages" required>
                  <div className="flex flex-wrap gap-2">
                    {LANGUAGES.map((l) => (
                      <ChipToggle
                        key={l}
                        active={form.languages.includes(l)}
                        onClick={() =>
                          setForm({ ...form, languages: toggleInStr(form.languages, l) })
                        }
                      >
                        {l}
                      </ChipToggle>
                    ))}
                  </div>
                </Field>
                <Field
                  label="Short bio"
                  required
                  hint="2–3 sentences: who you are, how you teach, what you love about helping."
                >
                  <Textarea
                    rows={3}
                    value={form.bio}
                    onChange={(e) => setForm({ ...form, bio: e.target.value })}
                    placeholder="e.g. Peer tutor for two years. I love making math feel less scary — graphs and slopes are my specialty."
                  />
                </Field>
              </>
            )}

            {step === 2 && (
              <>
                <StepIntro
                  icon={<Clock className="h-5 w-5" />}
                  title="When can you tutor?"
                  text="Students book 45-minute sessions inside these windows (Eastern time). You set the caps so it never becomes too much."
                />
                <div className="space-y-2.5">
                  {[0, 1, 2, 3, 4, 5, 6].map((weekday) => (
                    <WindowRow
                      key={weekday}
                      weekday={weekday}
                      windows={windows}
                      onChange={setWindows}
                    />
                  ))}
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <Field label="Max minutes per day">
                    <Select
                      value={form.daily_cap_minutes}
                      onChange={(e) =>
                        setForm({ ...form, daily_cap_minutes: Number(e.target.value) })
                      }
                    >
                      {[30, 45, 60, 90, 120, 180].map((m) => (
                        <option key={m} value={m}>
                          {m} min
                        </option>
                      ))}
                    </Select>
                  </Field>
                  <Field label="Max minutes per week">
                    <Select
                      value={form.weekly_cap_minutes}
                      onChange={(e) =>
                        setForm({ ...form, weekly_cap_minutes: Number(e.target.value) })
                      }
                    >
                      {[60, 120, 180, 240, 300, 480].map((m) => (
                        <option key={m} value={m}>
                          {m} min
                        </option>
                      ))}
                    </Select>
                  </Field>
                </div>
                <div className="space-y-2.5">
                  <Checkbox
                    label="Safeguarding agreement"
                    description="I will follow the code of conduct: appropriate language and topics, no personal contact sharing during sessions, and I understand chat logs are reviewable by administrators for safety."
                    checked={form.agree_safeguarding}
                    onChange={(v) => setForm({ ...form, agree_safeguarding: v })}
                  />
                  <Checkbox
                    label="Teaching standards agreement"
                    description="I understand tutors must pass the teaching simulation (70/100), are approved by an administrator, and that repeated no-shows or poor conduct can lead to suspension."
                    checked={form.agree_standards}
                    onChange={(v) => setForm({ ...form, agree_standards: v })}
                  />
                </div>
              </>
            )}

            {step === 3 && (
              <>
                <StepIntro
                  icon={<ShieldCheck className="h-5 w-5" />}
                  title="Pass the teaching simulation"
                  text="Before any student sits with you, prove you can teach: the AI plays a student, and you score 70/100 or higher."
                />
                <TeachingSimulation
                  compact
                  onPassed={() => setPassed(true)}
                />
                {passed && (
                  <Alert tone="success" title="Simulation passed">
                    Great work. Finish below to send your application for
                    administrator review.
                  </Alert>
                )}
              </>
            )}

            {step === 4 && (
              <div className="py-6 text-center">
                <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
                  <CheckCircle2 className="h-8 w-8" />
                </span>
                <h2 className="mt-4 text-2xl font-extrabold text-slate-900">
                  Application submitted!
                </h2>
                <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-slate-600">
                  An administrator will review your profile and simulation score.
                  You can set up your schedule and explore resources in the
                  meantime — approval unlocks student bookings.
                </p>
                <div className="mt-6 flex justify-center gap-3">
                  <LinkButton href="/dashboard">Go to dashboard</LinkButton>
                </div>
              </div>
            )}

            {step < 4 && (
              <div className="flex items-center justify-between border-t border-slate-100 pt-4">
                <Button
                  variant="ghost"
                  onClick={() => setStep((s) => Math.max(0, s - 1))}
                  disabled={step === 0}
                >
                  <ArrowLeft className="h-4 w-4" /> Back
                </Button>
                {step < 2 ? (
                  <Button disabled={!canNext} onClick={() => setStep((s) => s + 1)}>
                    Continue <ArrowRight className="h-4 w-4" />
                  </Button>
                ) : step === 2 ? (
                  <Button disabled={!canNext} onClick={() => setStep(3)}>
                    Start simulation <ArrowRight className="h-4 w-4" />
                  </Button>
                ) : (
                  <Button disabled={!passed} loading={busy} onClick={submit}>
                    Submit application
                  </Button>
                )}
              </div>
            )}
          </CardBody>
        </Card>

        <p className="mt-4 text-center text-xs text-slate-500">
          {userId ? "" : "New here? "}
          Already have an account?{" "}
          <Link href="/login" className="font-bold text-indigo-600 hover:underline">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}

function toggleInStr(list: string[], item: string): string[] {
  return list.includes(item) ? list.filter((x) => x !== item) : [...list, item];
}

function StepIntro({
  icon,
  title,
  text,
}: {
  icon: React.ReactNode;
  title: string;
  text: string;
}) {
  return (
    <div className="flex items-start gap-3 rounded-xl bg-amber-50/80 p-4">
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white text-amber-600 shadow-sm">
        {icon}
      </span>
      <div>
        <p className="text-sm font-bold text-slate-900">{title}</p>
        <p className="mt-0.5 text-xs leading-relaxed text-slate-600">{text}</p>
      </div>
    </div>
  );
}

function WindowRow({
  weekday,
  windows,
  onChange,
}: {
  weekday: number;
  windows: WindowDraft[];
  onChange: (w: WindowDraft[]) => void;
}) {
  const names = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
  const mine = windows.find((w) => w.weekday === weekday);
  const open = Boolean(mine);
  return (
    <div
      className={cn(
        "flex flex-wrap items-center gap-3 rounded-xl border px-4 py-2.5",
        open ? "border-amber-300 bg-amber-50/40" : "border-slate-200",
      )}
    >
      <label className="flex w-32 items-center gap-2 text-sm font-bold text-slate-800">
        <input
          type="checkbox"
          className="h-4 w-4 rounded border-slate-300 text-amber-600 focus:ring-amber-500"
          checked={open}
          onChange={(e) => {
            const rest = windows.filter((w) => w.weekday !== weekday);
            onChange(
              e.target.checked
                ? [...rest, { weekday, start_minute: 17 * 60, end_minute: 20 * 60 }]
                : rest,
            );
          }}
        />
        {names[weekday]}
      </label>
      {open && mine && (
        <div className="flex flex-1 flex-wrap items-center gap-3">
          <Select
            className="w-24"
            value={mine.start_minute}
            onChange={(e) =>
              onChange(
                windows.map((w) =>
                  w.weekday === weekday ? { ...w, start_minute: Number(e.target.value) } : w,
                ),
              )
            }
          >
            {HOURS.map((m) => (
              <option key={m} value={m}>
                {minutesToLabel(m)}
              </option>
            ))}
          </Select>
          <span className="text-xs text-slate-400">to</span>
          <Select
            className="w-24"
            value={mine.end_minute}
            onChange={(e) =>
              onChange(
                windows.map((w) =>
                  w.weekday === weekday ? { ...w, end_minute: Number(e.target.value) } : w,
                ),
              )
            }
          >
            {HOURS.filter((h) => h > mine.start_minute).map((m) => (
              <option key={m} value={m}>
                {minutesToLabel(m === 23 * 60 ? 23 * 60 + 59 : m)}
              </option>
            ))}
          </Select>
          <Badge tone="amber">Eastern time</Badge>
        </div>
      )}
    </div>
  );
}
