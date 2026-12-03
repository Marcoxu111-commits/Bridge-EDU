"use client";

import { useRouter } from "next/navigation";
import { FormPage } from "@/components/landing/form-page";
import { ReportModal } from "@/components/features/report-modal";

export default function PublicReportPage() {
  const router = useRouter();
  return (
    <FormPage
      title="Report a concern"
      intro="You can submit a report without an account. An adult on the Bridge EDU team reviews each report."
    >
      <ReportModal inline sessionId={null} classId={null} onClose={() => router.push("/")} />
      <p className="mt-4 max-w-[56ch] leading-relaxed">
        If someone is in immediate danger, contact emergency services first.
        Then make this report so our safeguarding team can follow up.
      </p>
    </FormPage>
  );
}
