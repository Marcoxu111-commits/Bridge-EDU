"use client";

import { FormPage } from "@/components/landing/form-page";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useEffect, useState } from "react";
import { supabaseBrowser } from "@/lib/supabase/client";
import { useSession } from "@/lib/hooks/use-session";
import { Button, Card, CardBody, CardHeader, Spinner } from "@/components/ui/core";
import { Field, Input } from "@/components/ui/form";
import { Alert } from "@/components/ui/core";

export default function LoginPage() {
  const router = useRouter();
  const { me, isLoading, refresh, demoMode } = useSession();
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
    try {
      const client = supabaseBrowser();
      if (demoMode || !client) throw new Error("Sign-in is unavailable until Bridge EDU is connected to its account service.");
      const { error } = await client.auth.signInWithPassword({ email: email.trim(), password });
      if (error) throw error;
      await refresh();
      router.replace("/dashboard");
    } catch (error) {
      setError(error instanceof Error ? error.message : "Could not sign in.");
    } finally {
      setBusy(false);
    }
  }

  if (isLoading || me) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <Spinner />
      </div>
    );
  }

  return (
    <FormPage title="Sign in" intro="Welcome back to Bridge EDU.">
      <Card className="w-full max-w-xl">
        <CardHeader title="Your account" />
        <CardBody>
          <form onSubmit={signInLive} className="space-y-4">
            {error && <Alert tone="danger">{error}</Alert>}
            <Field label="Email" htmlFor="login-email" required>
              <Input
    id="login-email"
                type="email"
                autoComplete="username"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.org"
                required
              />
            </Field>
            <Field label="Password" htmlFor="login-password" required>
              <Input
    id="login-password"
                type="password"
                autoComplete="current-password"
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
    </FormPage>
  );
}
