import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Heart,
  ShieldCheck,
  Users,
} from "lucide-react";
import { LinkButton, Card, CardBody } from "@/components/ui/core";
import { SiteHeader } from "@/components/landing/site-header";
import { AudienceHero } from "@/components/landing/audience-hero";
import {
  LearningIllustration,
  ResultsIllustration,
} from "@/components/landing/illustrations";

export const metadata = {
  title: "Bridge EDU — free peer tutoring, reaching students globally",
};

const HOW_POINTS = [
  "Diagnostics before tutoring show exactly where each student stands",
  "Tutors teach with editable AI lesson plans, reviewed by a person",
  "Sessions are supervised, and every report is read by a human",
];

const RESULTS_POINTS = [
  "A diagnostic before and after each tutoring cycle measures growth",
  "Volunteer hours and session attendance are tracked automatically",
  "Students and tutors can see progress after every session",
];

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-[#F7F2E7]">
      <SiteHeader />

      {/* hero with audience tabs + product panels */}
      <section className="relative overflow-hidden">
        <svg
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 h-full w-full"
          viewBox="0 0 1440 820"
          preserveAspectRatio="xMidYMid slice"
        >
          <g className="topo-pulse" fill="none" stroke="#0B1C46" strokeLinecap="round">
            <ellipse cx="1180" cy="60" rx="600" ry="330" strokeWidth="1.1" strokeOpacity="0.08" transform="rotate(-9 1180 60)" />
            <ellipse cx="1190" cy="68" rx="520" ry="278" strokeWidth="1.1" strokeOpacity="0.10" transform="rotate(-7 1190 68)" />
            <ellipse cx="1200" cy="76" rx="440" ry="228" strokeWidth="1.1" strokeOpacity="0.12" transform="rotate(-5 1200 76)" />
            <ellipse cx="1210" cy="84" rx="362" ry="180" strokeWidth="1.1" strokeOpacity="0.14" transform="rotate(-3 1210 84)" />
            <ellipse cx="1220" cy="92" rx="286" ry="136" strokeWidth="1.1" strokeOpacity="0.16" transform="rotate(-1 1220 92)" />
            <ellipse cx="1230" cy="100" rx="212" ry="98" strokeWidth="1.1" strokeOpacity="0.18" transform="rotate(1 1230 100)" />
          </g>
          <g className="topo-pulse-alt" fill="none" stroke="#0B1C46" strokeLinecap="round">
            <ellipse cx="120" cy="760" rx="540" ry="260" strokeWidth="1.1" strokeOpacity="0.08" transform="rotate(7 120 760)" />
            <ellipse cx="130" cy="752" rx="452" ry="214" strokeWidth="1.1" strokeOpacity="0.10" transform="rotate(5 130 752)" />
            <ellipse cx="140" cy="744" rx="372" ry="172" strokeWidth="1.1" strokeOpacity="0.12" transform="rotate(3 140 744)" />
            <ellipse cx="150" cy="736" rx="296" ry="134" strokeWidth="1.1" strokeOpacity="0.14" transform="rotate(1 150 736)" />
            <ellipse cx="160" cy="728" rx="222" ry="100" strokeWidth="1.1" strokeOpacity="0.16" transform="rotate(-1 160 728)" />
          </g>
        </svg>
        <div className="relative">
          <AudienceHero />
        </div>
      </section>

      {/* how it works */}
      <section className="bg-[#FCFAF5] py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="grid items-center gap-12 lg:grid-cols-2">
            <div>
              <p className="text-sm font-bold text-slate-500">How Bridge EDU works</p>
              <h2 className="mt-3 text-4xl font-extrabold leading-tight tracking-tight text-slate-900">
                Real progress starts with <em className="text-[#0B1C46]">the right support.</em>
              </h2>
              <p className="mt-5 max-w-xl text-lg leading-relaxed text-slate-600">
                Students learn when someone patient meets them at their level.
                Bridge EDU pairs each student with a trained volunteer tutor for
                the exact topic they bring, and gives the tutor professional
                tools to teach well.
              </p>
              <ul className="mt-7 space-y-4">
                {HOW_POINTS.map((p) => (
                  <li key={p} className="flex items-start gap-3">
                    <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" />
                    <span className="text-sm font-medium leading-relaxed text-slate-700">
                      {p}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
            <LearningIllustration />
          </div>
        </div>
      </section>

      {/* learner results */}
      <section className="bg-[#EFE9DA] py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="grid items-center gap-12 lg:grid-cols-2">
            <ResultsIllustration />
            <div>
              <p className="text-sm font-bold text-slate-500">Learner results</p>
              <h2 className="mt-3 text-4xl font-extrabold leading-tight tracking-tight text-slate-900">
                Every session adds up.
              </h2>
              <p className="mt-5 max-w-xl text-lg leading-relaxed text-slate-600">
                Each diagnostic builds on the last, so students close one gap at
                a time and families can see the difference tutoring makes.
              </p>
              <ul className="mt-7 space-y-4">
                {RESULTS_POINTS.map((p) => (
                  <li key={p} className="flex items-start gap-3">
                    <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" />
                    <span className="text-sm font-medium leading-relaxed text-slate-700">
                      {p}
                    </span>
                  </li>
                ))}
              </ul>
              <div className="mt-8 flex flex-wrap gap-3">
                <LinkButton href="/register/student" size="lg">
                  Register free <ArrowRight className="h-4 w-4" />
                </LinkButton>
                <LinkButton href="/register/tutor" variant="outline" size="lg">
                  Volunteer as a tutor
                </LinkButton>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* safety */}
      <section className="py-20">
        <div className="mx-auto max-w-6xl px-4">
          <div className="grid items-center gap-10 lg:grid-cols-2">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-white px-3 py-1 text-xs font-bold text-emerald-700">
                <ShieldCheck className="h-3.5 w-3.5" /> Safeguarding first
              </span>
              <h2 className="mt-4 text-3xl font-extrabold tracking-tight">
                Safety, built in from the start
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
                    <strong className="text-slate-900">Reporting is always available.</strong>{" "}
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
            <Card className="rounded-3xl p-8 shadow-sm">
              <CardBody>
                <p className="text-sm font-bold uppercase tracking-wide text-slate-400">
                  Our mission
                </p>
                <p className="mt-3 text-xl font-semibold leading-relaxed text-slate-800">
                  &ldquo;Bridge EDU is a program that builds skills and provides
                  safe, structured academic support for students with fewer
                  opportunities — pairing real human tutoring with thoughtful AI
                  assistance.&rdquo;
                </p>
                <p className="mt-4 text-sm text-slate-500">— the Bridge EDU team</p>
              </CardBody>
            </Card>
          </div>
        </div>
      </section>

      <footer className="border-t border-[#e5dfcd] py-10">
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
