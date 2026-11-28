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
  /** Connection flags from the raw payload — valid signed in or out. */
  demoMode: boolean;
  videoConfigured: boolean;
  /** Demo accounts offered on the login page in demo mode. */
  demoAccounts: { id: string; full_name: string; role: string }[];
  refresh: () => void;
  signOut: () => Promise<void>;
}

const SessionContext = createContext<SessionValue>({
  me: null,
  isLoading: true,
  demoMode: false,
  videoConfigured: false,
  demoAccounts: [],
  refresh: () => {},
  signOut: async () => {},
});

export function SessionProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const query = useQuery({
    queryKey: ["me"],
    queryFn: () =>
      apiGet<
        Partial<Me> & { profile: Profile | null; demoAccounts?: SessionValue["demoAccounts"] }
      >("/api/auth/me"),
    retry: false,
    staleTime: 60_000,
  });

  const raw = query.data ?? null;
  const me = raw?.profile ? (raw as Me) : null;
  const value: SessionValue = {
    me,
    isLoading: query.isLoading,
    demoMode: raw?.demoMode ?? false,
    videoConfigured: raw?.videoConfigured ?? false,
    demoAccounts: raw?.demoAccounts ?? [],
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
