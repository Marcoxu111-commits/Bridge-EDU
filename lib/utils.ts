import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export const SUBJECT_COLORS: Record<string, string> = {
  Math: "bg-sky-100 text-sky-700 border-sky-200",
  English: "bg-violet-100 text-violet-700 border-violet-200",
  Science: "bg-emerald-100 text-emerald-700 border-emerald-200",
};

export function initialsOf(name: string): string {
  return name
    .split(" ")
    .map((p) => p[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}
