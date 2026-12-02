"use client";

import { useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  LockKeyhole,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import Link from "next/link";

export default function LoginPage() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const credentials: Record<string, string> = {
    admin: "admin123",
    client: "client123",
  };

  const handleLogin = async () => {
    setIsLoading(true);
    setError("");

    await new Promise((resolve) => setTimeout(resolve, 1000));

    if (credentials[username] === password) {
      localStorage.setItem("sheeba-auth", username);
      const landing = username === "admin" ? "/admin" : "/";
      window.location.href = landing;
    } else {
      setError("Invalid username or password");
      setIsLoading(false);
    }
  };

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
                <span className="font-display text-xl font-bold">
                  Sheeba Dastar Khwan
                </span>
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
                Sign in to manage clients, explore your event menu, and prepare
                everything for your next memorable occasion.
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
                  Secure access
                </p>
                <h2 className="mt-2 font-display text-3xl font-bold text-text-dark sm:text-4xl">
                  Sign in to continue
                </h2>
                <p className="mt-3 text-sm leading-6 text-text-medium">
                  Enter your account details to open your Sheeba workspace.
                </p>
              </div>

              {error && (
                <div
                  role="alert"
                  className="mb-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-800"
                >
                  {error}
                </div>
              )}

              <form
                className="space-y-5"
                onSubmit={(event) => {
                  event.preventDefault();
                  handleLogin();
                }}
              >
                <div className="space-y-2">
                  <label
                    htmlFor="username"
                    className="text-sm font-semibold text-text-dark"
                  >
                    Username
                  </label>
                  <Input
                    id="username"
                    autoComplete="username"
                    placeholder="Enter your username"
                    value={username}
                    onChange={(event) => setUsername(event.target.value)}
                    required
                    className="h-12 rounded-xl border-border bg-cream/40 px-4"
                  />
                </div>

                <div className="space-y-2">
                  <label
                    htmlFor="password"
                    className="text-sm font-semibold text-text-dark"
                  >
                    Password
                  </label>
                  <Input
                    id="password"
                    autoComplete="current-password"
                    placeholder="Enter your password"
                    type="password"
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                    required
                    className="h-12 rounded-xl border-border bg-cream/40 px-4"
                  />
                </div>

                <Button
                  type="submit"
                  disabled={isLoading}
                  className="group mt-2 h-12 w-full rounded-xl bg-gradient-to-r from-primary to-primary-dark text-base font-semibold shadow-lg shadow-primary/15 transition hover:-translate-y-0.5 hover:shadow-xl disabled:cursor-not-allowed disabled:opacity-70"
                >
                  {isLoading ? "Signing you in..." : "Sign in"}
                  {!isLoading && (
                    <ArrowRight className="ml-2 h-4 w-4 transition-transform group-hover:translate-x-1" />
                  )}
                </Button>
              </form>

              <p className="mt-7 border-t border-border/70 pt-6 text-center text-sm leading-6 text-text-light">
                Need access? Contact your administrator to get an account.
              </p>
            </div>
          </section>
        </div>
      </div>
    </main>
  );
}
