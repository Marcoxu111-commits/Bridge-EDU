import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  Clock,
  LineChart,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { LinkButton, Card, CardBody, Badge } from "@/components/ui/core";
import { SiteHeader } from "@/components/landing/site-header";
import { SiteFooter } from "@/components/landing/site-footer";

export const metadata = {
  title: "For tutors — Bridge EDU",
};

const PATH = [
  {
    title: "Register",
    text: "Share your school, grade, the subjects you teach and the grades you want to teach. It takes a few minutes.",
  },
  {
    title: "Pass the teaching simulation",
    text: "The AI plays a struggling student — shy, confused, or facing a language barrier — and you teach. It scores you on a 100-point rubric and gives specific feedback. Retake it as many times as you like.",
  },
  {
    title: "Get approved",
    text: "A human administrator reviews your profile and simulation score before you can accept students. Approval is never automatic.",
  },
  {
    title: "Set availability and teach",
    text: "Publish your weekly windows with daily and weekly caps so volunteering fits your life. Students book inside them, and every session runs in a supervised classroom.",
  },
];

const RUBRIC = [
  {
    name: "Knowledge",
    max: 20,
    what: "Content accuracy, subject depth, attention to detail",
  },
  {
    name: "Quality",
    max: 40,
    what: "Fluency, pacing, and how clearly ideas land for the student",
  },
  {
    name: "Teaching",
    max: 20,
    what: "Checking for understanding, adapting to the learner, patience and encouragement",
  },
  {
    name: "Organization",
    max: 20,
    what: "A clear plan, punctual sessions, reliable scheduling",
  },
];

const BENEFITS = [
  {
    icon: Clock,
    title: "Volunteer hours, tracked for you",
    text: "Completed sessions turn into a running record of hours, students helped and sessions taught — a page you can print for co-op, scholarship and university applications.",
  },
  {
    icon: LineChart,
    title: "See your impact in numbers",
    text: "Student diagnostics before and after your sessions show the growth you contributed, per subject and over time.",
  },
  {
    icon: Sparkles,
    title: "A professional toolkit",
    text: "AI drafts your lesson plan — objective, warm-up, practice, checks — you edit it. After each session you get strengths to keep and specific improvements to try.",
  },
  {
    icon: ShieldCheck,
    title: "Support, not exposure",
    text: "Supervised classrooms, clear conduct standards, and administrators who review anything that gets reported. You are never teaching alone.",
  },
];

