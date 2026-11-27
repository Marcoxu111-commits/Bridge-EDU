"use client";

import { useRouter } from "next/navigation";
import Link from "next/link";
import { ShieldAlert } from "lucide-react";
import { ReportModal } from "@/components/features/report-modal";
import { Badge } from "@/components/ui/core";

export default function PublicReportPage() {
  const router = useRouter();
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-gradient-to-b from-rose-50 to-white px-4 py-10">
      <Link href="/" className="mb-8 flex items-center gap-2">
        <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-600 font-extrabold text-white">
          B
        </span>
        <span className="text-xl font-extrabold tracking-tight">Bridge EDU</span>
      </Link>
      <Badge tone="rose">
        <ShieldAlert className="h-3.5 w-3.5" /> Report a concern
      </Badge>
      <h1 className="mt-4 max-w-xl text-center text-3xl font-extrabold tracking-tight text-slate-900">
        Tell us what happened
      </h1>
      <p className="mt-2 max-w-lg text-center text-sm leading-relaxed text-slate-600">
        You do not need an account to report. Reports are reviewed by a human
        adult on the Bridge EDU team — anonymous reports are fully supported.
      </p>
      <div className="mt-8 w-full max-w-xl">
        <ReportModal sessionId={null} classId={null} onClose={() => router.push("/")} />
      </div>
      <p className="mt-6 max-w-md text-center text-xs text-slate-500">
        If someone is in immediate danger, contact emergency services first.
        Then make this report so our safeguarding team can follow up.
      </p>
    </div>
  );
}
