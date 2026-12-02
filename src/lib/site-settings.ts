import { unstable_cache } from "next/cache";
import { createClient } from "@supabase/supabase-js";
import { z } from "zod";
import { getSupabaseEnvironment } from "@/lib/supabase/environment";
import type { Database } from "@/lib/supabase/database.types";

export const contactSettingsSchema = z.object({
  address: z.string().max(200),
  city: z.string().max(200),
  phone: z.string().max(24),
  email: z.email().max(254),
});

export type ContactSettings = z.infer<typeof contactSettingsSchema>;

export const getPublicContactSettings = unstable_cache(
  async (): Promise<ContactSettings> => {
    const { url, key } = getSupabaseEnvironment();
    const supabase = createClient<Database>(url, key, {
      auth: { autoRefreshToken: false, persistSession: false },
    });
    const { data, error } = await supabase
      .from("site_settings")
      .select("setting_value")
      .eq("setting_key", "contact")
      .maybeSingle();

    if (error) {
      console.error("Could not load public contact settings:", error.message);
      throw new Error("Contact details are temporarily unavailable.");
    }
    if (!data) {
      throw new Error("Public contact settings have not been configured.");
    }

    const parsed = contactSettingsSchema.safeParse(data.setting_value);
    if (!parsed.success) {
      console.error("Public contact settings have an invalid format.");
      throw new Error("Contact details are temporarily unavailable.");
    }
    return parsed.data;
  },
  ["public-contact-settings"],
  { revalidate: 300, tags: ["public-contact"] }
);
