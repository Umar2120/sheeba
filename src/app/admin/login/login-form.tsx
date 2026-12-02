"use client";

import { useActionState, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  LockKeyhole,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import Link from "next/link";
import { signIn, requestPasswordReset, type AuthFormState } from "@/app/actions/auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

const initialState: AuthFormState = {};

export default function LoginForm({ nextPath }: { nextPath: string }) {
  const [loginState, loginAction, isLoginPending] = useActionState(signIn, initialState);
  const [resetState, resetAction, isResetPending] = useActionState(
    requestPasswordReset,
    initialState
  );
  const [showReset, setShowReset] = useState(false);

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-cream px-4 py-10 sm:px-8">
      <div className="pointer-events-none absolute -left-36 top-12 h-96 w-96 rounded-full bg-gold/10 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-40 -right-20 h-[30rem] w-[30rem] rounded-full bg-primary/10 blur-3xl" />

      <div className="relative w-full max-w-6xl">
        <Link
          href="/"
          className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-text-medium transition hover:text-primary"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to website
        </Link>

        <div className="grid overflow-hidden rounded-[2rem] border border-border/70 bg-white shadow-[0_30px_90px_-40px_rgba(74,38,12,0.35)] lg:min-h-[620px] lg:grid-cols-[1.05fr_0.95fr]">
          <section className="relative order-2 flex flex-col justify-between overflow-hidden bg-gradient-to-br from-primary-dark via-primary to-[#a95b25] p-8 text-white sm:p-12 lg:order-1 lg:p-14">
            <div className="pointer-events-none absolute -right-24 -top-20 h-80 w-80 rounded-full border border-white/10" />
            <div className="pointer-events-none absolute -right-10 -top-6 h-52 w-52 rounded-full border border-white/10" />
            <div className="pointer-events-none absolute -bottom-28 -left-20 h-80 w-80 rounded-full bg-gold/10 blur-2xl" />
            <div className="relative">
              <Link href="/" className="inline-flex items-center gap-3">
                <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/10 ring-1 ring-white/20">
                  <Sparkles className="h-6 w-6 text-gold" />
                </span>
                <span className="font-display text-xl font-bold">Sheeba Dastar Khwan</span>
              </Link>
            </div>

            <div className="relative py-12 lg:py-16">
              <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-xs font-semibold tracking-[0.14em] text-white/85 uppercase">
                <ShieldCheck className="h-4 w-4 text-gold" />
                A warm welcome back
              </div>
              <h1 className="max-w-lg font-display text-4xl font-bold leading-tight sm:text-5xl">
                Every great celebration begins with thoughtful planning.
              </h1>
              <p className="mt-5 max-w-md text-base leading-7 text-white/75">
                Sign in to manage your events, customers, enquiries, and menu.
              </p>
            </div>

            <div className="relative flex items-center gap-3 border-t border-white/15 pt-6 text-sm text-white/65">
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10">
                <LockKeyhole className="h-4 w-4 text-gold" />
              </span>
              Your event workspace, all in one place
            </div>
          </section>

          <section className="order-1 flex items-center justify-center p-7 sm:p-12 lg:order-2 lg:p-14">
            <div className="w-full max-w-md">
              <div className="mb-8">
                <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                  <LockKeyhole className="h-5 w-5" />
                </div>
                <p className="text-sm font-semibold tracking-[0.16em] text-secondary uppercase">
                  Secure administrator access
                </p>
                <h2 className="mt-2 font-display text-3xl font-bold text-text-dark sm:text-4xl">
                  {showReset ? "Reset your password" : "Sign in to continue"}
                </h2>
                <p className="mt-3 text-sm leading-6 text-text-medium">
                  {showReset
                    ? "Enter your administrator email and we will send a reset link."
                    : "Use the administrator account created for your workspace."}
                </p>
              </div>

              {showReset ? (
                <form action={resetAction} className="space-y-5">
                  {resetState.error && (
                    <p role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
                      {resetState.error}
                    </p>
                  )}
                  {resetState.success && (
                    <p role="status" className="rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-800">
                      {resetState.success}
                    </p>
                  )}
                  <div className="space-y-2">
                    <label htmlFor="reset-email" className="text-sm font-semibold text-text-dark">
                      Administrator email
                    </label>
                    <Input
                      id="reset-email"
                      name="email"
                      type="email"
                      autoComplete="email"
                      required
                      maxLength={254}
                      placeholder="you@example.com"
                      className="h-12 rounded-xl border-border bg-cream/40 px-4"
                    />
                  </div>
                  <Button
                    type="submit"
                    disabled={isResetPending}
                    className="h-12 w-full rounded-xl bg-gradient-to-r from-primary to-primary-dark text-base font-semibold"
                  >
                    {isResetPending ? "Sending link..." : "Send reset link"}
                  </Button>
                  <button
                    type="button"
                    onClick={() => setShowReset(false)}
                    className="w-full text-sm font-semibold text-primary hover:underline"
                  >
                    Back to sign in
                  </button>
                </form>
              ) : (
                <form action={loginAction} className="space-y-5">
                  <input type="hidden" name="next" value={nextPath} />
                  {loginState.error && (
                    <p role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
                      {loginState.error}
                    </p>
                  )}
                  <div className="space-y-2">
                    <label htmlFor="email" className="text-sm font-semibold text-text-dark">
                      Administrator email
                    </label>
                    <Input
                      id="email"
                      name="email"
                      type="email"
                      autoComplete="username"
                      required
                      maxLength={254}
                      placeholder="you@example.com"
                      className="h-12 rounded-xl border-border bg-cream/40 px-4"
                    />
                  </div>
                  <div className="space-y-2">
                    <label htmlFor="password" className="text-sm font-semibold text-text-dark">
                      Password
                    </label>
                    <Input
                      id="password"
                      name="password"
                      autoComplete="current-password"
                      placeholder="Enter your password"
                      type="password"
                      required
                      maxLength={256}
                      className="h-12 rounded-xl border-border bg-cream/40 px-4"
                    />
                  </div>
                  <Button
                    type="submit"
                    disabled={isLoginPending}
                    className="group mt-2 h-12 w-full rounded-xl bg-gradient-to-r from-primary to-primary-dark text-base font-semibold shadow-lg shadow-primary/15 transition hover:-translate-y-0.5 hover:shadow-xl disabled:cursor-not-allowed disabled:opacity-70"
                  >
                    {isLoginPending ? "Signing you in..." : "Sign in"}
                    {!isLoginPending && (
                      <ArrowRight className="ml-2 h-4 w-4 transition-transform group-hover:translate-x-1" />
                    )}
                  </Button>
                  <button
                    type="button"
                    onClick={() => setShowReset(true)}
                    className="w-full text-sm font-semibold text-primary hover:underline"
                  >
                    Forgot password?
                  </button>
                </form>
              )}

              <p className="mt-7 border-t border-border/70 pt-6 text-center text-sm leading-6 text-text-light">
                Accounts are provisioned manually by your administrator. Public signup is disabled.
              </p>
            </div>
          </section>
        </div>
      </div>
    </main>
  );
}
