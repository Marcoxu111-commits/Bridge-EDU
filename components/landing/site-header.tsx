"use client";

import Link from "next/link";
import { useState } from "react";
import {
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Clock,
  Info,
  Sigma,
  ShieldCheck,
  X,
} from "lucide-react";
import { LinkButton } from "@/components/ui/core";
import { cn } from "@/lib/utils";

const SUBJECTS = [
  {
    key: "Math",
    icon: Sigma,
    title: "Math",
    blurb: "Number sense, fractions, algebra, geometry and word problems — matched to the student's grade.",
    points: ["Grade-band diagnostics", "Slope, fractions and equation practice", "Weekly math circles"],
    href: "/resources?subject=Math",
  },
  {
    key: "English",
    icon: BookOpen,
    title: "English",
    blurb: "Reading fluency, vocabulary, grammar and writing structure, including curriculum-matched class packs.",
    points: ["Reading circles", "Pronunciation guides", "Ethiopia Curriculum — Level 4 English"],
    href: "/resources?subject=English",
  },
  {
    key: "Science",
    icon: Sigma,
    title: "Science",
    blurb: "General science support: study plans, terminology and problem-solving for middle and high school.",
    points: ["Study plan templates", "Science term pronunciation", "Homework help"],
    href: "/resources?subject=Science",
  },
  {
    key: "Study skills",
    icon: Clock,
    title: "Study skills",
    blurb: "Printable, low-data study packs, flashcards and planning templates that work without reliable internet.",
    points: ["Offline study packs", "Flashcards", "Weekly planning templates"],
    href: "/resources",
  },
];

export function SiteHeader() {
  const [bannerOpen, setBannerOpen] = useState(true);
  const [exploreOpen, setExploreOpen] = useState(false);
  const [active, setActive] = useState(SUBJECTS[0].key);
  const activeSubject = SUBJECTS.find((s) => s.key === active) ?? SUBJECTS[0];

  return (
    <header className="sticky top-0 z-40">
      {bannerOpen && (
        <div className="border-b border-[#e5dfcd] bg-[#eef1f7]">
          <div className="mx-auto flex max-w-6xl items-center gap-3 px-4 py-2.5 sm:px-6">
            <Info className="h-4 w-4 shrink-0 text-[#0B1C46]" />
            <p className="text-sm text-slate-700">
              Now in pilot: free tutoring for students in under-resourced
              communities.{" "}
              <Link
                href="/register/student"
                className="font-bold text-[#0B1C46] underline underline-offset-2"
              >
                Register free
              </Link>
            </p>
            <button
              onClick={() => setBannerOpen(false)}
              aria-label="Dismiss announcement"
              className="ml-auto rounded-lg p-1.5 text-slate-400 hover:bg-white/70 hover:text-slate-600"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}

      <div className="border-b border-[#e5dfcd] bg-[#F7F2E7]/90 backdrop-blur">
        <div className="mx-auto grid h-16 max-w-6xl grid-cols-[1fr_auto_1fr] items-center px-4 sm:px-6">
          <div className="relative flex items-center">
            <button
              onClick={() => setExploreOpen((o) => !o)}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-[#eee8d9]",
                exploreOpen && "bg-[#eee8d9]",
              )}
            >
              Explore
              <ChevronDown
                className={cn("h-4 w-4 transition-transform", exploreOpen && "rotate-180")}
              />
            </button>
          </div>

          <Link href="/" className="flex items-center gap-2 justify-self-center">
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-indigo-600 font-extrabold text-white">
              B
            </span>
            <span className="text-lg font-extrabold tracking-tight">Bridge EDU</span>
          </Link>

          <div className="flex items-center justify-end gap-1.5">
            <Link
              href="/safety"
              className="hidden rounded-lg px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-[#eee8d9] sm:block"
            >
              Safety
            </Link>
            <Link
              href="/login"
              className="rounded-lg px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-[#eee8d9]"
            >
              Sign in
            </Link>
            <LinkButton href="/register/student" size="sm" className="ml-1">
              Get started free
            </LinkButton>
          </div>
        </div>

        {exploreOpen && (
          <div
            className="absolute inset-x-0 top-full"
            onMouseLeave={() => setExploreOpen(false)}
          >
            <div className="mx-auto max-w-6xl px-4 sm:px-6">
              <div className="overflow-hidden rounded-2xl border border-[#e5dfcd] bg-white shadow-xl">
                <div className="grid md:grid-cols-[300px_1fr]">
                  <div className="border-b border-slate-100 p-3 md:border-b-0 md:border-r">
                    {SUBJECTS.map((s) => (
                      <button
                        key={s.key}
                        onClick={() => setActive(s.key)}
                        className={cn(
                          "flex w-full items-center justify-between rounded-xl px-4 py-3 text-left text-sm font-semibold text-slate-700",
                          active === s.key
                            ? "bg-indigo-50 text-[#0B1C46]"
                            : "hover:bg-slate-50",
                        )}
                      >
                        {s.title}
                        <ChevronRight className="h-4 w-4 text-slate-400" />
                      </button>
                    ))}
                  </div>
                  <div className="p-7">
                    <span className="inline-flex items-center gap-2 rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-600">
                      <activeSubject.icon className="h-3.5 w-3.5" /> {activeSubject.title}
                    </span>
                    <h3 className="mt-3 text-xl font-bold text-slate-900">
                      {activeSubject.title} support at every level
                    </h3>
                    <p className="mt-2 max-w-md text-sm leading-relaxed text-slate-600">
                      {activeSubject.blurb}
                    </p>
                    <ul className="mt-4 space-y-2">
                      {activeSubject.points.map((pt) => (
                        <li key={pt} className="flex items-center gap-2 text-sm text-slate-600">
                          <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
                          {pt}
                        </li>
                      ))}
                    </ul>
                    <Link
                      href={activeSubject.href}
                      onClick={() => setExploreOpen(false)}
                      className="mt-4 inline-block text-sm font-bold text-[#0B1C46] hover:underline"
                    >
                      Browse {activeSubject.title.toLowerCase()} resources →
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </header>
  );
}

export function SafetyBadge() {
  return (
    <span className="inline-flex items-center gap-1.5">
      <ShieldCheck className="h-3.5 w-3.5" /> Safeguarding first
    </span>
  );
}
