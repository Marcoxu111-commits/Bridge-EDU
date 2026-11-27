"use client";

import { useQuery } from "@tanstack/react-query";
import { apiGet } from "@/lib/api-client";

export interface DirectoryPerson {
  id: string;
  full_name: string;
  role: string;
  avatar_seed: string;
}

export function useDirectory() {
  const query = useQuery({
    queryKey: ["directory"],
    queryFn: () => apiGet<{ people: DirectoryPerson[] }>("/api/directory"),
    staleTime: 5 * 60_000,
  });
  const map = new Map((query.data?.people ?? []).map((p) => [p.id, p]));
  return {
    isLoading: query.isLoading,
    nameFor: (id: string | null) => (id ? (map.get(id)?.full_name ?? "Unknown") : null),
    avatarFor: (id: string | null) => (id ? map.get(id)?.avatar_seed : undefined),
    roleFor: (id: string | null) => (id ? map.get(id)?.role : undefined),
    get: (id: string) => map.get(id),
  };
}
