import Link from "next/link";
import type { ReactNode } from "react";

export function FormPage({
  title,
  intro,
  children,
}: {
  title: string;
  intro?: string;
  children: ReactNode;
}) {
  return (
    <>
      <header className="border-b border-[#dedbd3]">
        <div className="page-width flex min-h-16 items-center">
          <Link href="/" className="font-serif text-2xl text-[#0b1c46]">
            Bridge EDU
          </Link>
        </div>
      </header>
      <main className="page-width grid items-start gap-7 py-8 md:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] lg:gap-12">
        <div className="editorial-intro !pt-0 md:border-b-0">
          <h1>{title}</h1>
          {intro && <p className="mt-4 max-w-[38ch] leading-relaxed">{intro}</p>}
        </div>
        <div className="min-w-0">{children}</div>
      </main>
    </>
  );
}
