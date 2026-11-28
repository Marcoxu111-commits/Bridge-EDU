import { NextResponse, type NextRequest } from "next/server";
import { getCurrentUser } from "@/lib/auth/server";
import { isDemoMode, isVideoConfigured } from "@/lib/supabase/server";
import { demoStore } from "@/lib/demo/store";

export async function GET(req: NextRequest) {
  const user = await getCurrentUser(req);
  const base = {
    demoMode: isDemoMode(),
    videoConfigured: isVideoConfigured(),
    /** Explicit null so clients can distinguish "signed out" from a payload
     * that simply has no user fields. */
    profile: null,
  };
  if (!user) {
    if (isDemoMode()) {
      const accounts = demoStore()
        .profiles.filter((p) =>
          p.role === "admin" ||
          (p.role === "tutor" &&
            demoStore().tutors.find((t) => t.user_id === p.id)?.status ===
              "active") ||
          p.role === "student",
        )
        .map((p) => ({ id: p.id, full_name: p.full_name, role: p.role }));
      return NextResponse.json({ ...base, demoAccounts: accounts });
    }
    return NextResponse.json(base);
  }
  return NextResponse.json({ ...base, ...user });
}
