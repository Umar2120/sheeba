import { redirect } from "next/navigation";
import { createSupabaseServerClient } from "./server";

export async function requireAdmin() {
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase.auth.getUser();

  if (error || !data.user) {
    redirect("/admin/login");
  }

  const { data: profile, error: profileError } = await supabase
    .from("admin_profiles")
    .select("full_name, is_active, role")
    .eq("user_id", data.user.id)
    .maybeSingle();

  if (profileError) {
    console.error("Could not verify the administrator profile:", profileError.message);
    throw new Error("Unable to verify administrator access.");
  }

  if (!profile || !profile.is_active || profile.role !== "admin") {
    await supabase.auth.signOut();
    redirect("/admin/login");
  }

  return { user: data.user, profile, supabase };
}
