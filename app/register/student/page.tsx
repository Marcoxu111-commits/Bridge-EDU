"use client";

import { FormPage } from "@/components/landing/form-page";
import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { ageFromBirthDate } from "@/lib/student-birth-date";
import {
  ArrowLeft,
  ArrowRight,
  ClipboardList,
  GraduationCap,
  ShieldCheck,
  User,
} from "lucide-react";
import { apiPost } from "@/lib/api-client";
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
import { Checkbox, Field, Input, Select, Textarea, Toggle } from "@/components/ui/form";
import { cn } from "@/lib/utils";

const STEPS = ["About you", "School", "Learning profile", "Guardian & consent"];
const LANGUAGES = ["English", "French", "Spanish", "Amharic", "Somali", "Tigrinya", "Korean", "Mandarin", "Arabic", "Other"];

export default function StudentRegisterPage() {
  const { me, refresh } = useSession();
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [form, setForm] = useState({
    full_name: "",
    date_of_birth: "",
    email: "",
    password: "",
    phone: "",
    grade_level: 0,
    school: "",
    region: "",
    languages: ["English"] as string[],
    weekly_minutes_target: 60,
    connection_quality: "good" as "good" | "limited" | "low_data",
    learning_needs: "",
    guardian_name: "",
    guardian_email: "",
    guardian_phone: "",
    consent_participate: false,
    consent_data: false,
    consent_safeguarding: false,
    consent_recording: false,
  });

  if (me) {
    return (
      <Centered>
        <Card className="w-full max-w-md text-center">
          <CardBody>
            <p className="font-bold">You are already signed in.</p>
            <LinkButton href="/dashboard" className="mt-4">
              Go to dashboard
            </LinkButton>
          </CardBody>
        </Card>
      </Centered>
    );
  }

  function toggleIn(list: string[], item: string): string[] {
    return list.includes(item) ? list.filter((x) => x !== item) : [...list, item];
  }

  const age = ageFromBirthDate(form.date_of_birth);
  const guardianRequired = age !== null && age < 16;
  const canNext = [
    form.full_name.trim().length >= 2 &&
      form.email.includes("@") &&
      form.password.length >= 8 && age !== null && form.grade_level >= 1,
    true,
    form.languages.length > 0,
    form.consent_participate &&
      form.consent_data &&
      form.consent_safeguarding &&
      (!guardianRequired || (form.guardian_name.trim().length > 1 && form.guardian_email.includes("@"))),
  ][step];

  async function submit() {
    setBusy(true);
    setError(null);
    try {
      await apiPost("/api/register/student", {
        full_name: form.full_name.trim(),
        date_of_birth: form.date_of_birth,
        email: form.email.trim(),
        password: form.password,
        phone: form.phone.trim() || null,
        grade_level: form.grade_level,
        school: form.school.trim() || null,
        region: form.region.trim() || null,
        subjects_needed: ["English"],
        languages: form.languages,
        weekly_minutes_target: form.weekly_minutes_target,
        connection_quality: form.connection_quality,
        learning_needs: form.learning_needs.trim() || null,
        guardian_name: form.guardian_name.trim() || null,
        guardian_email: form.guardian_email.trim() || null,
        guardian_phone: form.guardian_phone.trim() || null,
        consent_status:
          form.consent_participate && form.consent_data && form.consent_safeguarding
            ? "granted"
            : "pending",
      });
      const client = supabaseBrowser();
      const signIn = await client?.auth.signInWithPassword({ email: form.email.trim(), password: form.password });
      if (!signIn || signIn.error) {
        router.replace("/login");
        return;
      }
      await refresh();
      router.replace("/dashboard");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Registration failed");
    } finally {
      setBusy(false);
    }
  }

  return (
    <FormPage title="Register as a student" intro="Create an account to get free help in English from a volunteer peer tutor.">
      <div className="mb-6">
        <div className="mb-2 flex items-center justify-between text-xs font-bold text-slate-500">
          <span>
            Step {Math.min(step + 1, 4)} of 4 · {STEPS[step]}
          </span>
          <Badge tone="indigo">
            <GraduationCap className="h-3 w-3" /> Student registration
          </Badge>
        </div>
        <Progress value={(step / 4) * 100} />
      </div>

      <Card>
        <CardBody className="space-y-5">
          {error && <Alert tone="danger">{error}</Alert>}

          {step === 0 && (
            <>
              <StepIntro
                icon={<User className="h-5 w-5" />}
                title="First, a little about you"
                text="This creates your account. We collect the minimum we need — you can read exactly what we store on our safety page."
              />
              <Field label="Full name" htmlFor="student-name" required>
                <Input
    id="student-name"
                  value={form.full_name}
                  onChange={(e) => setForm({ ...form, full_name: e.target.value })}
                  placeholder="Your first and last name"
                />
              </Field>
              <Field label="Date of birth" htmlFor="student-birthdate" required hint="Used to determine whether guardian consent is needed.">
                <Input
    id="student-birthdate"
                  type="date"
                  autoComplete="bday"
                  max={new Date().toISOString().slice(0, 10)}
                  value={form.date_of_birth}
                  onChange={(e) => setForm({ ...form, date_of_birth: e.target.value })}
                />
              </Field>
              <Field label="Current grade level" htmlFor="student-grade" required>
                <Select
    id="student-grade"
                  value={form.grade_level}
                  onChange={(e) => setForm({ ...form, grade_level: Number(e.target.value) })}
                >
                  <option value={0}>Choose your grade</option>
                  {Array.from({ length: 12 }, (_, i) => i + 1).map((g) => (
                    <option key={g} value={g}>
                      Grade {g}
                    </option>
                  ))}
                </Select>
              </Field>
              <Field label="Email" htmlFor="student-email" required hint="Used to sign in. We never share it.">
                <Input
    id="student-email"
                  type="email"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  placeholder="you@example.org"
                />
              </Field>
              <Field label="Password" htmlFor="student-password" required hint="At least 8 characters.">
                <Input
    id="student-password"
                  type="password"
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                />
              </Field>
              <Field label="Phone (optional)" hint="Only so a coordinator can remind you about sessions.">
                <Input
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  placeholder="+1 …"
                />
              </Field>
            </>
          )}

          {step === 1 && (
            <>
              <StepIntro
                icon={<GraduationCap className="h-5 w-5" />}
                title="Your school details"
                text="This helps us match you with tutors who know your curriculum."
              />
              <Field label="School name">
                <Input
                  value={form.school}
                  onChange={(e) => setForm({ ...form, school: e.target.value })}
                  autoComplete="organization"
                />
              </Field>
              <Field label="Country">
                <Input
                  autoComplete="country-name"
                  placeholder="e.g. Ethiopia"
                  value={form.region}
                  onChange={(e) => setForm({ ...form, region: e.target.value })}
                />
              </Field>
            </>
          )}

          {step === 2 && (
            <>
              <StepIntro
                icon={<ClipboardList className="h-5 w-5" />}
                title="What do you need help with?"
                text="Be honest — this is how we find the right tutor for the right gaps."
              />
              <Field label="Languages you speak" required>
                <div className="flex flex-wrap gap-2">
                  {LANGUAGES.map((l) => (
                    <ChipToggle
                      key={l}
                      active={form.languages.includes(l)}
                      onClick={() =>
                        setForm({ ...form, languages: toggleIn(form.languages, l) })
                      }
                    >
                      {l}
                    </ChipToggle>
                  ))}
                </div>
              </Field>
              <Field label="How much time would you like each week?">
                <Toggle
                  options={[
                    { value: "30", label: "30 min" },
                    { value: "60", label: "1 hour" },
                    { value: "90", label: "1.5 hours" },
                    { value: "120", label: "2 hours" },
                  ]}
                  value={String(form.weekly_minutes_target)}
                  onChange={(v) => setForm({ ...form, weekly_minutes_target: Number(v) })}
                />
              </Field>
              <Field
                label="Your internet connection"
                hint="We use this to pick low-data resources and formats that work for you."
              >
                <Toggle
                  options={[
                    { value: "good", label: "Reliable" },
                    { value: "limited", label: "Sometimes slow" },
                    { value: "low_data", label: "Very limited" },
                  ]}
                  value={form.connection_quality}
                  onChange={(v) =>
                    setForm({
                      ...form,
                      connection_quality: v as "good" | "limited" | "low_data",
                    })
                  }
                />
              </Field>
              <Field
                label="Anything your tutor should know? (optional)"
                hint="For example: 'I get nervous reading out loud' or 'I struggle to write paragraphs'."
              >
                <Textarea
                  rows={3}
                  value={form.learning_needs}
                  onChange={(e) => setForm({ ...form, learning_needs: e.target.value })}
                />
              </Field>
            </>
          )}

          {step === 3 && (
            <>
              <StepIntro
                icon={<ShieldCheck className="h-5 w-5" />}
                title="Guardian & consent"
                text="Because many Bridge EDU students are minors, a parent or guardian is informed and consent is recorded. This step is required."
              />
              <p className="text-sm font-semibold text-slate-700">
                {guardianRequired
                  ? "A parent or guardian must complete this part with you."
                  : "Students aged 16 or older can complete this step themselves."}
              </p>
              <div className="grid gap-4 sm:grid-cols-3">
                <Field label="Guardian name" required={guardianRequired}>
                  <Input
                    value={form.guardian_name}
                    onChange={(e) => setForm({ ...form, guardian_name: e.target.value })}
                  />
                </Field>
                <Field label="Guardian email" required={guardianRequired}>
                  <Input
                    type="email"
                    value={form.guardian_email}
                    onChange={(e) => setForm({ ...form, guardian_email: e.target.value })}
                  />
                </Field>
                <Field label="Guardian phone">
                  <Input
                    value={form.guardian_phone}
                    onChange={(e) => setForm({ ...form, guardian_phone: e.target.value })}
                  />
                </Field>
              </div>
              <div className="space-y-2.5">
                <Checkbox
                  label="Participation consent"
                  description="I agree to take part in Bridge EDU tutoring sessions and to follow the code of conduct."
                  checked={form.consent_participate}
                  onChange={(v) => setForm({ ...form, consent_participate: v })}
                />
                <Checkbox
                  label="Data & privacy consent"
                  description="I understand Bridge EDU stores my academic info, session attendance and diagnostics to run tutoring, and that I can ask for my data to be deleted at any time."
                  checked={form.consent_data}
                  onChange={(v) => setForm({ ...form, consent_data: v })}
                />
                <Checkbox
                  label="Safeguarding acknowledgment"
                  description="I know how to report a concern: every session has a report button, and reports are reviewed by a human adult."
                  checked={form.consent_safeguarding}
                  onChange={(v) => setForm({ ...form, consent_safeguarding: v })}
                />
                <Checkbox
                  label="Recording consent (optional)"
                  description="Some sessions may be recorded for review by supervisors. I can opt out and still take part."
                  checked={form.consent_recording}
                  onChange={(v) => setForm({ ...form, consent_recording: v })}
                />
              </div>
              <Link href="/safety" className="text-xs font-bold text-indigo-600 hover:underline">
                Read the full safety & privacy promise →
              </Link>
            </>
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
              {step < 3 ? (
                <Button disabled={!canNext} onClick={() => setStep((s) => s + 1)}>
                  Continue <ArrowRight className="h-4 w-4" />
                </Button>
              ) : (
                <Button disabled={!canNext} loading={busy} onClick={submit}>
                  Create my account
                </Button>
              )}
            </div>
          )}
        </CardBody>
      </Card>

      <p className="mt-4 text-center text-xs text-slate-500">
        Already have an account?{" "}
        <Link href="/login" className="font-bold text-indigo-600 hover:underline">
          Sign in
        </Link>
      </p>
    </FormPage>
  );
}

function Centered({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen items-center justify-center px-4">
      {children}
    </div>
  );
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
    <div className="flex items-start gap-3 rounded-sm bg-indigo-50/70 p-4">
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white text-indigo-600">
        {icon}
      </span>
      <div>
        <p className="text-sm font-bold text-slate-900">{title}</p>
        <p className="mt-0.5 text-xs leading-relaxed text-slate-600">{text}</p>
      </div>
    </div>
  );
}

function ChipToggle({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "rounded-xl border px-3.5 py-2 text-sm font-semibold transition-colors",
        active
          ? "border-indigo-500 bg-indigo-50 text-indigo-700"
          : "border-slate-200 bg-white text-slate-600 hover:border-slate-300",
      )}
    >
      {children}
    </button>
  );
}
