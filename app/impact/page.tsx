import {
  ArrowRight,
  ClipboardList,
  LineChart,
  Users,
} from "lucide-react";
import { LinkButton, Card, CardBody, Badge } from "@/components/ui/core";
import { SiteHeader } from "@/components/landing/site-header";
import { SiteFooter } from "@/components/landing/site-footer";

export const metadata = {
  title: "Impact & progress — Bridge EDU",
};

const CARDS = [
  {
    icon: LineChart,
    title: "For students",
    points: [
      "Score history across every diagnostic you take",
      "Per-skill trends: where you started vs. where you are",
      "Attendance and participation, recorded by your tutor",
      "Growth shown honestly — a skipped diagnostic is never counted as zero",
    ],
  },
  {
    icon: Users,
    title: "For tutors",
    points: [
      "Total volunteer hours and weekly progress toward your cap",
      "Sessions completed and unique students helped",
      "Average growth across the students you taught",
      "A printable record for co-op, scholarship and university applications",
    ],
  },
  {
    icon: ClipboardList,
    title: "For administrators",
    points: [
      "Organization-wide averages for delta growth",
      "Volunteer totals across the tutor network",
      "Pending approvals and open safeguarding reports",
      "Feedback from students and tutors, read by a person",
    ],
  },
];

export default function ImpactPage() {
  return (
    <div className="min-h-screen">
      <SiteHeader />
      <main>

        <section className="page-width editorial-intro">
          <p className="text-sm font-bold text-slate-500">Impact & progress</p>
          <h1 className="mt-3 text-[#0b1c46]">
            Progress you can point to.
          </h1>
          <p className="mt-4 max-w-[62ch] text-lg leading-relaxed text-slate-600">
            Tutoring is easy to praise and hard to measure. Bridge EDU measures
            it: the same diagnostic concepts before and after tutoring, the
            difference between the two, and the volunteer time it took to get
            there.
          </p>
        </section>

        {/* delta growth explainer */}
        <section className="page-width py-10">
          <Card>
            <CardBody>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#eef2fd] px-3 py-1 text-xs font-bold text-[#2645a6]">
                <LineChart className="h-3.5 w-3.5" /> Delta growth
              </span>
              <h2 className="mt-3 text-2xl font-bold text-slate-900">
                How growth is measured
              </h2>
              <div className="mt-4 space-y-3 text-sm leading-relaxed text-slate-600">
                <p>
                  Every student takes a short diagnostic before tutoring begins —
                  the <strong className="text-slate-900">baseline</strong>. It maps
                  their answers to named skills, so the result is not just a
                  percentage but a list of gaps.
                </p>
                <p>
                  After tutoring, the student can retake the diagnostic. The{" "}
                  <strong className="text-slate-900">delta growth</strong> is the
                  difference between the first and latest scores — a single
                  percentage-point number per subject, aggregated over time.
                </p>
                <p>
                  Both forms test the same concepts for a grade band, so the
                  comparison is fair. And if a baseline is skipped, growth is
                  reported as empty rather than invented — the record is meant to
                  be trusted, which means it is never padded.
                </p>
              </div>
              <div className="mt-5 grid grid-cols-3 gap-2 text-center">
                {[
                  ["First diagnostic", "50%"],
                  ["Latest diagnostic", "88%"],
                  ["Delta growth", "+38"],
                ].map(([k, v], i) => (
                  <div
                    key={k}
                    className={
                      i === 2
                        ? "rounded-xl bg-[#0B1C46] px-2 py-3 text-white"
                        : "rounded-xl bg-slate-50 px-2 py-3"
                    }
                  >
                    <p className="text-lg font-extrabold">{v}</p>
                    <p
                      className={
                        i === 2
                          ? "mt-0.5 text-[10px] font-semibold uppercase tracking-wide text-white/70"
                          : "mt-0.5 text-[10px] font-semibold uppercase tracking-wide text-slate-400"
                      }
                    >
                      {k}
                    </p>
                  </div>
                ))}
              </div>
            </CardBody>
          </Card>
        </section>

        {/* who sees what */}
        <section className="page-width py-10">
          <h2 className="text-3xl font-extrabold tracking-tight text-slate-900">
            The same record, three ways
          </h2>
          <div className="mt-8 grid gap-5 md:grid-cols-3">
            {CARDS.map((c) => (
              <Card key={c.title}>
                <CardBody>
                  <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                    <c.icon className="h-5 w-5" />
                  </span>
                  <h3 className="mt-4 font-bold text-slate-900">{c.title}</h3>
                  <ul className="mt-3 space-y-2.5">
                    {c.points.map((p) => (
                      <li key={p} className="flex items-start gap-2">
                        <CheckCircleMini />
                        <span className="text-sm leading-relaxed text-slate-600">{p}</span>
                      </li>
                    ))}
                  </ul>
                </CardBody>
              </Card>
            ))}
          </div>
          <p className="mt-6 text-sm leading-relaxed text-slate-500">
            <Badge tone="amber">A note on honesty</Badge>{" "}
            These records are measured by Bridge EDU itself — from attendance
            tutors record, hours from completed sessions, and diagnostic results
            students submit. They are accurate to the platform&apos;s own data;
            nothing here claims outside verification, because claiming that would
            be dishonest.
          </p>
        </section>

        {/* CTA */}
        <section className="border-t border-[#e7e4da] bg-white py-10 text-center">
          <h2 className="text-3xl font-extrabold tracking-tight text-slate-900">
            Start a record worth keeping
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-slate-600">
            The first diagnostic takes five minutes and becomes the baseline every
            future result is measured against.
          </p>
          <div className="mt-7 flex flex-wrap justify-center gap-3">
            <LinkButton href="/register/student" size="lg">
              Register as a student <ArrowRight className="h-4 w-4" />
            </LinkButton>
            <LinkButton href="/register/tutor" variant="outline" size="lg">
              Volunteer as a tutor
            </LinkButton>
          </div>
        </section>

      </main>
      <SiteFooter />
    </div>
  );
}

function CheckCircleMini() {
  return (
    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#4169E1]" />
  );
}
