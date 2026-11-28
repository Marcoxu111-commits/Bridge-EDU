import Link from "next/link";
import {
  ArrowRight,
  CalendarCheck,
  ClipboardList,
  GraduationCap,
  Heart,
  HeartHandshake,
  LineChart,
  MonitorPlay,
  ShieldCheck,
  UserCheck,
  Users,
  BookOpen,
  Sparkles,
  WifiOff,
  CheckCircle2,
  Scale,
} from "lucide-react";
import { LinkButton, Card, CardBody } from "@/components/ui/core";
import { SiteHeader } from "@/components/landing/site-header";
import { SiteFooter } from "@/components/landing/site-footer";
import { AudienceHero } from "@/components/landing/audience-hero";
import {
  LearningIllustration,
  ResultsIllustration,
} from "@/components/landing/illustrations";

export const metadata = {
  title: "Bridge EDU — free peer tutoring, reaching students globally",
};

const STATS = [
  {
    k: "26%",
    v: "of YRDSB students live in households under $50,000 a year",
  },
  {
    k: "116,000+",
    v: "students in the TDSB alone — about half — are in the same situation",
  },
  {
    k: "63%",
    v: "of Africa's population lacks reliable internet access, so low-data design is not optional",
  },
];

const FEATURES = [
  {
    icon: GraduationCap,
    title: "Student registration",
    text: "Grade, school, subjects, languages and connection quality — plus guardian consent, recorded at sign-up.",
  },
  {
    icon: ClipboardList,
    title: "Diagnostics",
    text: "Short math and English assessments per grade band. Wrong answers map to named skills, so tutoring targets real gaps.",
  },
  {
    icon: UserCheck,
    title: "Tutor matching",
    text: "Suggestions ranked by subject, grade level, language and real availability — with an urgency weighting for students who need it most.",
  },
  {
    icon: CalendarCheck,
    title: "Scheduling",
    text: "Tutors publish weekly windows with daily and weekly caps. Students book single or recurring sessions inside those windows.",
  },
  {
    icon: MonitorPlay,
    title: "Supervised classroom",
    text: "Private video rooms joined with short-lived tokens, platform-owned chat, an adult supervisor, and a report button in every session.",
  },
  {
    icon: BookOpen,
    title: "Resources",
    text: "Class-matched lesson packs, homework with turn-in, recordings, pronunciation guides and low-data flashcards.",
  },
  {
    icon: LineChart,
    title: "Progress & growth",
    text: "Delta growth compares each student's first and latest diagnostics. Attendance and participation are recorded per session.",
  },
  {
    icon: HeartHandshake,
    title: "Feedback",
    text: "Students rate the platform and each session. Tutors rate sessions too. Administrators read every submission.",
  },
  {
    icon: ShieldCheck,
    title: "Safeguarding",
    text: "Code of conduct, anonymous reporting, human review of every report, and suspension powers held by administrators.",
  },
];

const AI_POINTS = [
  "Scores the tutor teaching simulation on a 100-point rubric — Knowledge 20, Quality 40, Teaching 20, Organization 20",
  "Drafts lesson plans — objective, warm-up, steps, practice and check-for-understanding questions — that tutors edit and make their own",
  "Builds printable offline study packs: fill-in notes, flashcards and practice for homes without reliable internet",
  "Generates the post-session skill check and recommends what to do next",
  "Never decides eligibility, never reviews reports, and never replaces a human judgment call",
];

