"use client";

import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { ShieldAlert } from "lucide-react";
import { apiPost } from "@/lib/api-client";
import type { ReportCategory, ReportSeverity } from "@/lib/types";
import { Alert, Button } from "@/components/ui/core";
import { Checkbox, Field, Select, Textarea } from "@/components/ui/form";
import { Modal } from "@/components/ui/overlay";
import { useSession } from "@/lib/hooks/use-session";

const CATEGORIES: { value: ReportCategory; label: string }[] = [
  { value: "inappropriate_conduct", label: "Inappropriate conduct or language" },
  { value: "safety_concern", label: "Safety concern" },
  { value: "privacy_concern", label: "Privacy concern (personal info shared, etc.)" },
  { value: "technical_issue", label: "Technical issue" },
  { value: "other", label: "Something else" },
];

const SEVERITIES: { value: ReportSeverity; label: string }[] = [
  { value: "low", label: "Low — worth knowing about" },
  { value: "medium", label: "Medium — should be reviewed" },
  { value: "high", label: "High — needs attention soon" },
  { value: "critical", label: "Critical — urgent safety issue" },
];

export function ReportButton({
  sessionId,
  classId,
  label = "Report a concern",
  variant = "danger",
  size = "sm",
}: {
  sessionId?: string | null;
  classId?: string | null;
  label?: string;
  variant?: "danger" | "outline" | "primary" | "secondary" | "ghost";
  size?: "sm" | "md" | "lg";
}) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button variant={variant} size={size} onClick={() => setOpen(true)}>
        <ShieldAlert className="h-4 w-4" /> {label}
      </Button>
      {open && (
        <ReportModal
          sessionId={sessionId ?? null}
          classId={classId ?? null}
          onClose={() => setOpen(false)}
        />
      )}
    </>
  );
}

export function ReportModal({
  sessionId,
  classId,
  onClose,
  inline = false,
}: {
  sessionId: string | null;
  classId: string | null;
  onClose: () => void;
  inline?: boolean;
}) {
  const { me } = useSession();
  const [category, setCategory] = useState<ReportCategory>("inappropriate_conduct");
  const [severity, setSeverity] = useState<ReportSeverity>("medium");
  const [details, setDetails] = useState("");
  const [anonymous, setAnonymous] = useState(!me);
  const [done, setDone] = useState(false);
  const mutation = useMutation({
    mutationFn: () =>
      apiPost("/api/reports", {
        anonymous,
        session_id: sessionId,
        class_id: classId,
        category,
        severity,
        details,
      }),
    onSuccess: () => setDone(true),
  });

  const content = done ? (
    <>
      <Alert tone="success" title="Thank you for speaking up">
        A trained adult on the Bridge EDU team will review this report. If it
        is urgent, they will act right away. You do not need to do anything
        else.
      </Alert>
      <Button className="mt-4 w-full" onClick={onClose}>
        Close
      </Button>
    </>
  ) : (
    <div className="space-y-3.5">
      <Alert tone="warning">
        Reports go to a human administrator — never to an algorithm. Anything
        urgent about your safety should also be told to a trusted adult you
        know.
      </Alert>
      <Field label="What happened?" required>
        <Select
          value={category}
          onChange={(e) => setCategory(e.target.value as ReportCategory)}
        >
          {CATEGORIES.map((c) => (
            <option key={c.value} value={c.value}>
              {c.label}
            </option>
          ))}
        </Select>
      </Field>
      <Field label="How serious is it?" required>
        <Select
          value={severity}
          onChange={(e) => setSeverity(e.target.value as ReportSeverity)}
        >
          {SEVERITIES.map((s) => (
            <option key={s.value} value={s.value}>
              {s.label}
            </option>
          ))}
        </Select>
      </Field>
      <Field label="Describe what you saw or felt" required>
        <Textarea
          rows={4}
          value={details}
          onChange={(e) => setDetails(e.target.value)}
          placeholder="Tell us as much as you can. It is okay to write in your own words."
        />
      </Field>
      {me && (
        <Checkbox
          label="Report anonymously"
          description="Administrators will see the report but not your name."
          checked={anonymous}
          onChange={setAnonymous}
        />
      )}
      {mutation.isError && (
        <Alert tone="danger">{(mutation.error as Error).message}</Alert>
      )}
      <Button
        className="w-full"
        disabled={details.trim().length < 5}
        loading={mutation.isPending}
        onClick={() => mutation.mutate()}
      >
        Send report
      </Button>
    </div>
  );

  return inline ? (
    <div className="rounded-sm border border-[#dedbd3] bg-white p-4 sm:p-5">
      {content}
    </div>
  ) : (
    <Modal open onClose={onClose} title={done ? "Report sent" : "Report a concern"}>
      {content}
    </Modal>
  );
}
