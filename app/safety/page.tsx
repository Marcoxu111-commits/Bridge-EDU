import Link from "next/link";
import {
  BookLock,
  Eye,
  FileCheck,
  Heart,
  MessageSquareWarning,
  ShieldCheck,
  UserCheck,
  Users,
} from "lucide-react";
import { LinkButton, Card, CardBody, Badge } from "@/components/ui/core";

export const metadata = {
  title: "Safety & privacy — Bridge EDU",
};

const SECTIONS = [
  {
    icon: <UserCheck className="h-5 w-5" />,
    title: "Who can teach, and how we check",
    points: [
      "Every tutor registers with their school, grade level, subjects and languages.",
      "Every tutor must pass the AI teaching simulation (70/100) — a simulated struggling student grades their clarity, pacing, encouragement and structure.",
      "A human administrator reviews each application and manually approves or declines. The AI advises; people decide.",
      "Tutors can be suspended at any time by an administrator after a review.",
    ],
  },
  {
    icon: <Users className="h-5 w-5" />,
    title: "Adult supervision in sessions",
    points: [
      "Group classes always have an assigned adult supervisor who can join any session.",
      "Administrators can join any session room and review the session chat log when a concern is reported.",
      "Session chat is stored on the platform (not on the video provider), so it can be reviewed for safety.",
      "One-on-one sessions are limited to 45 minutes and are always tied to a booked, named session.",
    ],
  },
  {
    icon: <MessageSquareWarning className="h-5 w-5" />,
    title: "Reporting — approved procedure",
    points: [
      "A report button is available inside every session and on every page — students can report anonymously.",
      "Reports go straight to a human administrator, are triaged by severity, and are never auto-dismissed by an algorithm.",
      "Serious reports can be escalated to the safeguarding lead and, where required, to a school or guardian contact.",
      "Nothing about a report is shared with the reported person while it is under review.",
    ],
  },
  {
    icon: <Eye className="h-5 w-5" />,
    title: "What data we store, and why",
    points: [
      "Academic info you give us at registration: grade, school, subjects, languages, learning needs.",
      "Tutoring records: sessions, attendance, chat messages, diagnostics and feedback — used to run sessions, measure growth and keep everyone safe.",
      "Guardian contact details, so a trusted adult can be reached about consent or a serious concern.",
      "We do not sell data, we do not advertise, and we do not use your information to train public AI models.",
    ],
  },
  {
    icon: <BookLock className="h-5 w-5" />,
    title: "Your privacy rights",
    points: [
      "You can ask at any time to see your data or have it deleted — email privacy@bridgeedu.org and a human will handle it.",
      "Students under the age of consent require guardian approval, which is recorded at registration.",
      "Only signed-in tutors, the student themselves, and administrators can see a student's records. Other students never see them.",
      "API keys and AI access live on the server only — the AI never sees more than the specific lesson context it needs.",
    ],
  },
  {
    icon: <FileCheck className="h-5 w-5" />,
    title: "The code of conduct (everyone agrees to this)",
    points: [
      "Be kind and patient. Encourage; never shame.",
      "Keep conversations on school topics. No sharing of personal contact info, social media, or addresses.",
      "No harassment, discrimination, or inappropriate content of any kind — this leads to immediate suspension and review.",
      "Tutors arrive prepared and on time; repeated no-shows or cancelled sessions without notice can lead to removal.",
      "AI is an assistant, never the tutor: lesson plans are suggestions that tutors adapt, and all decisions about people are made by humans.",
    ],
  },
];

export default function SafetyPage() {
  return (
    <div className="min-h-screen bg-white">
      <header className="border-b border-slate-100">
        <div className="mx-auto flex h-16 max-w-5xl items-center justify-between px-4">
          <Link href="/" className="flex items-center gap-2">
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-indigo-600 font-extrabold text-white">
              B
            </span>
            <span className="text-lg font-extrabold tracking-tight">Bridge EDU</span>
          </Link>
          <div className="flex items-center gap-2">
            <LinkButton href="/report" variant="danger" size="sm">
              Report a concern
            </LinkButton>
            <LinkButton href="/login" variant="outline" size="sm">
              Sign in
            </LinkButton>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-5xl px-4 py-12">
        <div className="mb-10 text-center">
          <Badge tone="green">
            <ShieldCheck className="h-3.5 w-3.5" /> Our safety & privacy promise
          </Badge>
          <h1 className="mt-4 text-4xl font-extrabold tracking-tight text-slate-900">
            Built for kids. Guarded like it.
          </h1>
          <p className="mx-auto mt-3 max-w-2xl text-lg leading-relaxed text-slate-600">
            Bridge EDU exists to help young students — which means safety,
            privacy and adult oversight are not features, they are the
            foundation. This page explains exactly how we protect you, in plain
            language.
          </p>
        </div>

        <div className="grid gap-5 md:grid-cols-2">
          {SECTIONS.map((s) => (
            <Card key={s.title}>
              <CardBody>
                <div className="flex items-center gap-2.5">
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
                    {s.icon}
                  </span>
                  <h2 className="font-bold text-slate-900">{s.title}</h2>
                </div>
                <ul className="mt-4 space-y-2.5 text-sm leading-relaxed text-slate-600">
                  {s.points.map((p, i) => (
                    <li key={i} className="flex gap-2">
                      <Heart className="mt-0.5 h-4 w-4 shrink-0 text-rose-300" />
                      {p}
                    </li>
                  ))}
                </ul>
              </CardBody>
            </Card>
          ))}
        </div>

        <Card className="mt-8 border-rose-200 bg-rose-50/50">
          <CardBody className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h3 className="font-bold text-slate-900">Need help right now?</h3>
              <p className="text-sm text-slate-600">
                If you or another student is in danger, contact emergency
                services first. Then report here so our team can follow up.
              </p>
              <p className="mt-1 text-xs text-slate-500">
                Safeguarding lead: safeguarding@bridgeedu.org · Privacy: privacy@bridgeedu.org
              </p>
            </div>
            <LinkButton href="/report" variant="danger">
              Report a concern
            </LinkButton>
          </CardBody>
        </Card>
      </div>
    </div>
  );
}