export default function LandingPage() {
  return (
    <div className="pearl-glaze min-h-screen">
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

      {/* the numbers behind the mission */}
      <section className="border-y border-[#e7e4da] bg-white py-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-sm font-bold text-slate-500">Why Bridge EDU exists</p>
              <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-slate-900">
                The numbers behind the need
              </h2>
            </div>
            <LinkButton href="/how-it-works" variant="outline" size="sm">
              How it works <ArrowRight className="h-3.5 w-3.5" />
            </LinkButton>
          </div>
          <div className="grid gap-5 sm:grid-cols-3">
            {STATS.map((s) => (
              <Card key={s.k}>
                <CardBody>
                  <p className="text-4xl font-extrabold text-[#0B1C46]">{s.k}</p>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">{s.v}</p>
                </CardBody>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* how it works */}
      <section className="py-20">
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
                {[
                  "Diagnostics before tutoring show exactly where each student stands",
                  "Tutors teach with editable AI lesson plans, reviewed by a person",
                  "Sessions are supervised, and every report is read by a human",
                ].map((p) => (
                  <li key={p} className="flex items-start gap-3">
                    <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" />
                    <span className="text-sm font-medium leading-relaxed text-slate-700">
                      {p}
                    </span>
                  </li>
                ))}
              </ul>
              <div className="mt-8">
                <LinkButton href="/how-it-works" variant="secondary">
                  Read the full walkthrough <ArrowRight className="h-4 w-4" />
                </LinkButton>
              </div>
            </div>
            <LearningIllustration />
          </div>
        </div>
      </section>

      {/* everything in the pilot */}
      <section className="bg-[#FCFAF5] py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-sm font-bold text-slate-500">The pilot platform</p>
            <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-slate-900">
              Nine features, one system
            </h2>
            <p className="mt-3 text-slate-600">
              Every part of the tutoring journey is covered — from the first
              diagnostic to the volunteer record a tutor takes to an
              application.
            </p>
          </div>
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
        </div>
      </section>

      {/* the AI's role */}
      <section className="py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="grid items-center gap-12 lg:grid-cols-2">
            <div className="order-2 lg:order-1">
              <Card className="rounded-3xl border-[#e7e4da] bg-white p-6 shadow-sm sm:p-8">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#eef2fd] px-3 py-1 text-xs font-bold text-[#2645a6]">
                  <Sparkles className="h-3.5 w-3.5" /> The AI&apos;s role
                </span>
                <h3 className="mt-4 text-xl font-bold text-slate-900">
                  Session score sheet — sample
                </h3>
                <div className="mt-4 grid grid-cols-2 gap-2">
                  {[
                    ["Knowledge", "18 / 20"],
                    ["Quality", "34 / 40"],
                    ["Teaching", "17 / 20"],
                    ["Organization", "16 / 20"],
                  ].map(([k, v]) => (
                    <div key={k} className="rounded-xl bg-slate-50 p-3">
                      <p className="text-xs font-semibold text-slate-500">{k}</p>
                      <p className="mt-0.5 text-lg font-extrabold text-slate-900">{v}</p>
                    </div>
                  ))}
                </div>
                <div className="mt-3 rounded-xl bg-[#0B1C46] px-4 py-3 text-white">
                  <p className="text-xs font-semibold text-white/70">Total</p>
                  <p className="text-2xl font-extrabold">85 / 100 · passed</p>
                </div>
                <ul className="mt-4 space-y-2 text-sm text-slate-600">
                  <li className="flex gap-2">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                    Explained with a good analogy that made the concept land
                  </li>
                  <li className="flex gap-2">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                    Great pace, and asked the learner to explain back
                  </li>
                </ul>
              </Card>
            </div>
            <div className="order-1 lg:order-2">
              <p className="text-sm font-bold text-slate-500">AI at Bridge EDU</p>
              <h2 className="mt-3 text-4xl font-extrabold leading-tight tracking-tight text-slate-900">
                An assistant to the tutor. <em className="text-[#0B1C46]">Never a replacement.</em>
              </h2>
              <p className="mt-5 max-w-xl text-lg leading-relaxed text-slate-600">
                AI supports the people doing the work — it does not run the
                program. Eligibility, discipline and safeguarding decisions
                always belong to human administrators.
              </p>
              <ul className="mt-7 space-y-3.5">
                {AI_POINTS.map((p) => (
                  <li key={p} className="flex items-start gap-3">
                    <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" />
                    <span className="text-sm font-medium leading-relaxed text-slate-700">
                      {p}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* learner results */}
      <section className="bg-[#F4F2EA] py-20">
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
                {[
                  "A diagnostic before and after each tutoring cycle measures growth",
                  "Volunteer hours and session attendance are tracked automatically",
                  "Students and tutors can see progress after every session",
                ].map((p) => (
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
                <LinkButton href="/impact" variant="outline" size="lg">
                  See impact tracking
                </LinkButton>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* offline & equity */}
      <section className="py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="grid gap-5 sm:grid-cols-2">
            <Card>
              <CardBody>
                <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
                  <WifiOff className="h-5 w-5" />
                </span>
                <h3 className="mt-4 font-bold text-slate-900">
                  Built for unreliable internet
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">
                  Resources carry a low-data badge and size estimate. After each
                  session, students can download a printable study pack — fill-in
                  notes, flashcards and practice — that works completely offline.
                </p>
                <Link
                  href="/how-it-works#offline"
                  className="mt-3 inline-block text-sm font-bold text-[#0B1C46] hover:underline"
                >
                  How offline packages work →
                </Link>
              </CardBody>
            </Card>
            <Card>
              <CardBody>
                <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
                  <Scale className="h-5 w-5" />
                </span>
                <h3 className="mt-4 font-bold text-slate-900">
                  Matching without bias
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">
                  Tutor matching uses subject needs, grade level, language,
                  availability and learning goals. Household income, school
                  background and geography are never used to pick favorites —
                  urgency support comes from regional funding factors, not from
                  who signs up first.
                </p>
                <Link
                  href="/how-it-works#matching"
                  className="mt-3 inline-block text-sm font-bold text-[#0B1C46] hover:underline"
                >
                  How matching works →
                </Link>
              </CardBody>
            </Card>
          </div>
        </div>
      </section>

      {/* safety */}
      <section className="bg-[#FCFAF5] py-20">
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
                  &ldquo;Bridge EDU connects students in low-income and
                  under-resourced communities with trained peer tutors for
                  specific learning gaps — with people, not algorithms, making
                  safety and eligibility decisions.&rdquo;
                </p>
                <p className="mt-4 text-sm text-slate-500">— the Bridge EDU team</p>
              </CardBody>
            </Card>
          </div>
        </div>
      </section>

      <SiteFooter />
    </div>
  );
}
