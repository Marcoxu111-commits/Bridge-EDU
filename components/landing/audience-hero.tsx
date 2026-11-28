"use client";

import Link from "next/link";
import { useState } from "react";
import {
  ArrowRight,
  CheckCircle2,
  Clock,
  ShieldCheck,
  Sigma,
  TrendingUp,
  Users,
} from "lucide-react";
import { LinkButton } from "@/components/ui/core";
import { cn } from "@/lib/utils";

interface Audience {
  key: string;
  headline: string;
  highlight: string;
  sub: string;
  bullets: string[];
  primary: { label: string; href: string };
  secondary: { label: string; href: string };
}

const AUDIENCES: Audience[] = [
  {
    key: "Students",
    headline: "Free help for ",
    highlight: "exactly what you need.",
    sub: "Tell us where you are stuck. A short diagnostic pinpoints your gaps, a trained volunteer tutor meets you online, and your progress is measured from your first session onward.",
    bullets: [
      "Diagnostics identify your knowledge gaps",
      "Choose from matched, trained volunteer tutors",
      "Recurring weekly sessions that fit your schedule",
      "Class materials, homework and recordings in one place",
    ],
    primary: { label: "Register as a student", href: "/register/student" },
    secondary: { label: "Take a sample diagnostic", href: "/assessment" },
  },
  {
    key: "Tutors",
    headline: "Teach, and build ",
    highlight: "real skills.",
    sub: "Volunteer an hour a week. Bridge EDU prepares you with a teaching simulation, drafts lesson plans with AI, and keeps a record of the hours and impact you can show on applications.",
    bullets: [
      "Pass the AI teaching simulation, get approved by a person",
      "Editable AI lesson plans for every session",
      "Volunteer hours tracked automatically",
      "Supervised sessions with clear standards",
    ],
    primary: { label: "Volunteer as a tutor", href: "/register/tutor" },
    secondary: { label: "See the teaching simulation", href: "/register/tutor" },
  },
  {
    key: "Families",
    headline: "Free tutoring ",
    highlight: "you can trust.",
    sub: "Bridge EDU is built for young students, so guardian consent, adult supervision and human review are part of how it works — explained in plain language, not fine print.",
    bullets: [
      "Guardian consent recorded at registration",
      "Adult supervisors on group classes",
      "Every report reviewed by a person",
      "A plain-language privacy promise",
    ],
    primary: { label: "Read our safety promise", href: "/safety" },
    secondary: { label: "Register your student", href: "/register/student" },
  },
];

export function AudienceHero() {
  const [active, setActive] = useState(AUDIENCES[0].key);
  const audience = AUDIENCES.find((a) => a.key === active) ?? AUDIENCES[0];

  return (
    <div className="relative mx-auto max-w-6xl px-4 pb-20 pt-8 sm:px-6 sm:pt-10">
      {/* audience tabs, Khan-style underline */}
      <div className="border-b border-[#e0d9c8]">
        <nav className="flex gap-6">
          {AUDIENCES.map((a) => (
            <button
              key={a.key}
              onClick={() => setActive(a.key)}
              className={cn(
                "-mb-px border-b-2 pb-3 pt-2 text-lg font-bold transition-colors",
                active === a.key
                  ? "border-[#0B1C46] text-slate-900"
                  : "border-transparent text-slate-500 hover:text-slate-800",
              )}
            >
              {a.key}
            </button>
          ))}
        </nav>
      </div>

      <div className="mt-10 grid items-center gap-10 lg:grid-cols-2">
        <div>
          <h2 className="text-4xl font-extrabold leading-tight tracking-tight text-slate-900 sm:text-5xl">
            {audience.headline}
            <span className="text-[#0B1C46]">{audience.highlight}</span>
          </h2>
          <p className="mt-5 max-w-xl text-lg leading-relaxed text-slate-600">
            {audience.sub}
          </p>
          <ul className="mt-6 space-y-2.5">
            {audience.bullets.map((b) => (
              <li key={b} className="flex items-start gap-2.5 text-sm font-medium text-slate-700">
                <span className="mt-0.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#0B1C46]" />
                {b}
              </li>
            ))}
          </ul>
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <LinkButton href={audience.primary.href} size="lg">
              {audience.primary.label} <ArrowRight className="h-4 w-4" />
            </LinkButton>
            <LinkButton href={audience.secondary.href} variant="outline" size="lg">
              {audience.secondary.label}
            </LinkButton>
          </div>
        </div>

        <AccentPanel audience={audience.key} />
      </div>
    </div>
  );
}