export default function ForTutorsPage() {
  return (
    <div className="min-h-screen">
      <SiteHeader />
      <main>

        <section className="page-width editorial-intro">
          <p className="text-sm font-bold text-slate-500">For tutors</p>
          <h1 className="mt-3 text-[#0b1c46]">
            Volunteer an hour. Build skills that last.
          </h1>
          <p className="mt-4 max-w-[62ch] text-lg leading-relaxed text-slate-600">
            Tutoring on Bridge EDU is real teaching experience — planning,
            communication, leadership and problem-solving — with none of the
            commitment of a co-op placement, and all of it recorded for your
            future applications.
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            <LinkButton href="/register/tutor" size="lg">
              Volunteer as a tutor <ArrowRight className="h-4 w-4" />
            </LinkButton>
            <LinkButton href="/how-it-works" variant="outline" size="lg">
              See how the platform works
            </LinkButton>
          </div>
        </section>

        {/* path */}
        <section className="page-width py-10">
          <h2 className="text-2xl font-extrabold tracking-tight text-slate-900">
            The path to teaching
          </h2>
          <div className="mt-6 grid gap-4 md:grid-cols-2">
            {PATH.map((s, i) => (
              <Card key={s.title}>
                <CardBody className="flex gap-4">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#0B1C46] text-sm font-extrabold text-white">
                    {i + 1}
                  </span>
                  <div>
                    <h3 className="font-bold text-slate-900">{s.title}</h3>
                    <p className="mt-1 text-sm leading-relaxed text-slate-600">{s.text}</p>
                  </div>
                </CardBody>
              </Card>
            ))}
          </div>
        </section>

        {/* rubric */}
        <section id="rubric" className="border-y border-[#e7e4da] bg-white py-10">
          <div className="page-width">
            <div className="grid items-start gap-10 lg:grid-cols-2">
              <div>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#eef2fd] px-3 py-1 text-xs font-bold text-[#2645a6]">
                  <Sparkles className="h-3.5 w-3.5" /> The rubric
                </span>
                <h2 className="mt-4 text-3xl font-extrabold tracking-tight text-slate-900">
                  How tutors are scored
                </h2>
                <p className="mt-4 text-sm leading-relaxed text-slate-600">
                  The teaching simulation is scored out of 100 across four
                  weighted categories. The AI produces the score and written
                  feedback; a human administrator makes the final approval
                  decision. Your certification score is recorded once and is never
                  silently changed by later sessions.
                </p>
                <p className="mt-4 text-sm leading-relaxed text-slate-600">
                  After approval, live sessions are still supported: chat is
                  reviewable for safety, administrators can drop in on group
                  classes, and repeated no-shows or conduct issues can lead to
                  suspension.
                </p>
              </div>
              <Card>
                <CardBody>
                  <div className="space-y-4">
                    {RUBRIC.map((r) => (
                      <div key={r.name}>
                        <div className="flex items-center justify-between">
                          <p className="text-sm font-bold text-slate-900">{r.name}</p>
                          <Badge tone="sky">{r.max} points</Badge>
                        </div>
                        <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-slate-100">
                          <div
                            className="h-full rounded-full bg-[#4169E1]"
                            style={{ width: `${(r.max / 40) * 100}%` }}
                          />
                        </div>
                        <p className="mt-1 text-xs text-slate-500">{r.what}</p>
                      </div>
                    ))}
                  </div>
                  <div className="mt-5 rounded-xl bg-[#0B1C46] px-4 py-3 text-white">
                    <p className="text-xs font-semibold text-white/70">Total</p>
                    <p className="text-xl font-extrabold">100 points · pass mark set by the team</p>
                  </div>
                </CardBody>
              </Card>
            </div>
          </div>
        </section>

        {/* benefits */}
        <section className="py-10">
          <div className="page-width">
            <h2 className="text-3xl font-extrabold tracking-tight text-slate-900">
              What you get out of it
            </h2>
            <div className="mt-8 grid gap-5 sm:grid-cols-2">
              {BENEFITS.map((b) => (
                <Card key={b.title}>
                  <CardBody>
                    <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                      <b.icon className="h-5 w-5" />
                    </span>
                    <h3 className="mt-4 font-bold text-slate-900">{b.title}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-slate-600">{b.text}</p>
                  </CardBody>
                </Card>
              ))}
            </div>
          </div>
        </section>

        {/* standards */}
        <section className="bg-[#FCFAF5] py-10">
          <div className="page-width">
            <h2 className="text-3xl font-extrabold tracking-tight text-slate-900">
              The standards every tutor agrees to
            </h2>
            <ul className="mt-6 space-y-3">
              {[
                "Be kind and patient — encourage, never shame",
                "Keep sessions on school topics; no personal contact sharing",
                "No harassment, discrimination or inappropriate content of any kind",
                "Arrive prepared and on time; communicate about cancellations",
                "Understand that chat logs are reviewable for safety",
              ].map((s) => (
                <li key={s} className="flex items-start gap-3">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                  <span className="text-sm leading-relaxed text-slate-700">{s}</span>
                </li>
              ))}
            </ul>
            <p className="mt-5 text-sm text-slate-500">
              The full code of conduct lives on the{" "}
              <Link href="/safety" className="font-semibold text-[#0B1C46] hover:underline">
                safety page
              </Link>
              .
            </p>
          </div>
        </section>

        {/* CTA */}
        <section className="py-10 text-center">
          <h2 className="text-3xl font-extrabold tracking-tight text-slate-900">
            Start your application
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-slate-600">
            The simulation is practice-friendly — most tutors retake it once. Your
            first session could be this week.
          </p>
          <div className="mt-7 flex flex-wrap justify-center gap-3">
            <LinkButton href="/register/tutor" size="lg">
              Register as a tutor <ArrowRight className="h-4 w-4" />
            </LinkButton>
            <LinkButton href="/safety" variant="outline" size="lg">
              Read the safety promise
            </LinkButton>
          </div>
        </section>

      </main>
      <SiteFooter />
    </div>
  );
}
