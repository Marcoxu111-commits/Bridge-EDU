"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { apiGet, apiPut } from "@/lib/api-client";
import type { AttendanceStatus, Session } from "@/lib/types";
import { useDirectory } from "@/lib/hooks/use-directory";
import { Button, Spinner } from "@/components/ui/core";
import { Modal } from "@/components/ui/overlay";
import { Select } from "@/components/ui/form";
import { cn } from "@/lib/utils";

const STATUSES: { value: AttendanceStatus; label: string }[] = [
  { value: "present", label: "Present" },
  { value: "late", label: "Late" },
  { value: "absent", label: "Absent" },
  { value: "excused", label: "Excused" },
];

export function AttendanceModal({
  session,
  onClose,
}: {
  session: Session;
  onClose: () => void;
}) {
  const roster = useQuery({
    queryKey: ["class-roster", session.class_id],
    queryFn: async () => {
      if (!session.class_id) {
        return { roster: session.student_id ? [{ student_id: session.student_id, student_name: null }] : [] };
      }
      return apiGet<{
        roster: { student_id: string; student_name: string | null }[];
      }>(`/api/classes/${session.class_id}`);
    },
  });
  const [rows, setRows] = useState<
    Record<string, { status: AttendanceStatus; minutes: number; participation: number }>
  >({});
  const [busy, setBusy] = useState(false);
  const directory = useDirectory();

  const students =
    session.class_id
      ? ((roster.data as { roster?: { student_id: string; student_name: string | null }[] })
          ?.roster ?? [])
      : session.student_id
        ? [{ student_id: session.student_id, student_name: null }]
        : [];

  function setRow(studentId: string, patch: Partial<{ status: AttendanceStatus; minutes: number; participation: number }>) {
    setRows((prev) => {
      const current = prev[studentId] ?? {
        status: "present" as AttendanceStatus,
        minutes: Math.round(
          (new Date(session.ends_at).getTime() - new Date(session.starts_at).getTime()) / 60000,
        ),
        participation: 4,
      };
      return { ...prev, [studentId]: { ...current, ...patch } };
    });
  }

  async function save() {
    setBusy(true);
    try {
      await apiPut(`/api/sessions/${session.id}/attendance`, {
        records: students
          .filter((s) => rows[s.student_id])
          .map((s) => ({
            student_id: s.student_id,
            status: rows[s.student_id].status,
            minutes: rows[s.student_id].minutes,
            participation: rows[s.student_id].participation,
          })),
      });
      onClose();
    } finally {
      setBusy(false);
    }
  }

  return (
    <Modal open onClose={onClose} title={`Attendance — ${session.title}`}>
      {roster.isLoading ? (
        <Spinner />
      ) : students.length === 0 ? (
        <p className="text-sm text-slate-500">No students attached to this session.</p>
      ) : (
        <div className="space-y-3">
          {students.map((s) => (
            <div key={s.student_id} className="rounded-xl border border-slate-200 p-3">
              <p className="mb-2 text-sm font-bold text-slate-900">
                {s.student_name ?? directory.nameFor(s.student_id) ?? "Student"}
              </p>
              <div className="flex flex-wrap items-end gap-3">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-600">
                    Status
                  </label>
                  <Select
                    className="w-32"
                    value={rows[s.student_id]?.status ?? "present"}
                    onChange={(e) => setRow(s.student_id, { status: e.target.value as AttendanceStatus })}
                  >
                    {STATUSES.map((st) => (
                      <option key={st.value} value={st.value}>
                        {st.label}
                      </option>
                    ))}
                  </Select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-600">
                    Minutes attended
                  </label>
                  <Select
                    className="w-24"
                    value={String(rows[s.student_id]?.minutes ?? 45)}
                    onChange={(e) => setRow(s.student_id, { minutes: Number(e.target.value) })}
                  >
                    {[0, 15, 30, 45, 60, 90, 120].map((m) => (
                      <option key={m} value={m}>
                        {m}
                      </option>
                    ))}
                  </Select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-600">
                    Participation (1–5)
                  </label>
                  <div className="flex gap-1">
                    {[1, 2, 3, 4, 5].map((p) => (
                      <button
                        key={p}
                        onClick={() => setRow(s.student_id, { participation: p })}
                        className={cn(
                          "h-8 w-8 rounded-lg border text-xs font-bold",
                          (rows[s.student_id]?.participation ?? 4) >= p
                            ? "border-indigo-500 bg-indigo-500 text-white"
                            : "border-slate-200 bg-white text-slate-400",
                        )}
                      >
                        {p}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          ))}
          <Button className="w-full" loading={busy} onClick={save}>
            Save attendance
          </Button>
        </div>
      )}
    </Modal>
  );
}