function AccentPanel({ audience }: { audience: string }) {
  if (audience === "Tutors") {
    return (
      <div className="rounded-3xl bg-[#F6C190] p-6 sm:p-8">
        <div className="rounded-2xl bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-sky-50 px-2.5 py-1 text-xs font-bold text-sky-700">
              <Clock className="h-3.5 w-3.5" /> Volunteer record
            </span>
            <span className="text-xs font-semibold text-slate-400">This week</span>
          </div>
          <h3 className="mt-3 text-lg font-bold text-slate-900">Daniel Kim · Grade 12 tutor</h3>
          <div className="mt-4">
            <div className="mb-1.5 flex justify-between text-xs">
              <span className="font-semibold text-slate-600">120 of 240 weekly minutes</span>
              <span className="font-bold text-slate-800">2.0 h logged</span>
            </div>
            <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
              <div className="h-full w-1/2 rounded-full bg-[#0B1C46]" />
            </div>
          </div>
          <div className="mt-5 space-y-2.5">
            {[
              ["Linear relations — Tyler", "Tue 5:00 pm", "Completed"],
              ["Ethiopia cohort — reading circle", "Thu 4:00 pm", "Upcoming"],
              ["Teaching simulation score", "85 / 100", "Passed"],
            ].map(([a, b, c]) => (
              <div
                key={a}
                className="flex items-center justify-between rounded-xl border border-slate-100 px-3.5 py-2.5"
              >
                <div>
                  <p className="text-sm font-semibold text-slate-800">{a}</p>
                  <p className="text-xs text-slate-400">{b}</p>
                </div>
                <span
                  className={cn(
                    "rounded-full px-2.5 py-0.5 text-xs font-bold",
                    c === "Completed" && "bg-emerald-50 text-emerald-700",
                    c === "Upcoming" && "bg-sky-50 text-sky-700",
                    c === "Passed" && "bg-amber-50 text-amber-700",
                  )}
                >
                  {c}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (audience === "Families") {
    return (
      <div className="rounded-3xl bg-[#9BD8C0] p-6 sm:p-8">
        <div className="rounded-2xl bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-bold text-emerald-700">
              <ShieldCheck className="h-3.5 w-3.5" /> Safety overview
            </span>
            <span className="text-xs font-semibold text-slate-400">Live</span>
          </div>
          <h3 className="mt-3 text-lg font-bold text-slate-900">
            Amina&apos;s account — Grade 5
          </h3>
          <ul className="mt-4 space-y-3">
            {[
              "Guardian consent recorded",
              "Adult supervisor on group classes",
              "Session chat stored and reviewable",
              "Reports reviewed by a person",
            ].map((row) => (
              <li
                key={row}
                className="flex items-center gap-3 rounded-xl border border-slate-100 px-3.5 py-3"
              >
                <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-600" />
                <span className="text-sm font-semibold text-slate-700">{row}</span>
              </li>
            ))}
          </ul>
          <Link
            href="/safety"
            className="mt-4 inline-block text-sm font-bold text-[#0B1C46] hover:underline"
          >
            Read the full safety promise →
          </Link>
        </div>
      </div>
    );
  }

  // Students: growth story
  return (
    <div className="rounded-3xl bg-[#F6C190] p-6 sm:p-8">
      <div className="rounded-2xl bg-white p-6 shadow-sm">
        <div className="flex items-center justify-between">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-sky-50 px-2.5 py-1 text-xs font-bold text-sky-700">
            <Sigma className="h-3.5 w-3.5" /> Math · Grade 9
          </span>
          <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-600">
            <TrendingUp className="h-3.5 w-3.5" /> +38 points
          </span>
        </div>
        <h3 className="mt-3 text-lg font-bold text-slate-900">
          Linear relations — Tyler&apos;s growth
        </h3>

        <div className="mt-4 space-y-3">
          <div>
            <div className="mb-1 flex justify-between text-xs">
              <span className="font-semibold text-slate-500">First diagnostic</span>
              <span className="font-bold text-slate-700">50%</span>
            </div>
            <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
              <div className="h-full w-1/2 rounded-full bg-sky-200" />
            </div>
          </div>
          <div>
            <div className="mb-1 flex justify-between text-xs">
              <span className="font-semibold text-slate-500">After four sessions</span>
              <span className="font-bold text-slate-700">88%</span>
            </div>
            <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
              <div className="h-full w-[88%] rounded-full bg-[#0B1C46]" />
            </div>
          </div>
        </div>

        <div className="mt-5 grid grid-cols-3 gap-2 text-center">
          {[
            ["Sessions", "4"],
            ["Skills", "3 gaps closed"],
            ["Homework", "All turned in"],
          ].map(([k, v]) => (
            <div key={k} className="rounded-xl bg-slate-50 px-2 py-3">
              <p className="text-sm font-extrabold text-slate-900">{v}</p>
              <p className="mt-0.5 text-[10px] font-semibold uppercase tracking-wide text-slate-400">
                {k}
              </p>
            </div>
          ))}
        </div>

        <Link
          href="/assessment"
          className="mt-4 inline-block text-sm font-bold text-[#0B1C46] hover:underline"
        >
          See how diagnostics work →
        </Link>
      </div>
    </div>
  );
}

export function HeroIconsHint() {
  return (
    <span className="inline-flex items-center gap-1.5">
      <Users className="h-3.5 w-3.5" />
    </span>
  );
}
