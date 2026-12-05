"use client";

import Link from "next/link";
import { useState } from "react";
import {
  AlignLeft,
  BookMarked,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  ClipboardList,
  Headphones,
  Info,
  Layers,
  MessageCircle,
  PenLine,
  ShieldCheck,
  X,
} from "lucide-react";
import { LinkButton } from "@/components/ui/core";
import { cn } from "@/lib/utils";

const ENGLISH_TRACKS = [
  {
    key: "Grammar",
    icon: BookOpen,
    blurb: "Parts of speech, verb tenses and subject–verb agreement, taught through short lessons and quick practice sets.",
    points: ["Verb tense drills", "Agreement and articles", "Common mistakes clinic"],
  },
  {
    key: "Sentence structure",
    icon: AlignLeft,
    blurb: "From simple sentences to compound and complex forms, with clauses, fragments and punctuation patterns.",
    points: ["Simple → compound → complex", "Clauses and fragments", "Punctuation patterns"],
  },
  {
    key: "Essay writing",
    icon: PenLine,
    blurb: "Thesis statements, paragraph structure and persuasive essays, with outline templates and peer review.",
    points: ["Thesis practice", "Paragraph and outline templates", "Persuasive essay checklists"],
  },
  {
    key: "Reading comprehension",
    icon: BookMarked,
    blurb: "Main idea, inference and text evidence, practiced with guided passages at every level.",
    points: ["Guided passages", "Main idea and inference", "Finding text evidence"],
  },
  {
    key: "Vocabulary",
    icon: Layers,
    blurb: "Word lists taught in context, with printable low-data flashcards and weekly review sets.",
    points: ["Context-based word lists", "Printable flashcards", "Weekly review sets"],
  },
  {
    key: "Real-world practice",
    icon: MessageCircle,
    blurb: "Everyday reading and writing: emails, messages, forms, applications and conversation practice.",
    points: ["Email and message writing", "Forms and applications", "Conversation practice"],
  },
  {
    key: "Pronunciation & speaking",
    icon: Headphones,
    blurb: "Audio guides for tricky English sounds, minimal pairs and read-aloud practice for class.",
    points: ["Sound guides with audio", "Minimal pairs practice", "Read-aloud recordings"],
  },
  {
    key: "Exam & homework help",
    icon: ClipboardList,
    blurb: "Homework walk-throughs and exam-style questions, matched to the class curriculum.",
    points: ["Homework walk-throughs", "Exam-style questions", "Curriculum-matched packs"],
  },
];

export function SiteHeader() {
  const [bannerOpen, setBannerOpen] = useState(true);
  const [exploreOpen, setExploreOpen] = useState(false);
  const [active, setActive] = useState(ENGLISH_TRACKS[0].key);
  const activeTrack =
    ENGLISH_TRACKS.find((t) => t.key === active) ?? ENGLISH_TRACKS[0];

  return (
    <header className="sticky top-0 z-40">
      {bannerOpen && (
        <div className="border-b border-[#e7e4da] bg-[#f4f3ee]">
          <div className="page-width flex items-center gap-3 py-2.5">
            <Info className="h-4 w-4 shrink-0 text-[#0B1C46]" />
            <p className="text-sm text-slate-700">
              Now in pilot: free English tutoring for students in Ethiopia and other African countries.{" "}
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

      <div className="border-b border-[#e7e4da] bg-[#FDFCF9]/75 backdrop-blur">
        <div className="page-width grid h-16 grid-cols-[1fr_auto_1fr] items-center">
          <div className="relative flex items-center">
            <button
              type="button"
              aria-expanded={exploreOpen}
              onClick={() => setExploreOpen((o) => !o)}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-[#f0eee7]",
                exploreOpen && "bg-[#f0eee7]",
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
              href="/how-it-works"
              className="hidden rounded-lg px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-[#f0eee7] sm:block"
            >
              How it works
            </Link>
            <Link
              href="/safety"
              className="hidden rounded-lg px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-[#f0eee7] sm:block"
            >
              Safety
            </Link>
            <Link
              href="/login"
              className="rounded-lg px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-[#f0eee7]"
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
            <div className="page-width">
              <div className="overflow-hidden rounded-2xl border border-[#e7e4da] bg-white/95 shadow-xl backdrop-blur">
                <div className="grid md:grid-cols-[300px_1fr]">
                  <div className="border-b border-slate-100 p-3 md:border-b-0 md:border-r">
                    <p className="px-4 pb-2 pt-1 text-xs font-bold uppercase tracking-wide text-slate-400">
                      English
                    </p>
                    {ENGLISH_TRACKS.map((t) => (
                      <button
                        key={t.key}
                        aria-pressed={active === t.key}
                        onClick={() => setActive(t.key)}
                        className={cn(
                          "flex w-full items-center justify-between rounded-xl px-4 py-2.5 text-left text-sm font-semibold text-slate-700",
                          active === t.key
                            ? "bg-[#eef2fd] text-[#0B1C46]"
                            : "hover:bg-slate-50",
                        )}
                      >
                        {t.key}
                        <ChevronRight className="h-4 w-4 text-slate-400" />
                      </button>
                    ))}
                  </div>
                  <div className="p-7">
                    <span className="inline-flex items-center gap-2 rounded-full bg-[#eef2fd] px-2.5 py-1 text-xs font-semibold text-[#2645a6]">
                      <activeTrack.icon className="h-3.5 w-3.5" /> {activeTrack.key}
                    </span>
                    <h3 className="mt-3 text-xl font-bold text-slate-900">
                      {activeTrack.key} — inside the English program
                    </h3>
                    <p className="mt-2 max-w-md text-sm leading-relaxed text-slate-600">
                      {activeTrack.blurb}
                    </p>
                    <ul className="mt-4 space-y-2">
                      {activeTrack.points.map((pt) => (
                        <li key={pt} className="flex items-center gap-2 text-sm text-slate-600">
                          <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
                          {pt}
                        </li>
                      ))}
                    </ul>
                    <Link
                      href="/resources?subject=English"
                      onClick={() => setExploreOpen(false)}
                      className="mt-4 inline-block text-sm font-bold text-[#0B1C46] hover:underline"
                    >
                      Browse English resources →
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
