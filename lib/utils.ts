import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export const SUBJECT_COLORS: Record<string, string> = {
  Math: "bg-sky-100 text-sky-700 border-sky-200",
  English: "bg-orange-100 text-orange-700 border-orange-200",
  Science: "bg-emerald-100 text-emerald-700 border-emerald-200",
};

export interface SubjectTone {
  /** Semi-translucent card background tint over the page background. */
  bg: string;
  border: string;
  text: string;
  soft: string;
}

const NEUTRAL_TONE: SubjectTone = {
  bg: "bg-white",
  border: "border-slate-200",
  text: "text-slate-700",
  soft: "bg-slate-50",
};

/** Bright but soft subject hues: English = orange, Math = blue,
 * Science (general) = mint green. Applied as translucent tints. */
export function subjectTone(subject?: string | null): SubjectTone {
  const s = (subject ?? "").toLowerCase();
  if (s.includes("english") || s.includes("reading") || s.includes("writing")) {
    return {
      bg: "bg-orange-100/50",
      border: "border-orange-200/80",
      text: "text-orange-700",
      soft: "bg-orange-50",
    };
  }
  if (s.includes("math")) {
    return {
      bg: "bg-sky-100/50",
      border: "border-sky-200/80",
      text: "text-sky-700",
      soft: "bg-sky-50",
    };
  }
  if (s.includes("science")) {
    return {
      bg: "bg-emerald-100/50",
      border: "border-emerald-200/80",
      text: "text-emerald-700",
      soft: "bg-emerald-50",
    };
  }
  return NEUTRAL_TONE;
}

export function initialsOf(name: string): string {
  return name
    .split(" ")
    .map((p) => p[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}
