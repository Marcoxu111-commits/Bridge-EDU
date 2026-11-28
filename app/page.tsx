import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  CalendarCheck,
  GraduationCap,
  Heart,
  LineChart,
  MonitorPlay,
  ShieldCheck,
  Sparkles,
  Users,
} from "lucide-react";
import { LinkButton } from "@/components/ui/core";

const FEATURES = [
  {
    icon: GraduationCap,
    title: "Registration that respects students",
    text: "Sign up in minutes: grade, school, subjects you need help with, languages you speak, and a guardian consent step built in.",
  },
  {
    icon: Sparkles,
    title: "Universal diagnostics",
    text: "A short math and English diagnostic finds your exact knowledge gaps — so sessions target what you actually need, not a generic curriculum.",
  },
  {
    icon: CalendarCheck,
    title: "Scheduling that fits real life",
    text: "Pick a tutor, see their real openings, and book recurring weekly sessions in a couple of clicks.",
  },
  {
    icon: MonitorPlay,
    title: "Supervised virtual classroom",
    text: "Video, chat, and lesson tools in one place — with an adult supervisor and a one-tap report button on every session.",
  },
  {
    icon: BookOpen,
    title: "Resources matched to your class",
    text: "Lesson packs, homework, recordings, pronunciation guides and class notes, organized by class like 'Ethiopia Curriculum — Level 4 English'.",
  },
  {
    icon: LineChart,
    title: "Growth you can measure",
    text: "Compare your first diagnostic to your latest one. Students see their delta growth; tutors see the impact of their volunteer hours.",
  },
];

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-white">
      <header className="sticky top-0 z-40 border-b border-slate-100 bg-white/80 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4">
          <Link href="/" className="flex items-center gap-2">
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-indigo-600 font-extrabold text-white">
              B
            </span>
            <span className="text-lg font-extrabold tracking-tight">
              Bridge EDU
            </span>
          </Link>
          <nav className="flex items-center gap-1.5 text-sm font-semibold text-slate-600">
            <a
              href="#features"
              className="hidden rounded-lg px-3 py-2 hover:bg-slate-100 sm:block"
            >
              Features
            </a>
            <Link
              href="/safety"
              className="hidden rounded-lg px-3 py-2 hover:bg-slate-100 sm:block"
            >
              Safety
            </Link>
            <Link
              href="/login"
              className="rounded-lg px-3 py-2 hover:bg-slate-100"
            >
              Sign in
            </Link>
            <LinkButton href="/register/student" size="sm">
              Get started
            </LinkButton>
          </nav>
        </div>
      </header>

      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-indigo-50/80 via-white to-white" />
        <svg
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 h-full w-full"
          viewBox="0 0 1440 780"
          preserveAspectRatio="xMidYMid slice"
        >
          {/* topographic contour cluster — upper right */}
          <g className="topo-pulse" fill="none" stroke="#0B1C46" strokeLinecap="round">
            <ellipse cx="1180" cy="80" rx="580" ry="340" strokeWidth="1.1" strokeOpacity="0.08" transform="rotate(-9 1180 80)" />
            <ellipse cx="1190" cy="88" rx="505" ry="285" strokeWidth="1.1" strokeOpacity="0.10" transform="rotate(-7 1190 88)" />
            <ellipse cx="1200" cy="96" rx="430" ry="232" strokeWidth="1.1" strokeOpacity="0.12" transform="rotate(-5 1200 96)" />
            <ellipse cx="1210" cy="104" rx="356" ry="184" strokeWidth="1.1" strokeOpacity="0.13" transform="rotate(-3 1210 104)" />
            <ellipse cx="1220" cy="112" rx="284" ry="140" strokeWidth="1.1" strokeOpacity="0.15" transform="rotate(-1 1220 112)" />
            <ellipse cx="1230" cy="120" rx="214" ry="102" strokeWidth="1.1" strokeOpacity="0.17" transform="rotate(1 1230 120)" />
            <ellipse cx="1240" cy="128" rx="148" ry="68" strokeWidth="1.1" strokeOpacity="0.19" transform="rotate(3 1240 128)" />
            <ellipse cx="1248" cy="136" rx="88" ry="40" strokeWidth="1.1" strokeOpacity="0.21" transform="rotate(5 1248 136)" />
          </g>
          {/* topographic contour cluster — lower left */}
          <g className="topo-pulse-alt" fill="none" stroke="#0B1C46" strokeLinecap="round">
            <ellipse cx="130" cy="700" rx="520" ry="280" strokeWidth="1.1" strokeOpacity="0.08" transform="rotate(7 130 700)" />
            <ellipse cx="140" cy="692" rx="446" ry="232" strokeWidth="1.1" strokeOpacity="0.10" transform="rotate(5 140 692)" />
            <ellipse cx="150" cy="684" rx="372" ry="188" strokeWidth="1.1" strokeOpacity="0.12" transform="rotate(3 150 684)" />
            <ellipse cx="160" cy="676" rx="300" ry="148" strokeWidth="1.1" strokeOpacity="0.14" transform="rotate(1 160 676)" />
            <ellipse cx="170" cy="668" rx="230" ry="112" strokeWidth="1.1" strokeOpacity="0.16" transform="rotate(-1 170 668)" />
            <ellipse cx="180" cy="660" rx="162" ry="78" strokeWidth="1.1" strokeOpacity="0.18" transform="rotate(-3 180 660)" />
            <ellipse cx="188" cy="652" rx="98" ry="46" strokeWidth="1.1" strokeOpacity="0.20" transform="rotate(-5 188 652)" />
          </g>
        </svg>
        <div className="relative mx-auto max-w-6xl px-4 pb-20 pt-16 text-center sm:pt-24">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-indigo-200 bg-white px-3 py-1 text-xs font-bold text-indigo-700 shadow-sm">
            <Sparkles className="h-3.5 w-3.5" /> Built with students, for the Bridge EDU pilot
          </span>
          <h1 className="mx-auto mt-6 max-w-3xl text-4xl font-extrabold leading-tight tracking-tight text-slate-900 sm:text-6xl">
            Free peer tutoring that{" "}
            <span className="bg-gradient-to-r from-indigo-600 to-violet-500 bg-clip-text text-transparent">
              actually reaches students
            </span>
          </h1>
          <p className="mx-auto mt-5 max-w-2xl text-lg leading-relaxed text-slate-600">
            Bridge EDU connects students in low-income and under-resourced
            communities with trained volunteer peer tutors. AI helps tutors
            prepare.
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <LinkButton href="/register/student" size="lg">
              I need a tutor <ArrowRight className="h-4 w-4" />
            </LinkButton>
            <LinkButton href="/register/tutor" variant="outline" size="lg">
              I want to volunteer
            </LinkButton>
          </div>
          <div className="mx-auto mt-12 grid max-w-3xl grid-cols-1 gap-4 sm:grid-cols-3">
            {[
              { k: "26%", v: "of YRDSB students live in households under $50,000" },
              { k: "$0", v: "cost for students — tutors are trained volunteers" },
              { k: "Growth", v: "measure how far you come, from your first diagnostic onward" },
            ].map((s) => (
              <div
                key={s.k}
                className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
              >
                <p className="text-3xl font-extrabold text-indigo-600">{s.k}</p>
                <p className="mt-1 text-xs leading-relaxed text-slate-500">{s.v}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="features" className="mx-auto max-w-6xl px-4 py-16">
        <h2 className="text-center text-3xl font-extrabold tracking-tight">
          Everything a pilot needs, in one place
        </h2>
        <p className="mx-auto mt-3 max-w-xl text-center text-slate-600">
          Nine core features, designed to be beginner-friendly for students who
          have never used a tutoring platform before.
        </p>
        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map((f) => (
            <div
              key={f.title}
              className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition-shadow hover:shadow-md"
            >
              <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                <f.icon className="h-5 w-5" />
              </span>
              <h3 className="mt-4 font-bold text-slate-900">{f.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">{f.text}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="bg-slate-50 py-16">
        <div className="mx-auto max-w-6xl px-4">
          <div className="grid items-center gap-10 lg:grid-cols-2">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-white px-3 py-1 text-xs font-bold text-emerald-700">
                <ShieldCheck className="h-3.5 w-3.5" /> Safeguarding first
              </span>
              <h2 className="mt-4 text-3xl font-extrabold tracking-tight">
                Built for kids, so safety is not optional
              </h2>
              <ul className="mt-6 space-y-4 text-sm leading-relaxed text-slate-600">
                <li className="flex gap-3">
                  <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" />
                  <span>
                    <strong className="text-slate-900">Tutors are verified.</strong>{" "}
                    Every tutor passes an AI teaching simulation and is approved
                    by a human administrator before they can teach.
                  </span>
                </li>
                <li className="flex gap-3">
                  <Users className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" />
                  <span>
                    <strong className="text-slate-900">Adults stay present.</strong>{" "}
                    Group classes have an assigned adult supervisor, and admins
                    can review session chat logs if anything is reported.
                  </span>
                </li>
                <li className="flex gap-3">
                  <Heart className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" />
                  <span>
                    <strong className="text-slate-900">Reporting is one tap away.</strong>{" "}
                    A report button lives inside every session — students can
                    report anonymously, and every report is reviewed by a person.
                  </span>
                </li>
                <li className="flex gap-3">
                  <BookOpen className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" />
                  <span>
                    <strong className="text-slate-900">Data is minimal and explained.</strong>{" "}
                    We collect only what tutoring needs, we show you what we
                    store, and guardian consent is part of registration.
                  </span>
                </li>
              </ul>
              <div className="mt-7">
                <LinkButton href="/safety" variant="secondary">
                  Read our safety & privacy promise
                </LinkButton>
              </div>
            </div>
            <div className="rounded-3xl border border-slate-200 bg-white p-8 shadow-sm">
              <p className="text-sm font-bold uppercase tracking-wide text-slate-400">
                Our mission
              </p>
              <p className="mt-3 text-xl font-semibold leading-relaxed text-slate-800">
                &ldquo;Bridge is not just a platform to find a tutor — it is a
                program that builds skills, creates safe and structured academic
                support, and connects AI support with real human connection for
                students who have fewer opportunities.&rdquo;
              </p>
              <p className="mt-4 text-sm text-slate-500">
                — the Bridge EDU team
              </p>
            </div>
          </div>
        </div>
      </section>

      <footer className="border-t border-slate-100 py-10">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 text-sm text-slate-500">
          <p>© {new Date().getFullYear()} Bridge EDU. A student-led pilot.</p>
          <div className="flex gap-4 font-semibold">
            <Link href="/safety" className="hover:text-slate-800">
              Safety
            </Link>
            <Link href="/report" className="hover:text-slate-800">
              Report a concern
            </Link>
            <Link href="/login" className="hover:text-slate-800">
              Sign in
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
