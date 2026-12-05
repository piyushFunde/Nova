"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";
import { RadialLogo } from "@/components/RadialLogo";
import { ApiError, AuthSession, authenticate } from "@/services/api";

interface AuthPanelProps {
  onAuthenticated: (session: AuthSession) => void;
}

export function AuthPanel({ onAuthenticated }: AuthPanelProps) {
  const [mode, setMode] = useState<"login" | "register">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);

    const trimmedEmail = email.trim();
    if (!trimmedEmail || password.length < 8) {
      setError("Enter a valid email and a password of at least 8 characters.");
      return;
    }

    setSubmitting(true);
    try {
      const session = await authenticate(mode, trimmedEmail, password);
      onAuthenticated(session);
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.message);
      } else {
        setError("Unable to reach the server. Please try again.");
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#0c0c0c] text-[#fafafa] flex flex-col items-center justify-center px-4 py-10 relative overflow-hidden">
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse at 18% 20%, rgba(255, 212, 0, 0.08), transparent 42%), radial-gradient(ellipse at 82% 80%, rgba(120, 208, 205, 0.09), transparent 42%)",
        }}
      />

      <div className="relative z-10 w-full max-w-md isolate">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 -bottom-1 -z-10 rounded-2xl opacity-90 blur-[0.5px]"
          style={{
            background:
              "linear-gradient(90deg, #ffe776 0%, #ffd400 22%, #ffd000 40%, #c9c93c 60%, #86ca8a 76%, #78d0cd 100%)",
          }}
        />

        <div className="rounded-2xl border border-white/[0.08] bg-[#111111] p-7 shadow-[0_2px_40px_rgba(0,0,0,0.6),inset_0_1px_0_rgba(255,255,255,0.04)]">
          <div className="flex items-center justify-between mb-6">
            <Link href="/" className="flex items-center gap-2.5 font-medium tracking-tight text-base text-[#fafafa]">
              <RadialLogo className="h-8 w-8" />
              <span>Nova</span>
            </Link>
            <Link href="/" className="text-xs text-[#9e9e9e] hover:text-[#f2f2f2] transition-colors">
              &larr; Home
            </Link>
          </div>

          <h1 className="text-xl font-medium tracking-tight text-[#fafafa]">
            {mode === "login" ? "Welcome back" : "Create your account"}
          </h1>
          <p className="mt-1.5 text-sm text-[#9e9e9e]">
            {mode === "login"
              ? "Sign in to continue your structured conversations."
              : "Start thinking clearly and save your history."}
          </p>

          <div className="mt-5 grid grid-cols-2 gap-1 rounded-full border border-white/[0.08] bg-[#0c0c0c] p-1">
            <button
              type="button"
              onClick={() => {
                setMode("login");
                setError(null);
              }}
              className={`rounded-full py-2 text-xs font-medium transition-colors ${
                mode === "login"
                  ? "bg-white text-[#0c0c0c]"
                  : "text-[#bcbcbc] hover:text-white"
              }`}
            >
              Sign in
            </button>
            <button
              type="button"
              onClick={() => {
                setMode("register");
                setError(null);
              }}
              className={`rounded-full py-2 text-xs font-medium transition-colors ${
                mode === "register"
                  ? "bg-white text-[#0c0c0c]"
                  : "text-[#bcbcbc] hover:text-white"
              }`}
            >
              Create account
            </button>
          </div>

          <form onSubmit={handleSubmit} className="mt-5 space-y-4">
            <div>
              <label htmlFor="auth-email" className="block text-xs font-medium text-[#bcbcbc] mb-1.5">
                Email
              </label>
              <input
                id="auth-email"
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full rounded-xl border border-white/10 bg-[#0c0c0c] px-3.5 py-2.5 text-sm text-[#fafafa] placeholder-[#6b6b6d] outline-none focus:border-[#ffd400]/60 transition-colors"
              />
            </div>

            <div>
              <label htmlFor="auth-password" className="block text-xs font-medium text-[#bcbcbc] mb-1.5">
                Password
              </label>
              <input
                id="auth-password"
                type="password"
                required
                minLength={8}
                maxLength={72}
                autoComplete={mode === "login" ? "current-password" : "new-password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Minimum 8 characters"
                className="w-full rounded-xl border border-white/10 bg-[#0c0c0c] px-3.5 py-2.5 text-sm text-[#fafafa] placeholder-[#6b6b6d] outline-none focus:border-[#78d0cd]/60 transition-colors"
              />
            </div>

            {error && (
              <div
                role="alert"
                className="rounded-xl border border-red-400/30 bg-red-500/10 px-3.5 py-2.5 text-xs text-red-200"
              >
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full rounded-full bg-white py-2.5 text-sm font-medium text-[#0c0c0c] transition-colors hover:bg-[#ededed] active:scale-[0.99] disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {submitting
                ? mode === "login"
                  ? "Signing in..."
                  : "Creating account..."
                : mode === "login"
                  ? "Sign in"
                  : "Start Free"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
