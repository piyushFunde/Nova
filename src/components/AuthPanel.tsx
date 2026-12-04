"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";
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
    <div className="min-h-screen bg-[#101014] text-[#eeedf3] flex flex-col items-center justify-center px-4 py-10 relative overflow-hidden">
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse at 70% 25%, rgba(86, 62, 137, 0.2), transparent 40%), radial-gradient(ellipse at 20% 75%, rgba(70, 56, 114, 0.14), transparent 36%)",
        }}
      />

      <div className="relative z-10 w-full max-w-md rounded-2xl border border-white/10 bg-[#17161d]/95 p-7 shadow-2xl">
        <div className="flex items-center justify-between mb-6">
          <Link href="/" className="flex items-center gap-2.5 font-bold tracking-tight text-lg">
            <span className="grid h-8 w-8 place-items-center rounded-lg bg-[#c3a6ff] text-[#191322] text-sm font-bold">
              N
            </span>
            <span>Nova</span>
          </Link>
          <Link href="/" className="text-xs text-[#9a98a5] hover:text-white transition-colors">
            &larr; Home
          </Link>
        </div>

        <h1 className="text-xl font-semibold tracking-tight text-[#f5f3f8]">
          {mode === "login" ? "Welcome back" : "Create your account"}
        </h1>
        <p className="mt-1.5 text-sm text-[#9a98a5]">
          {mode === "login"
            ? "Sign in to continue your saved conversations."
            : "Start chatting with Nova and save your history."}
        </p>

        <div className="mt-5 grid grid-cols-2 gap-1 rounded-xl border border-white/10 bg-[#111016] p-1">
          <button
            type="button"
            onClick={() => {
              setMode("login");
              setError(null);
            }}
            className={`rounded-lg py-2 text-xs font-semibold transition-colors ${
              mode === "login"
                ? "bg-[#c3a6ff] text-[#191322]"
                : "text-[#9a98a5] hover:text-white"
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
            className={`rounded-lg py-2 text-xs font-semibold transition-colors ${
              mode === "register"
                ? "bg-[#c3a6ff] text-[#191322]"
                : "text-[#9a98a5] hover:text-white"
            }`}
          >
            Create account
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div>
            <label htmlFor="auth-email" className="block text-xs font-medium text-[#cfcdd8] mb-1.5">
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
              className="w-full rounded-xl border border-white/12 bg-[#111016] px-3.5 py-2.5 text-sm text-[#eeedf3] placeholder-[#6f6d78] outline-none focus:border-[#c3a6ff]/60"
            />
          </div>

          <div>
            <label htmlFor="auth-password" className="block text-xs font-medium text-[#cfcdd8] mb-1.5">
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
              className="w-full rounded-xl border border-white/12 bg-[#111016] px-3.5 py-2.5 text-sm text-[#eeedf3] placeholder-[#6f6d78] outline-none focus:border-[#c3a6ff]/60"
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
            className="w-full rounded-xl bg-[#c3a6ff] py-2.5 text-sm font-bold text-[#191322] transition-colors hover:bg-[#d3bbff] disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {submitting
              ? mode === "login"
                ? "Signing in..."
                : "Creating account..."
              : mode === "login"
                ? "Sign in"
                : "Create account"}
          </button>
        </form>
      </div>
    </div>
  );
}
