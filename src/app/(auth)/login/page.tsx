"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  HeartPulse,
  Lock,
  Mail,
  ShieldCheck,
} from "lucide-react";
import {
  createClient as createBrowserSupabase,
  isSupabaseConfigured,
} from "@/lib/supabase/client";

export default function LoginPage() {
  const router = useRouter();
  const liveSupabase = isSupabaseConfigured();

  const [passwordAction, setPasswordAction] = useState<"signin" | "signup">(
    "signin"
  );
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<{
    type: "info" | "error" | "success";
    text: string;
  } | null>(null);

  async function handlePasswordAuth(e: React.FormEvent) {
    e.preventDefault();
    setMessage(null);
    setLoading(true);

    try {
      if (!liveSupabase) {
        router.push("/");
        router.refresh();
        return;
      }

      const supabase = createBrowserSupabase();
      if (passwordAction === "signup") {
        const { data, error } = await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: {
            emailRedirectTo: `${window.location.origin}/`,
          },
        });
        if (error) throw error;
        if (data.session) {
          router.push("/");
          router.refresh();
          return;
        }
        setMessage({
          type: "success",
          text: "Account created! If email confirmation is enabled in Supabase, confirm your email (or disable 'Confirm email' in Supabase Auth → Providers → Email for instant sign-in).",
        });
      } else {
        const { error } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password,
        });
        if (error) throw error;
        router.push("/");
        router.refresh();
      }
    } catch (err) {
      setMessage({
        type: "error",
        text: err instanceof Error ? err.message : "Authentication failed.",
      });
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-screen flex-col justify-center bg-gradient-to-br from-slate-950 via-slate-900 to-teal-950 px-4 py-12">
      <div className="mx-auto w-full max-w-md">
        {/* Brand Header */}
        <div className="mb-8 text-center">
          <Link
            href="/"
            className="inline-flex items-center gap-2.5 text-white"
          >
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-teal-500 text-slate-950 shadow-lg shadow-teal-500/25">
              <HeartPulse className="h-6 w-6" />
            </div>
            <div className="text-left">
              <span className="block text-xl font-extrabold tracking-tight">
                AyuVansha
              </span>
              <span className="block text-xs font-medium text-teal-300">
                Multi-Generational Family Clinical Timeline
              </span>
            </div>
          </Link>
        </div>

        {/* Auth Card */}
        <div className="overflow-hidden rounded-3xl border border-slate-800 bg-slate-900/95 shadow-2xl">
          <div className="border-b border-slate-800 bg-slate-900 px-6 py-5">
            <h1 className="text-lg font-extrabold text-white">
              {passwordAction === "signin"
                ? "Caregiver Sign-In"
                : "Create Caregiver Account"}
            </h1>
            <p className="mt-1 text-xs text-slate-400">
              {passwordAction === "signin"
                ? "Sign in with your email and password to access your family workspace."
                : "Create your account to provision your private family health workspace."}
            </p>
          </div>

          <div className="p-6">
            <form onSubmit={handlePasswordAuth} className="space-y-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-300">
                  Caregiver Email Address
                </label>
                <div className="relative mt-1.5">
                  <Mail className="pointer-events-none absolute top-3 left-3.5 h-4 w-4 text-slate-400" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full rounded-xl border border-slate-700 bg-slate-950/70 py-2.5 pr-4 pl-10 text-sm font-medium text-white placeholder:text-slate-500 focus:border-teal-500 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-300">
                  Password
                </label>
                <div className="relative mt-1.5">
                  <Lock className="pointer-events-none absolute top-3 left-3.5 h-4 w-4 text-slate-400" />
                  <input
                    type="password"
                    required
                    minLength={6}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full rounded-xl border border-slate-700 bg-slate-950/70 py-2.5 pr-4 pl-10 text-sm font-medium text-white placeholder:text-slate-500 focus:border-teal-500 focus:outline-none"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-teal-600 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-teal-500 disabled:opacity-50"
              >
                <span>
                  {loading
                    ? "Please wait..."
                    : passwordAction === "signin"
                    ? "Sign In to Family Workspace"
                    : "Create Account & Open Workspace"}
                </span>
                <ArrowRight className="h-4 w-4" />
              </button>

              <button
                type="button"
                onClick={() => {
                  setPasswordAction(
                    passwordAction === "signin" ? "signup" : "signin"
                  );
                  setMessage(null);
                }}
                className="w-full text-center text-xs font-semibold text-teal-400 hover:text-teal-300"
              >
                {passwordAction === "signin"
                  ? "New here? Create an account"
                  : "Already have an account? Sign in"}
              </button>
            </form>

            {message && (
              <div
                className={`mt-4 rounded-xl border p-3.5 text-xs font-medium ${
                  message.type === "error"
                    ? "border-rose-500/40 bg-rose-950/60 text-rose-200"
                    : message.type === "success"
                    ? "border-emerald-500/40 bg-emerald-950/60 text-emerald-200"
                    : "border-amber-500/40 bg-amber-950/60 text-amber-200"
                }`}
              >
                {message.text}
              </div>
            )}

            {!liveSupabase && (
              <div className="mt-6 border-t border-slate-800 pt-4">
                <Link
                  href="/"
                  className="flex w-full items-center justify-center gap-2 rounded-xl border border-slate-700 bg-slate-800/60 py-2.5 text-xs font-bold text-slate-200 transition hover:bg-slate-800"
                >
                  <ShieldCheck className="h-4 w-4 text-teal-400" />
                  <span>
                    Explore Sharma 3-Gen Demo Workspace &amp; Doctor QR Brief
                  </span>
                </Link>
              </div>
            )}
          </div>

          <div className="flex items-center justify-center gap-2 border-t border-slate-800 bg-slate-900/80 px-6 py-3 text-[11px] font-medium text-slate-400">
            <Lock className="h-3.5 w-3.5 text-teal-400" />
            <span>
              Row-Level Security (RLS) Isolated • Zero-Login Expiring Doctor QR
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
