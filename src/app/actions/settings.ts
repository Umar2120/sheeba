"use server";

import { revalidatePath, revalidateTag } from "next/cache";
import { z } from "zod";
import type { AdminActionState } from "./menu";
import { requireAdmin } from "@/lib/supabase/auth";

const contactSchema = z.object({
  address: z.string().trim().min(2).max(200),
  city: z.string().trim().min(2).max(200),
  phone: z.string().trim().min(7).max(24).regex(/^[+0-9() .-]+$/),
  email: z.email().max(254),
});

export async function saveContactSettings(
  _previousState: AdminActionState,
  formData: FormData
): Promise<AdminActionState> {
  const { supabase, user } = await requireAdmin();
  const parsed = contactSchema.safeParse({
    address: formData.get("address"),
    city: formData.get("city"),
    phone: formData.get("phone"),
    email: formData.get("email"),
  });
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Check the contact details." };
  }

  const { error } = await supabase.from("site_settings").upsert(
    {
      setting_key: "contact",
      setting_value: parsed.data,
      updated_by: user.id,
    },
    { onConflict: "setting_key" }
  );
  if (error) {
    console.error("Contact settings update failed:", error.message);
    return { error: "Contact settings could not be saved." };
  }

  revalidateTag("public-contact", "max");
  revalidatePath("/", "page");
  revalidatePath("/admin/settings");
  return { success: "Contact details saved." };
}
