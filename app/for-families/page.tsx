import {
  ArrowRight,
  CheckCircle2,
  Eye,
  Lock,
  Scale,
  ShieldCheck,
  Users,
  XCircle,
} from "lucide-react";
import { LinkButton, Card, CardBody } from "@/components/ui/core";
import { SiteHeader } from "@/components/landing/site-header";
import { SiteFooter } from "@/components/landing/site-footer";

export const metadata = {
  title: "For families — Bridge EDU",
};

const GETS = [
  "A trained volunteer tutor, matched to your child's subjects, grade and language",
  "A short diagnostic that shows what your child actually needs — and shows you the growth later",
  "Supervised online sessions with chat that is stored and reviewable",
  "Class-matched resources, homework and printable offline study packs",
  "Progress reports: attendance, participation and diagnostic growth",
];

const DATA = [
  {
    icon: Lock,
    title: "What we collect",
    text: "Academic details you provide at registration (grade, school, subjects, languages), session attendance and participation, diagnostic results, and session chat — the last one stored so concerns can be investigated.",
  },
  {
    icon: Eye,
    title: "What we never do",
    text: "No advertising, no selling data, no public profiles, and no use of your information to train public AI models. Only your child, their tutor, and administrators can see their records — never other students.",
  },
  {
    icon: ShieldCheck,
    title: "How it is protected",
    text: "All data lives in a permissioned database. The browser never touches it directly — every read and write goes through our server, which checks who is asking. AI features run on the server only, and API keys never reach the browser.",
  },
  {
    icon: Scale,
    title: "Fairness",
    text: "Matching uses subject needs, grade level, language, availability and learning goals. Household income, school background and geography are never used to decide who gets the best tutors.",
  },
];

const FAQ = [
  {
    q: "Is it really free?",
    a: "Yes. Tutors are trained volunteers, and the platform runs on free-tier infrastructure. There is no payment step anywhere in the product.",
  },
  {
    q: "Who are the tutors?",
    a: "High school students — peers — who pass an AI-scored teaching simulation and are individually approved by an administrator. Their profiles, certification status and session history are visible to the team at all times.",
  },
  {
    q: "Can I see what happens in sessions?",
    a: "You can see your child's schedule, attendance, participation scores and diagnostic growth. Session chat is stored and can be reviewed with our team if you ever have a concern.",
  },
  {
    q: "What if something goes wrong?",
    a: "Every session has a report button — students can use it anonymously. Reports go to a human administrator, are triaged by seriousness, and can be escalated to our safeguarding lead and to a guardian contact.",
  },
];

