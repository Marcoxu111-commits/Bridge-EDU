"use client";

import { useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { formatDateTime, zonedParts } from "@/lib/time";
import type { Session } from "@/lib/types";
import { cn } from "@/lib/utils";

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

export function MonthCalendar({
  sessions,
  selfId,
}: {
  sessions: Session[];
  selfId: string;
}) {
  const [cursor, setCursor] = useState(() => {
    const d = new Date();
    return { year: d.getFullYear(), month: d.getMonth() };
  });

  const first = new Date(cursor.year, cursor.month, 1);
  const daysInMonth = new Date(cursor.year, cursor.month + 1, 0).getDate();
  const startWeekday = first.getDay();
  const cells: (number | null)[] = [
    ...Array.from({ length: startWeekday }, () => null),
    ...Array.from({ length: daysInMonth }, (_, i) => i + 1),
  ];
  while (cells.length % 7 !== 0) cells.push(null);

  const byDay = new Map<string, Session[]>();
  for (const s of sessions) {
    const key = zonedParts(new Date(s.starts_at)).dateKey;
    byDay.set(key, [...(byDay.get(key) ?? []), s]);
  }

  const today = new Date();
  const monthLabel = first.toLocaleDateString("en-US", {
    month: "long",
    year: "numeric",
  });

  function move(delta: number) {
    setCursor((c) => {
      const m = c.month + delta;
      if (m < 0) return { year: c.year - 1, month: 11 };
      if (m > 11) return { year: c.year + 1, month: 0 };
      return { ...c, month: m };
    });
  }

  return (
    <div>
      <div className="mb-3 flex items-center justify-between">
        <p className="text-sm font-bold text-slate-900">{monthLabel}</p>
        <div className="flex gap-1">
          <button
            onClick={() => move(-1)}
            className="rounded-lg border border-slate-200 p-1.5 text-slate-500 hover:bg-slate-50"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button
            onClick={() => move(1)}
            className="rounded-lg border border-slate-200 p-1.5 text-slate-500 hover:bg-slate-50"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>
      <div className="grid grid-cols-7 gap-1 text-center">
        {WEEKDAYS.map((d) => (
          <span key={d} className="pb-1 text-[10px] font-bold uppercase text-slate-400">
            {d}
          </span>
        ))}
        {cells.map((day, i) => {
          if (day === null) return <span key={`empty-${i}`} />;
          const key = `${cursor.year}-${String(cursor.month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
          const daySessions = byDay.get(key) ?? [];
          const isToday =
            today.getFullYear() === cursor.year &&
            today.getMonth() === cursor.month &&
            today.getDate() === day;
          return (
            <div
              key={key}
              className={cn(
                "relative flex min-h-16 flex-col items-center rounded-lg border border-slate-100 bg-white px-0.5 py-1",
                isToday && "border-indigo-300 bg-indigo-50/50",
              )}
            >
              <span
                className={cn(
                  "text-[10px] font-bold",
                  isToday ? "text-indigo-600" : "text-slate-400",
                )}
              >
                {day}
              </span>
              <div className="mt-0.5 flex w-full flex-1 flex-col gap-0.5">
                {daySessions.slice(0, 2).map((s) => (
                  <span
                    key={s.id}
                    title={`${s.title} · ${formatDateTime(s.starts_at)}`}
                    className={cn(
                      "truncate rounded px-1 py-0.5 text-[9px] font-bold",
                      s.status === "cancelled"
                        ? "bg-rose-50 text-rose-500 line-through"
                        : s.status === "completed"
                          ? "bg-emerald-50 text-emerald-600"
                          : s.tutor_id === selfId
                            ? "bg-indigo-100 text-indigo-700"
                            : "bg-sky-100 text-sky-700",
                    )}
                  >
                    {zonedParts(new Date(s.starts_at)).minute >= 720 ? "" : ""}
                    {new Intl.DateTimeFormat("en-US", {
                      hour: "numeric",
                      minute: "2-digit",
                      hour12: true,
                    }).format(new Date(s.starts_at))}{" "}
                    {s.title}
                  </span>
                ))}
                {daySessions.length > 2 && (
                  <span className="text-[9px] font-bold text-slate-400">
                    +{daySessions.length - 2} more
                  </span>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
