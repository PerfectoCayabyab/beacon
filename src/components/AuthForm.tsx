"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Activity } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

export default function AuthForm({ mode }: { mode: "login" | "signup" }) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setNotice(null);
    const supabase = createClient();
    const res =
      mode === "login"
        ? await supabase.auth.signInWithPassword({ email, password })
        : await supabase.auth.signUp({ email, password });
    setBusy(false);

    if (res.error) {
      setNotice(res.error.message);
      return;
    }
    if (mode === "signup" && !res.data.session) {
      setNotice("Check your email to confirm, then sign in.");
      return;
    }
    router.push("/dashboard");
    router.refresh();
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-6">
      <div className="w-full max-w-sm">
        <div className="flex items-center gap-2 justify-center mb-8">
          <Activity className="text-accent" size={26} />
          <span className="text-2xl font-bold">Beacon</span>
        </div>
        <form
          onSubmit={submit}
          className="bg-surface border border-border rounded-2xl p-6 flex flex-col gap-4"
        >
          <h1 className="text-lg font-semibold">
            {mode === "login" ? "Sign in" : "Create your account"}
          </h1>
          <label className="flex flex-col gap-1.5">
            <span className="text-xs font-semibold uppercase tracking-wide text-dim">Email</span>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="bg-surface-2 border border-border rounded-lg px-3 py-2.5 outline-none focus:border-accent"
              placeholder="you@company.com"
            />
          </label>
          <label className="flex flex-col gap-1.5">
            <span className="text-xs font-semibold uppercase tracking-wide text-dim">Password</span>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              className="bg-surface-2 border border-border rounded-lg px-3 py-2.5 outline-none focus:border-accent"
              placeholder="••••••••"
            />
          </label>
          {notice ? <p className="text-sm text-pending">{notice}</p> : null}
          <button
            type="submit"
            disabled={busy}
            className="bg-accent text-[#04222e] font-bold rounded-lg py-2.5 disabled:opacity-50"
          >
            {busy ? "…" : mode === "login" ? "Sign in" : "Create account"}
          </button>
          <p className="text-sm text-dim text-center">
            {mode === "login" ? (
              <>
                No account?{" "}
                <Link href="/signup" className="text-accent">
                  Sign up
                </Link>
              </>
            ) : (
              <>
                Have an account?{" "}
                <Link href="/login" className="text-accent">
                  Sign in
                </Link>
              </>
            )}
          </p>
        </form>
      </div>
    </div>
  );
}