export default function ForFamiliesPage() {
  return (
    <div className="min-h-screen">
      <SiteHeader />
      <main>

        <section className="page-width editorial-intro">
          <p className="text-sm font-bold text-slate-500">For families</p>
          <h1 className="mt-3 text-[#0b1c46]">
            Free tutoring, with nothing hidden.
          </h1>
          <p className="mt-4 max-w-[62ch] text-lg leading-relaxed text-slate-600">
            Bridge EDU serves young students, so consent, supervision and privacy
            are part of how the platform works — explained here in plain language.
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            <LinkButton href="/register/student" size="lg">
              Register your student <ArrowRight className="h-4 w-4" />
            </LinkButton>
            <LinkButton href="/safety" variant="outline" size="lg">
              Read the safety promise
            </LinkButton>
          </div>
        </section>

        {/* what your child gets */}
        <section className="page-width py-10">
          <Card>
            <CardBody>
              <h2 className="text-xl font-bold text-slate-900">
                What your child gets
              </h2>
              <ul className="mt-4 space-y-3">
                {GETS.map((g) => (
                  <li key={g} className="flex items-start gap-3">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                    <span className="text-sm leading-relaxed text-slate-700">{g}</span>
                  </li>
                ))}
              </ul>
            </CardBody>
          </Card>
        </section>

        {/* data & privacy */}
        <section className="page-width py-10">
          <h2 className="text-3xl font-extrabold tracking-tight text-slate-900">
            Data and privacy, plainly
          </h2>
          <div className="mt-6 grid gap-5 sm:grid-cols-2">
            {DATA.map((d) => (
              <Card key={d.title}>
                <CardBody>
                  <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                    <d.icon className="h-5 w-5" />
                  </span>
                  <h3 className="mt-4 font-bold text-slate-900">{d.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">{d.text}</p>
                </CardBody>
              </Card>
            ))}
          </div>
          <p className="mt-5 text-sm text-slate-500">
            You can ask at any time to see your child&apos;s data or have it
            deleted — email{" "}
            <span className="font-semibold text-[#0B1C46]">privacy@bridgeedu.org</span>{" "}
            and a person will handle it.
          </p>
        </section>

        {/* consent */}
        <section className="border-y border-[#e7e4da] bg-white py-10">
          <div className="page-width">
            <div className="grid items-center gap-10 lg:grid-cols-2">
              <div>
                <h2 className="text-3xl font-extrabold tracking-tight text-slate-900">
                  Consent is part of registration
                </h2>
                <p className="mt-4 text-sm leading-relaxed text-slate-600">
                  For students under the age of consent, a parent or guardian
                  completes the consent step with them. Four things are explained
                  and agreed to, each with a full description on the safety page:
                </p>
                <ul className="mt-5 space-y-2.5">
                  {[
                    "Participation in tutoring sessions and the code of conduct",
                    "Storage of academic data needed to run tutoring",
                    "Safeguarding: how to report and how reports are handled",
                    "Optional session recording (opting out never excludes a student)",
                  ].map((c) => (
                    <li key={c} className="flex items-start gap-3">
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                      <span className="text-sm leading-relaxed text-slate-700">{c}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <Card>
                <CardBody>
                  <p className="text-xs font-bold uppercase tracking-wide text-slate-400">
                    Supervision model
                  </p>
                  <ul className="mt-4 space-y-3 text-sm text-slate-600">
                    <li className="flex gap-3">
                      <Users className="mt-0.5 h-4 w-4 shrink-0 text-[#0B1C46]" />
                      <span>
                        Group classes have a named adult supervisor who can join
                        any session.
                      </span>
                    </li>
                    <li className="flex gap-3">
                      <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#0B1C46]" />
                      <span>
                        Administrators can enter session rooms and review chat
                        logs when a concern is reported.
                      </span>
                    </li>
                    <li className="flex gap-3">
                      <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
                      <span>
                        Tutors who break conduct standards are suspended by
                        administrators — not by an algorithm.
                      </span>
                    </li>
                  </ul>
                </CardBody>
              </Card>
            </div>
          </div>
        </section>

        {/* FAQ */}
        <section className="py-10">
          <div className="page-width">
            <h2 className="text-3xl font-extrabold tracking-tight text-slate-900">
              Questions parents ask
            </h2>
            <div className="mt-6 grid gap-4 md:grid-cols-2">
              {FAQ.map((f) => (
                <Card key={f.q}>
                  <CardBody>
                    <h3 className="font-bold text-slate-900">{f.q}</h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-slate-600">{f.a}</p>
                  </CardBody>
                </Card>
              ))}
            </div>
          </div>
        </section>

        {/* CTA */}
        <section className="border-t border-[#e7e4da] bg-white py-10 text-center">
          <h2 className="text-3xl font-extrabold tracking-tight text-slate-900">
            Still deciding?
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-slate-600">
            Read the full safety and privacy promise, or reach us directly at
            safeguarding@bridgeedu.org — a person answers.
          </p>
          <div className="mt-7 flex flex-wrap justify-center gap-3">
            <LinkButton href="/register/student" size="lg">
              Register your student <ArrowRight className="h-4 w-4" />
            </LinkButton>
            <LinkButton href="/safety" variant="outline" size="lg">
              Safety & privacy promise
            </LinkButton>
          </div>
        </section>

      </main>
      <SiteFooter />
    </div>
  );
}
