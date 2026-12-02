"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { getSupabaseEnvironment } from "@/lib/supabase/environment";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export type AuthFormState = {
  error?: string;
  success?: string;
};

const emailSchema = z.email().max(254);

export async function signIn(
  _previousState: AuthFormState,
  formData: FormData
): Promise<AuthFormState> {
  const email = emailSchema.safeParse(String(formData.get("email") ?? "").trim());
  const password = z.string().min(1).max(256).safeParse(formData.get("password"));

  if (!email.success || !password.success) {
    return { error: "Enter a valid email address and password." };
  }

  try {
    getSupabaseEnvironment();
  } catch (error) {
    return {
      error:
        error instanceof Error
          ? error.message
          : "Authentication is not configured.",
    };
  }

  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase.auth.signInWithPassword({
    email: email.data,
    password: password.data,
  });

  if (error || !data.user) {
    return { error: "Unable to sign in with those credentials." };
  }

  const { data: profile, error: profileError } = await supabase
    .from("admin_profiles")
    .select("is_active, role")
    .eq("user_id", data.user.id)
    .maybeSingle();

  if (profileError) {
    console.error("Could not verify the administrator profile:", profileError.message);
    await supabase.auth.signOut();
    return { error: "Unable to verify administrator access." };
  }

  if (!profile || !profile.is_active || profile.role !== "admin") {
    await supabase.auth.signOut();
    return { error: "This account is not authorized for administrator access." };
  }

  revalidatePath("/", "layout");
  const nextPath = String(formData.get("next") ?? "");
  redirect(/^\/admin(?:\/|$)/.test(nextPath) && nextPath !== "/admin/login" ? nextPath : "/admin");
}

export async function requestPasswordReset(
  _previousState: AuthFormState,
  formData: FormData
): Promise<AuthFormState> {
  const email = emailSchema.safeParse(String(formData.get("email") ?? "").trim());

  if (!email.success) {
    return { error: "Enter a valid email address." };
  }

  try {
    const supabase = await createSupabaseServerClient();
    const origin = new URL(
      process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"
    ).origin;
    const { error } = await supabase.auth.resetPasswordForEmail(email.data, {
      redirectTo: `${origin}/auth/callback?next=/admin/reset-password`,
    });

    if (error) {
      console.error("Password reset request failed:", error.message);
      return { error: "Unable to send a password reset email right now." };
    }

    return {
      success: "If an account exists for that email, a reset link has been sent.",
    };
  } catch (error) {
    return {
      error:
        error instanceof Error
          ? error.message
          : "Unable to send a password reset email right now.",
    };
  }
}

export async function updatePassword(
  _previousState: AuthFormState,
  formData: FormData
): Promise<AuthFormState> {
  const password = z
    .string()
    .min(12, "Use at least 12 characters.")
    .max(128)
    .safeParse(formData.get("password"));

  if (!password.success) {
    return { error: password.error.issues[0]?.message ?? "Choose a stronger password." };
  }

  const supabase = await createSupabaseServerClient();
  const { data, error: userError } = await supabase.auth.getUser();
  if (userError || !data.user) {
    return { error: "Your reset session has expired. Request a new reset link." };
  }

  const { error } = await supabase.auth.updateUser({ password: password.data });
  if (error) {
    console.error("Password update failed:", error.message);
    return { error: "Unable to update your password right now." };
  }

  revalidatePath("/", "layout");
  redirect("/admin");
}

export async function signOut() {
  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.auth.signOut();
  if (error) {
    console.error("Sign out failed:", error.message);
    throw new Error("Unable to sign out.");
  }
  redirect("/admin/login");
}
