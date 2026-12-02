import AdminLayout from "@/components/admin-layout";
import { requireAdmin } from "@/lib/supabase/auth";
import { contactSettingsSchema } from "@/lib/site-settings";
import SettingsContent from "./settings-content";

export default async function AdminSettingsPage() {
  const { supabase, profile } = await requireAdmin();
  const { data, error } = await supabase
    .from("site_settings")
    .select("setting_value")
    .eq("setting_key", "contact")
    .maybeSingle();

  if (error) {
    console.error("Site settings could not be loaded:", error.message);
    throw new Error("Unable to load site settings.");
  }
  if (!data) {
    throw new Error("Contact settings are missing. Apply the Supabase database migration.");
  }
  const parsed = contactSettingsSchema.safeParse(data.setting_value);
  if (!parsed.success) {
    throw new Error("Contact settings have an invalid format.");
  }

  return (
    <AdminLayout userName={profile.full_name}>
      <SettingsContent settings={parsed.data} />
    </AdminLayout>
  );
}
