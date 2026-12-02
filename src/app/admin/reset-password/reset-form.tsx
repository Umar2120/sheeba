"use client";

import { useActionState } from "react";
import Link from "next/link";
import { updatePassword, type AuthFormState } from "@/app/actions/auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

const initialState: AuthFormState = {};

export default function ResetPasswordForm() {
  const [state, action, pending] = useActionState(updatePassword, initialState);

  return (
    <main className="flex min-h-screen items-center justify-center bg-cream px-4 py-12">
      <section className="w-full max-w-md rounded-3xl border border-border bg-white p-8 shadow-xl sm:p-10">
        <p className="text-sm font-semibold uppercase tracking-[0.16em] text-secondary">
          Administrator account
        </p>
        <h1 className="mt-2 font-display text-3xl font-bold text-text-dark">
          Choose a new password
        </h1>
        <p className="mt-3 text-sm leading-6 text-text-medium">
          Use at least 12 characters. Your new password will replace the old one.
        </p>
        <form action={action} className="mt-7 space-y-5">
          {state.error && (
            <p role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
              {state.error}
            </p>
          )}
          <div className="space-y-2">
            <label htmlFor="new-password" className="text-sm font-semibold text-text-dark">
              New password
            </label>
            <Input
              id="new-password"
              name="password"
              type="password"
              autoComplete="new-password"
              minLength={12}
              maxLength={128}
              required
            />
          </div>
          <Button type="submit" disabled={pending} className="w-full">
            {pending ? "Updating..." : "Update password"}
          </Button>
        </form>
        <p className="mt-6 text-center text-sm text-text-light">
          <Link href="/admin/login" className="font-semibold text-primary hover:underline">
            Return to sign in
          </Link>
        </p>
      </section>
    </main>
  );
}
