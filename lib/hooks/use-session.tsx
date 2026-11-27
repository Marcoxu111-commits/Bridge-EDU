"use client";

import { createContext, useContext, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { apiGet, apiPost } from "@/lib/api-client";
import type { Profile, StudentProfile, TutorProfile } from "@/lib/types";

export interface Me {
  profile: Profile;
  student: StudentProfile | null;
  tutor: TutorProfile | null;
  demoMode: boolean;
  videoConfigured: boolean;
  demoAccounts?: { id: string; full_name: string; role: string }[];
}

interface SessionValue {
  me: Me | null;
  isLoading: boolean;
  refresh: () => void;
  signOut: () => Promise<void>;
}

const SessionContext = createContext<SessionValue>({
  me: null,
  isLoading: true,
  refresh: () => {},
  signOut: async () => {},
});

export function SessionProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const query = useQuery({
    queryKey: ["me"],
    queryFn: () => apiGet<Me>("/api/auth/me"),
    retry: false,
    staleTime: 60_000,
  });

  const value: SessionValue = {
    me: query.data ?? null,
    isLoading: query.isLoading,
    refresh: () => queryClient.invalidateQueries({ queryKey: ["me"] }),
    signOut: async () => {
      await apiPost("/api/auth/signout");
      queryClient.clear();
      router.push("/");
    },
  };
  return (
    <SessionContext.Provider value={value}>{children}</SessionContext.Provider>
  );
}

export function useSession(): SessionValue {
  return useContext(SessionContext);
}
