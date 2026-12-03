import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  ClipboardList,
  CalendarCheck,
  MonitorPlay,
  Sparkles,
  WifiOff,
  UserCheck,
  Shuffle,
  Gauge,
} from "lucide-react";
import { LinkButton, Card, CardBody, Badge } from "@/components/ui/core";
import { SiteHeader } from "@/components/landing/site-header";
import { SiteFooter } from "@/components/landing/site-footer";

export const metadata = {
  title: "How it works — Bridge EDU",
};

const STEPS = [
  {
    icon: ClipboardList,
    title: "Register and consent",
    text: "A student signs up with their grade, school, subjects, languages and connection quality. Because many students are minors, guardian consent is recorded as part of registration — participation, data, safeguarding and optional recording are all explained in plain language.",
  },
  {
    icon: Gauge,
    title: "Take a diagnostic",
    text: "A short math or English assessment, matched to the student's grade band, identifies exactly which skills need work. The results are private to the student, their tutor and administrators — wrong answers are the point, not a grade.",
  },
  {
    icon: UserCheck,
    title: "Get matched",
    text: "Bridge EDU suggests two to three trained volunteer tutors based on subject, grade level, language and real availability. Students always choose who they work with — the system suggests, the student decides.",
  },
  {
    icon: CalendarCheck,
    title: "Book and meet",
    text: "Sessions are booked inside the tutor's published availability windows, as one-offs or recurring weekly series. Each session opens in a private, supervised online classroom with video, chat and a report button.",
  },
  {
    icon: Sparkles,
    title: "Follow up and measure",
    text: "After the session, both sides leave structured feedback. The student gets an optional skill check and a downloadable offline study pack. Retaking the diagnostic later shows exactly how much they have grown.",
  },
];

const MATCH_POINTS = [
  "Requests are ranked by academic need and a regional funding factor — not by who signs up first",
  "Tutors publish weekly availability windows with daily and weekly time caps, so volunteering never takes over their schedule",
  "Eligible tutors must be approved, cover the subject, fit the grade level, and have real open time",
  "When several tutors qualify, selection is randomized so no one is favored for responding fastest",
];

