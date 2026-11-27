"use client";

import { useRouter } from "next/navigation";
import Link from "next/link";
import { useEffect, useState } from "react";
import { GraduationCap, HandHeart, ShieldCheck } from "lucide-react";
import { apiPost } from "@/lib/api-client";
import { supabaseBrowser } from "@/lib/supabase/client";
import { useSession } from "@/lib/hooks/use-session";
import { Button, Card, CardBody, CardHeader, Spinner } from "@/components/ui/core";
import { Field, Input } from "@/components/ui/form";
import { Alert } from "@/components/ui/core";

const ROLE_LABEL: Record<string, string> = {
  student: "Student",
  tutor: "Tutor",
  admin: "Admin",
};
const ROLE_ICON: Record<string, typeof GraduationCap> = {
  student: GraduationCap,
  tutor: HandHeart,
  admin: ShieldCheck,
};

export default function LoginPage() {
  const router = useRouter();
  const { me, isLoading, refresh } = useSession();
  const demoAccounts: { id: string; full_name: string; role: string }[] =
    me?.demoAccounts ?? [];
  const demoMode = me?.demoMode ?? null;
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (me) router.replace("/dashboard");
  }, [me, router]);

  async function signInLive(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setBusy(true);
    const client = supabaseBrowser();
    if (!client) {
      setError("Supabase is not configured yet. Add your keys to .env.local.");
      setBusy(false);
      return;
    }
    const { error: err } = await client.auth.signInWithPassword({
      email,
      password,
    });
    setBusy(false);
    if (err) {
      setError(err.message);
      return;
    }
    await refresh();
    router.replace("/dashboard");
  }

  async function signInDemo(userId: string) {
    setBusy(true);
    await apiPost("/api/auth/demo", { user_id: userId });
    await refresh();
    setBusy(false);
    router.replace("/dashboard");
  }

  if (isLoading || me) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <Spinner />
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-gradient-to-b from-indigo-50 to-white px-4 py-12">
      <Link href="/" className="mb-8 flex items-center gap-2">
        <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-600 font-extrabold text-white">
          B
        </span>
        <span className="text-xl font-extrabold tracking-tight">Bridge EDU</span>
      </Link>

      {demoMode ? (
        <div className="w-full max-w-xl">
          <Card>
            <CardHeader
              title="Sign in to the demo"
              subtitle="This instance runs in demo mode with a seeded dataset. Pick an account to explore that role."
            />
            <CardBody className="space-y-3">
              {demoAccounts.map((acct: { id: string; full_name: string; role: string }) => {
                const Icon = ROLE_ICON[acct.role] ?? GraduationCap;
                return (
                  <button
                    key={acct.id}
                    onClick={() => signInDemo(acct.id)}
                    disabled={busy}
                    className="flex w-full items-center gap-4 rounded-xl border border-slate-200 bg-white p-4 text-left transition-colors hover:border-indigo-300 hover:bg-indigo-50/50 disabled:opacity-50"
                  >
                    <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                      <Icon className="h-5 w-5" />
                    </span>
                    <span className="flex-1">
                      <span className="block font-bold text-slate-900">
                        {acct.full_name}
                      </span>
                      <span className="block text-xs font-semibold text-slate-500">
                        {ROLE_LABEL[acct.role] ?? acct.role} account
                      </span>
                    </span>
                    <span className="text-xs font-bold text-indigo-600">
                      Enter →
                    </span>
                  </button>
                );
              })}
            </CardBody>
          </Card>
          <p className="mt-4 text-center text-xs text-slate-500">
            To go live, create a Supabase project and fill in{" "}
            <code className="rounded bg-slate-100 px-1">.env.local</code> — see
            the README.
          </p>
        </div>
      ) : (
        <Card className="w-full max-w-md">
          <CardHeader title="Sign in" subtitle="Welcome back to Bridge EDU" />
          <CardBody>
            <form onSubmit={signInLive} className="space-y-4">
              {error && <Alert tone="danger">{error}</Alert>}
              <Field label="Email" required>
                <Input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.org"
                  required
                />
              </Field>
              <Field label="Password" required>
                <Input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  required
                />
              </Field>
              <Button type="submit" loading={busy} className="w-full">
                Sign in
              </Button>
            </form>
            <p className="mt-4 text-center text-sm text-slate-500">
              New here?{" "}
              <Link href="/register/student" className="font-bold text-indigo-600 hover:underline">
                Register as a student
              </Link>{" "}
              or{" "}
              <Link href="/register/tutor" className="font-bold text-indigo-600 hover:underline">
                volunteer as a tutor
              </Link>
            </p>
          </CardBody>
        </Card>
      )}
    </div>
  );
}
