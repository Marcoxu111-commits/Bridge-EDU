import type { AssessmentAttempt } from "@/lib/types";

export const ENGLISH_REQUIRED_MESSAGE =
  "Complete the English diagnostic before booking or joining a lesson.";

export function hasCompletedEnglish(attempts: AssessmentAttempt[] = []): boolean {
  return attempts.some((attempt) => attempt.subject === "english" && Boolean(attempt.submitted_at));
}
