"use client";

import { cn } from "@/lib/utils";

export function DeltaChart({
  points,
}: {
  points: { label: string; value: number }[];
}) {
  if (points.length === 0) {
    return (
      <p className="py-8 text-center text-sm text-slate-400">
        Take your first diagnostic to start the chart.
      </p>
    );
  }
  const width = 460;
  const height = 160;
  const pad = 28;
  const step = points.length > 1 ? (width - pad * 2) / (points.length - 1) : 0;
  const y = (v: number) => height - pad - (v / 100) * (height - pad * 2);
  const coords = points.map((p, i) => ({
    x: pad + (points.length > 1 ? i * step : (width - pad * 2) / 2),
    y: y(p.value),
    ...p,
  }));
  const path = coords.map((c, i) => `${i === 0 ? "M" : "L"}${c.x},${c.y}`).join(" ");
  return (
    <svg viewBox={`0 0 ${width} ${height}`} className="w-full">
      {[0, 50, 100].map((v) => (
        <g key={v}>
          <line
            x1={pad}
            x2={width - pad}
            y1={y(v)}
            y2={y(v)}
            stroke="#e2e8f0"
            strokeDasharray="4 4"
          />
          <text x={4} y={y(v) + 4} fontSize="10" fill="#94a3b8">
            {v}%
          </text>
        </g>
      ))}
      <path d={path} fill="none" stroke="#6366f1" strokeWidth={3} strokeLinecap="round" />
      {coords.map((c) => (
        <g key={c.label}>
          <circle cx={c.x} cy={c.y} r={5} fill="#6366f1" />
          <text x={c.x} y={c.y - 10} fontSize="10" textAnchor="middle" fill="#334155" fontWeight="700">
            {c.value}%
          </text>
          <text x={c.x} y={height - 6} fontSize="9" textAnchor="middle" fill="#94a3b8">
            {c.label}
          </text>
        </g>
      ))}
    </svg>
  );
}

export function SkillTrendBars({
  skills,
}: {
  skills: Record<string, { initial: number | null; latest: number | null }>;
}) {
  const rows = Object.entries(skills);
  if (rows.length === 0) {
    return (
      <p className="py-4 text-center text-sm text-slate-400">
        No skill data yet.
      </p>
    );
  }
  return (
    <div className="space-y-3">
      {rows.map(([skill, v]) => {
        const latest = v.latest ?? 0;
        const initial = v.initial;
        const improved = initial !== null && latest > initial;
        return (
          <div key={skill}>
            <div className="mb-1 flex items-center justify-between text-xs">
              <span className="font-semibold text-slate-700">{skill}</span>
              <span
                className={cn(
                  "font-bold",
                  improved ? "text-emerald-600" : "text-slate-500",
                )}
              >
                {initial !== null && initial !== latest
                  ? `${initial}% → ${latest}%`
                  : `${latest}%`}
              </span>
            </div>
            <div className="relative h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
              <div
                className={cn(
                  "absolute inset-y-0 left-0 rounded-full",
                  improved ? "bg-emerald-500" : "bg-indigo-500",
                )}
                style={{ width: `${latest}%` }}
              />
              {initial !== null && improved && (
                <div
                  className="absolute inset-y-0 left-0 rounded-full bg-indigo-200"
                  style={{ width: `${initial}%` }}
                />
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
