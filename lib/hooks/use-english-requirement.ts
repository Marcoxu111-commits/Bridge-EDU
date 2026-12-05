"use client";

import { useQuery } from "@tanstack/react-query";
import { apiGet } from "@/lib/api-client";
import { hasCompletedEnglish } from "@/lib/diagnostics/english-requirement";
import type { AssessmentAttempt } from "@/lib/types";
import { useSession } from "./use-session";

export function useEnglishRequirement() {
  const { me } = useSession();
  const isStudent = me?.profile.role === "student";
  const query = useQuery({
    queryKey: ["assessments", "mine"],
    queryFn: () => apiGet<{ attempts: AssessmentAttempt[] }>("/api/assessments"),
    enabled: isStudent,
  });
  return {
    attempts: query.data?.attempts,
    locked: isStudent && !hasCompletedEnglish(query.data?.attempts),
  };
}