export default function HowItWorksPage() {
  return (
    <div className="min-h-screen">
      <SiteHeader />
      <main>

        <section className="page-width editorial-intro">
          <p className="text-sm font-bold text-slate-500">How it works</p>
          <h1 className="mt-3 text-[#0b1c46]">
            From learning gap to measurable growth.
          </h1>
          <p className="mt-4 max-w-[62ch] text-lg leading-relaxed text-slate-600">
            Bridge EDU runs on five steps and one principle: technology prepares
            and measures, while people teach, choose and decide.
          </p>
        </section>

        {/* student journey */}
        <section className="page-width py-10">
          <div className="grid gap-4 md:grid-cols-2">
            {STEPS.map((s, i) => (
              <Card key={s.title}>
                <CardBody className="flex items-start gap-4">
                  <div className="shrink-0">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#0B1C46] text-sm font-extrabold text-white">
                      {i + 1}
                    </span>
                  </div>
                  <div>
                    <h2 className="text-lg font-bold text-slate-900">{s.title}</h2>
                    <p className="mt-1.5 text-sm leading-relaxed text-slate-600">{s.text}</p>
                  </div>
                </CardBody>
              </Card>
            ))}
          </div>
        </section>

        {/* matching engine */}
        <section id="matching" className="border-y border-[#e7e4da] bg-white py-10">
          <div className="page-width">
            <div className="grid items-center gap-10 lg:grid-cols-2">
              <div>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#eef2fd] px-3 py-1 text-xs font-bold text-[#2645a6]">
                  <Shuffle className="h-3.5 w-3.5" /> The matching engine
                </span>
                <h2 className="mt-4 text-3xl font-extrabold tracking-tight text-slate-900">
                  Fair by design, not first-come-first-served.
                </h2>
                <p className="mt-4 text-sm leading-relaxed text-slate-600">
                  Tutoring capacity is scarce, so Bridge EDU does not hand it to
                  whoever clicks fastest. Each matching run weighs academic need,
                  checks real availability, and selects randomly among equally
                  qualified tutors.
                </p>
                <ul className="mt-6 space-y-3">
                  {MATCH_POINTS.map((p) => (
                    <li key={p} className="flex items-start gap-3">
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                      <span className="text-sm leading-relaxed text-slate-700">{p}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <Card>
                <CardBody>
                  <p className="text-xs font-bold uppercase tracking-wide text-slate-400">
                    Worked example
                  </p>
                  <div className="mt-4 space-y-3 text-sm text-slate-600">
                    <p>
                      <strong className="text-slate-900">Amina</strong> needs
                      English, reads below level, and lives in a region with a
                      high funding need — her request is ranked with extra
                      urgency.
                    </p>
                    <p>
                      Two approved tutors teach English, speak a language she
                      uses, and are free Tuesday afternoon. Both are qualified.
                    </p>
                    <p>
                      The engine draws randomly between them, books the session
                      inside the tutor&apos;s published window, and notifies the
                      tutor — with the lesson-planning assistant ready before the
                      session starts.
                    </p>
                  </div>
                </CardBody>
              </Card>
            </div>
          </div>
        </section>

        {/* the AI's role */}
        <section id="ai" className="py-10">
          <div className="page-width">
            <div className="mx-auto max-w-2xl text-center">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#eef2fd] px-3 py-1 text-xs font-bold text-[#2645a6]">
                <Sparkles className="h-3.5 w-3.5" /> Where AI helps
              </span>
              <h2 className="mt-4 text-3xl font-extrabold tracking-tight text-slate-900">
                Before, during and after every session
              </h2>
            </div>
            <div className="mt-10 grid gap-5 md:grid-cols-3">
              <Card>
                <CardBody>
                  <Badge tone="sky">Before</Badge>
                  <h3 className="mt-3 font-bold text-slate-900">Preparation</h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">
                    The AI drafts an editable lesson plan — objective, warm-up,
                    worked examples, practice and check-for-understanding
                    questions — tuned to the topic and grade. Tutors adapt it;
                    students benefit from consistent structure.
                  </p>
                </CardBody>
              </Card>
              <Card>
                <CardBody>
                  <Badge tone="sky">During</Badge>
                  <h3 className="mt-3 font-bold text-slate-900">Teaching assistant</h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">
                    In the background, the AI can suggest explanations, generate
                    visuals and flag technical mistakes for the tutor — quietly,
                    and never instead of the human relationship at the center of
                    the session.
                  </p>
                </CardBody>
              </Card>
              <Card>
                <CardBody>
                  <Badge tone="sky">After</Badge>
                  <h3 className="mt-3 font-bold text-slate-900">Follow-up</h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">
                    A short skill check measures what landed. The AI compiles a
                    printable study pack — fill-in notes, flashcards, practice —
                    and suggests the next step for both student and tutor.
                  </p>
                </CardBody>
              </Card>
            </div>
            <div className="mt-8 rounded-2xl border border-[#e7e4da] bg-white px-6 py-5 text-sm leading-relaxed text-slate-600">
              <strong className="text-slate-900">What AI never does:</strong> it
              never approves or suspends tutors, never reviews safeguarding
              reports, never writes to a student without a human in the loop, and
              never sees more lesson context than it needs. Keys and AI calls stay
              on the server, and every eligibility or discipline decision is made
              by a person.
            </div>
          </div>
        </section>

        {/* offline */}
        <section id="offline" className="border-y border-[#e7e4da] bg-white py-10">
          <div className="page-width">
            <div className="grid items-center gap-10 lg:grid-cols-2">
              <div>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-3 py-1 text-xs font-bold text-amber-700">
                  <WifiOff className="h-3.5 w-3.5" /> Low-data by design
                </span>
                <h2 className="mt-4 text-3xl font-extrabold tracking-tight text-slate-900">
                  Tutoring that survives a bad connection.
                </h2>
                <p className="mt-4 max-w-xl text-sm leading-relaxed text-slate-600">
                  Many of the students Bridge EDU serves do not have reliable
                  internet. So the platform is built around it: resources carry
                  low-data badges and size estimates, diagnostics are short
                  multiple-choice forms that grade instantly, and every session
                  can produce a printable, downloadable study pack that works
                  completely offline.
                </p>
              </div>
              <Card>
                <CardBody>
                  <p className="text-xs font-bold uppercase tracking-wide text-slate-400">
                    Inside a study pack
                  </p>
                  <ul className="mt-4 space-y-2.5 text-sm text-slate-600">
                    <li className="flex gap-2">
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                      A one-paragraph summary of the session
                    </li>
                    <li className="flex gap-2">
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                      Fill-in-the-blank notes for active recall
                    </li>
                    <li className="flex gap-2">
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                      Flashcards — front and back, printable
                    </li>
                    <li className="flex gap-2">
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                      Practice questions and next steps
                    </li>
                  </ul>
                  <MonitorPlay className="mt-6 h-8 w-8 text-slate-200" />
                </CardBody>
              </Card>
            </div>
          </div>
        </section>

        {/* CTA */}
        <section className="py-10">
          <div className="page-width text-center">
            <h2 className="text-3xl font-extrabold tracking-tight text-slate-900">
              Ready to start?
            </h2>
            <p className="mx-auto mt-3 max-w-xl text-slate-600">
              Registration takes a few minutes, and the first diagnostic tells us
              everything we need to help.
            </p>
            <div className="mt-7 flex flex-wrap justify-center gap-3">
              <LinkButton href="/register/student" size="lg">
                Register as a student <ArrowRight className="h-4 w-4" />
              </LinkButton>
              <LinkButton href="/register/tutor" variant="outline" size="lg">
                Volunteer as a tutor
              </LinkButton>
            </div>
            <p className="mt-5 text-xs text-slate-400">
              Questions first?{" "}
              <Link href="/for-families" className="font-semibold text-[#0B1C46] hover:underline">
                Read the family guide
              </Link>{" "}
              or{" "}
              <Link href="/for-tutors" className="font-semibold text-[#0B1C46] hover:underline">
                the tutor program
              </Link>
              .
            </p>
          </div>
        </section>

      </main>
      <SiteFooter />
    </div>
  );
}

