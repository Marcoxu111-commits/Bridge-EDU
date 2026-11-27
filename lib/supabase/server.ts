import { createClient, type SupabaseClient } from "@supabase/supabase-js";

export const isDemoMode = (): boolean =>
  !process.env.NEXT_PUBLIC_SUPABASE_URL ||
  !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
  !process.env.SUPABASE_SERVICE_ROLE_KEY;

export const isVideoConfigured = (): boolean =>
  Boolean(process.env.DAILY_API_KEY && process.env.DAILY_DOMAIN);

export const isAIConfigured = (): boolean =>
  Boolean(process.env.ANTHROPIC_API_KEY);

let adminClient: SupabaseClient<any> | null = null;

/** Server-side client with service-role privileges. Never import from client code. */
export function supabaseAdmin(): SupabaseClient<any> {
  if (isDemoMode()) {
    throw new Error("supabaseAdmin() called in demo mode");
  }
  if (!adminClient) {
    adminClient = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL as string,
      process.env.SUPABASE_SERVICE_ROLE_KEY as string,
      { auth: { persistSession: false, autoRefreshToken: false } },
    );
  }
  return adminClient;
}
