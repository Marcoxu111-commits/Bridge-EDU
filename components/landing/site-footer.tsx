import Link from "next/link";

const COLUMNS = [
  {
    title: "Platform",
    links: [
      { label: "How it works", href: "/how-it-works" },
      { label: "For tutors", href: "/for-tutors" },
      { label: "For families", href: "/for-families" },
      { label: "Impact & progress", href: "/impact" },
    ],
  },
  {
    title: "Get started",
    links: [
      { label: "Register as a student", href: "/register/student" },
      { label: "Volunteer as a tutor", href: "/register/tutor" },
      { label: "Explore English resources", href: "/resources?subject=English" },
      { label: "Give feedback", href: "/feedback" },
    ],
  },
  {
    title: "Trust & safety",
    links: [
      { label: "Safety & privacy promise", href: "/safety" },
      { label: "Report a concern", href: "/report" },
      { label: "Sign in", href: "/login" },
    ],
  },
];

export function SiteFooter() {
  return (
    <footer className="border-t border-[#e7e4da] bg-[#FCFAF5] py-10">
      <div className="page-width">
        <div className="grid gap-10 md:grid-cols-[1.4fr_1fr_1fr_1fr]">
          <div>
            <Link href="/" className="flex items-center gap-2">
              <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-indigo-600 font-extrabold text-white">
                B
              </span>
              <span className="text-lg font-extrabold tracking-tight">Bridge EDU</span>
            </Link>
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-slate-500">
              Free English tutoring for students in Ethiopia and other African countries. Trained volunteer
              tutors, structured sessions, and measurable progress — built by
              students, for students.
            </p>
            <p className="mt-3 text-xs text-slate-400">
              A student-led pilot from Ontario, Canada.
            </p>
          </div>
          {COLUMNS.map((col) => (
            <div key={col.title}>
              <p className="text-xs font-bold uppercase tracking-wide text-slate-400">
                {col.title}
              </p>
              <ul className="mt-4 space-y-2.5">
                {col.links.map((l) => (
                  <li key={l.href + l.label}>
                    <Link
                      href={l.href}
                      className="text-sm font-medium text-slate-600 hover:text-[#0B1C46]"
                    >
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="mt-12 flex flex-wrap items-center justify-between gap-4 border-t border-[#e7e4da] pt-6 text-xs text-slate-400">
          <p>© {new Date().getFullYear()} Bridge EDU. All rights reserved.</p>
          <div className="flex flex-wrap gap-x-5 gap-y-1 font-medium">
            <span>safeguarding@bridgeedu.org</span>
            <span>privacy@bridgeedu.org</span>
            <span>hello@bridgeedu.org</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
