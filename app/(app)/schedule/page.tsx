"use client";

import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { CalendarDays, Clock, Trash2, UserCheck } from "lucide-react";
import { apiGet, apiPatch, apiPut } from "@/lib/api-client";
import { useEnglishRequirement } from "@/lib/hooks/use-english-requirement";
import { useSession } from "@/lib/hooks/use-session";
import { minutesToLabel, weekdayName } from "@/lib/time";
import type { AvailabilityWindow, Session } from "@/lib/types";
import {
  Badge,
  Button,
  Card,
  CardBody,
  CardHeader,
  LinkButton,
  PageHeader,
  Spinner,
} from "@/components/ui/core";
import { Label, Select } from "@/components/ui/form";
import { MonthCalendar } from "@/components/features/calendar";
import { UpcomingSessionList } from "@/components/features/session-cards";
import { AttendanceModal } from "@/components/features/attendance-modal";

const HOURS = Array.from({ length: 25 }, (_, i) => i * 60).filter(
  (m) => m <= 23 * 60,
);

export default function SchedulePage() {
  const { me } = useSession();
  if (!me) return null;
  return me.profile.role === "tutor" ? <TutorSchedule /> : <StudentSchedule />;
}

function useAllSessions() {
  return useQuery({
    queryKey: ["sessions", "all"],
    queryFn: () => apiGet<{ sessions: Session[] }>("/api/sessions"),
  });
}

function StudentSchedule() {
  const { me } = useSession();
  const sessions = useAllSessions();
  const { locked } = useEnglishRequirement();
  if (!me || sessions.isLoading) return <Spinner className="mt-16" />;
  const list = sessions.data?.sessions ?? [];
  const upcoming = list
    .filter((s) => s.status === "scheduled" && new Date(s.starts_at) > new Date())
    .sort((a, b) => a.starts_at.localeCompare(b.starts_at));
  const past = list
    .filter((s) => s.status !== "scheduled")
    .sort((a, b) => b.starts_at.localeCompare(a.starts_at))
    .slice(0, 8);
  return (
    <>
      <PageHeader
        title="My schedule"
        subtitle="Every session and class meeting on one calendar. All times shown in your local timezone."
        action={locked ? (
          <Button disabled variant="secondary" className="bg-slate-200 text-slate-700">
            <CalendarDays className="h-4 w-4" /> Book another session
          </Button>
        ) : (
          <LinkButton href="/find-tutor">
            <CalendarDays className="h-4 w-4" /> Book another session
          </LinkButton>
        )}
      />
      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardBody>
            <MonthCalendar sessions={list} selfId={me.profile.id} />
          </CardBody>
        </Card>
        <div className="space-y-6">
          <Card>
            <CardHeader title="Upcoming" subtitle="Your booked sessions" />
            <CardBody>
              <UpcomingSessionList sessions={upcoming} selfId={me.profile.id} />
            </CardBody>
          </Card>
          <Card>
            <CardHeader title="History" subtitle="Recent sessions" />
            <CardBody>
              <UpcomingSessionList sessions={past} selfId={me.profile.id} />
            </CardBody>
          </Card>
        </div>
      </div>
    </>
  );
}

