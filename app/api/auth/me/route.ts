import { NextResponse, type NextRequest } from "next/server";
import { getCurrentUser } from "@/lib/auth/server";
import { isDemoMode, isVideoConfigured } from "@/lib/supabase/server";

export async function GET(req: NextRequest) {
  const user = await getCurrentUser(req);
  const base = {
    demoMode: isDemoMode(),
    videoConfigured: isVideoConfigured(),
    /** Explicit null so clients can distinguish "signed out" from a payload
     * that simply has no user fields. */
    profile: null,
  };
  if (!user) return NextResponse.json(base);
  return NextResponse.json({ ...base, ...user });
}
