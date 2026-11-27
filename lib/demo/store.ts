import { buildSeed, type DemoData } from "@/lib/demo/seed";

/**
 * In-memory demo store. Used only when Supabase env vars are unset (demo
 * mode). Data resets when the server restarts — that is a feature of a
 * throwaway demo, and every real deployment configures Supabase instead.
 */
const g = globalThis as unknown as { __bridgeDemoData?: DemoData };

export function demoStore(): DemoData {
  if (!g.__bridgeDemoData) {
    g.__bridgeDemoData = buildSeed();
  }
  return g.__bridgeDemoData;
}

export function resetDemoStore(): DemoData {
  g.__bridgeDemoData = buildSeed();
  return g.__bridgeDemoData;
}

export function nextId(prefix: string): string {
  return `${prefix}-${Math.random().toString(36).slice(2, 10)}`;
}