function TutorSchedule() {
  const { me } = useSession();
  const sessions = useAllSessions();
  const availability = useQuery({
    queryKey: ["availability", me?.profile.id],
    queryFn: () =>
      apiGet<{ windows: AvailabilityWindow[] }>(`/api/availability?tutorId=${me?.profile.id}`),
    enabled: Boolean(me),
  });
  const [override, setOverride] = useState<AvailabilityWindow[] | null>(null);
  const [attendanceFor, setAttendanceFor] = useState<Session | null>(null);
  const queryClient = useQueryClient();

  async function saveWindows(windows: AvailabilityWindow[]) {
    await apiPut("/api/availability", { windows: windows.map(({ weekday, start_minute, end_minute }) => ({ weekday, start_minute, end_minute })) });
    setOverride(windows);
    queryClient.invalidateQueries({ queryKey: ["availability"] });
  }

  const list = sessions.data?.sessions ?? [];
  const upcoming = list
    .filter((s) => s.status === "scheduled")
    .sort((a, b) => a.starts_at.localeCompare(b.starts_at));
  const past = list
    .filter((s) => s.status !== "scheduled")
    .sort((a, b) => b.starts_at.localeCompare(a.starts_at))
    .slice(0, 10);

  if (!me || sessions.isLoading || availability.isLoading) {
    return <Spinner className="mt-16" />;
  }
  const editing = override ?? availability.data?.windows ?? [];

  return (
    <>
      <PageHeader
        title="Schedule & availability"
        subtitle="Set the times you can tutor, and manage the sessions students booked with you."
      />
      <div className="space-y-6">
        <Card>
          <CardHeader
            title="My weekly availability"
            subtitle="Students can book sessions inside these windows (Eastern time)."
          />
          <CardBody className="space-y-2.5">
            {[0, 1, 2, 3, 4, 5, 6].map((weekday) => (
              <AvailabilityRow
                key={weekday}
                weekday={weekday}
                windows={editing}
                onChange={setOverride}
              />
            ))}
            <div className="flex items-center justify-between pt-2">
              <p className="text-xs text-slate-400">
                {me.tutor?.daily_cap_minutes ?? 120} min/day and{" "}
                {me.tutor?.weekly_cap_minutes ?? 300} min/week caps from your
                registration apply automatically.
              </p>
              <Button
                onClick={() => saveWindows(editing)}
                size="sm"
              >
                Save availability
              </Button>
            </div>
          </CardBody>
        </Card>

        <div className="grid gap-6 lg:grid-cols-2">
          <Card>
            <CardBody>
              <MonthCalendar sessions={list} selfId={me.profile.id} />
            </CardBody>
          </Card>
          <div className="space-y-6">
            <Card>
              <CardHeader title="Upcoming sessions" subtitle="You are the tutor" />
              <CardBody>
                <UpcomingSessionList sessions={upcoming} selfId={me.profile.id} />
                {upcoming.length === 0 && (
                  <p className="py-4 text-center text-sm text-slate-400">
                    Students will appear here once they book you.
                  </p>
                )}
              </CardBody>
            </Card>
            <Card>
              <CardHeader
                title="Recent sessions"
                subtitle="Update status and record attendance"
              />
              <CardBody>
                <ul className="space-y-2.5">
                  {past.map((s) => (
                    <li
                      key={s.id}
                      className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 px-4 py-3"
                    >
                      <div className="min-w-0">
                        <p className="truncate text-sm font-bold text-slate-900">
                          {s.title}
                        </p>
                        <p className="text-xs text-slate-500">
                          {new Date(s.starts_at).toLocaleString()}
                        </p>
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {s.status === "scheduled" && (
                          <>
                            <Button
                              size="sm"
                              variant="secondary"
                              onClick={async () => {
                                await apiPatch(`/api/sessions/${s.id}`, { status: "completed" });
                                queryClient.invalidateQueries({ queryKey: ["sessions"] });
                                setAttendanceFor(s);
                              }}
                            >
                              End & complete
                            </Button>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={async () => {
                                await apiPatch(`/api/sessions/${s.id}`, { status: "no_show" });
                                queryClient.invalidateQueries({ queryKey: ["sessions"] });
                              }}
                            >
                              No show
                            </Button>
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={async () => {
                                await apiPatch(`/api/sessions/${s.id}`, { status: "cancelled" });
                                queryClient.invalidateQueries({ queryKey: ["sessions"] });
                              }}
                            >
                              Cancel
                            </Button>
                          </>
                        )}
                        {s.status !== "scheduled" && (
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => setAttendanceFor(s)}
                          >
                            <UserCheck className="h-3.5 w-3.5" /> Attendance
                          </Button>
                        )}
                      </div>
                    </li>
                  ))}
                </ul>
              </CardBody>
            </Card>
          </div>
        </div>
      </div>
      {attendanceFor && (
        <AttendanceModal
          session={attendanceFor}
          onClose={() => setAttendanceFor(null)}
        />
      )}
    </>
  );
}

function AvailabilityRow({
  weekday,
  windows,
  onChange,
}: {
  weekday: number;
  windows: AvailabilityWindow[];
  onChange: (windows: AvailabilityWindow[]) => void;
}) {
  const mine = windows.filter((w) => w.weekday === weekday);
  const window = mine[0];
  const [openOverride, setOpenOverride] = useState<boolean | null>(null);
  const open = openOverride ?? Boolean(window);

  function update(w: Partial<AvailabilityWindow> | null) {
    const rest = windows.filter((x) => x.weekday !== weekday);
    if (!w) {
      onChange(rest);
      return;
    }
    onChange([
      ...rest,
      {
        id: window?.id ?? "new",
        tutor_id: window?.tutor_id ?? "",
        weekday,
        start_minute: w.start_minute ?? 17 * 60,
        end_minute: w.end_minute ?? 20 * 60,
      },
    ]);
  }

  return (
    <div
      className={`flex flex-wrap items-center gap-3 rounded-xl border px-4 py-3 ${
        open ? "border-indigo-200 bg-indigo-50/40" : "border-slate-200"
      }`}
    >
      <label className="flex w-36 items-center gap-2 text-sm font-bold text-slate-800">
        <input
          type="checkbox"
          className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
          checked={open}
          onChange={(e) => {
            setOpenOverride(e.target.checked);
            update(e.target.checked ? {} : null);
          }}
        />
        {weekdayName(weekday)}
      </label>
      {open && (
        <div className="flex flex-1 flex-wrap items-center gap-3">
          <div>
            <Label>From</Label>
            <Select
              className="w-28"
              value={String(window?.start_minute ?? 17 * 60)}
              onChange={(e) => update({ start_minute: Number(e.target.value) })}
            >
              {HOURS.filter((h) => h < 23 * 60).map((m) => (
                <option key={m} value={m}>
                  {minutesToLabel(m)}
                </option>
              ))}
            </Select>
          </div>
          <div>
            <Label>Until</Label>
            <Select
              className="w-28"
              value={String(window?.end_minute ?? 20 * 60)}
              onChange={(e) => update({ end_minute: Number(e.target.value) })}
            >
              {HOURS.filter((h) => h > (window?.start_minute ?? 17 * 60)).map((m) => (
                <option key={m} value={m}>
                  {minutesToLabel(m === 24 * 60 ? 23 * 60 + 59 : m)}
                </option>
              ))}
            </Select>
          </div>
          <Badge tone="indigo">
            <Clock className="h-3 w-3" /> Eastern time
          </Badge>
        </div>
      )}
      {open && (
        <button
          className="text-slate-300 hover:text-rose-500"
          onClick={() => {
            setOpenOverride(false);
            update(null);
          }}
        >
          <Trash2 className="h-4 w-4" />
        </button>
      )}
    </div>
  );
}
