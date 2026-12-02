"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import type { AdminActionState } from "./menu";
import { requireAdmin } from "@/lib/supabase/auth";

const customerSchema = z.object({
  id: z.union([z.literal(""), z.uuid()]),
  name: z.string().trim().min(2).max(160),
  phone: z.string().trim().min(7).max(24).regex(/^[+0-9() .-]+$/),
  whatsappPhone: z.union([z.literal(""), z.string().trim().min(7).max(24).regex(/^[+0-9() .-]+$/)]),
  email: z.union([z.literal(""), z.email().max(254)]),
  address: z.string().trim().max(1000),
  notes: z.string().trim().max(5000),
});

export async function saveCustomer(
  _previousState: AdminActionState,
  formData: FormData
): Promise<AdminActionState> {
  const { supabase } = await requireAdmin();
  const parsed = customerSchema.safeParse({
    id: String(formData.get("id") ?? ""),
    name: formData.get("name"),
    phone: formData.get("phone"),
    whatsappPhone: formData.get("whatsappPhone") ?? "",
    email: formData.get("email") ?? "",
    address: formData.get("address") ?? "",
    notes: formData.get("notes") ?? "",
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Check the customer fields." };
  }

  const record = {
    name: parsed.data.name,
    phone: parsed.data.phone,
    whatsapp_phone: parsed.data.whatsappPhone || null,
    email: parsed.data.email.trim().toLowerCase() || null,
    address: parsed.data.address || null,
    notes: parsed.data.notes || null,
  };
  const query = parsed.data.id
    ? supabase
        .from("customers")
        .update(record)
        .eq("id", parsed.data.id)
        .is("deleted_at", null)
    : supabase.from("customers").insert(record);
  const { error } = await query;

  if (error) {
    console.error("Customer save failed:", error.message);
    if (error.code === "23505") {
      return {
        error: "A customer with this phone number or email already exists.",
      };
    }
    return { error: "The customer could not be saved." };
  }

  revalidatePath("/admin/customers");
  revalidatePath("/admin");
  return { success: parsed.data.id ? "Customer updated." : "Customer created." };
}

export async function softDeleteCustomer(formData: FormData) {
  const { supabase } = await requireAdmin();
  const id = z.uuid().parse(formData.get("id"));
  const { error } = await supabase
    .from("customers")
    .update({ deleted_at: new Date().toISOString() })
    .eq("id", id)
    .is("deleted_at", null);

  if (error) {
    console.error("Customer archival failed:", error.message);
    throw new Error("Unable to archive customer.");
  }
  revalidatePath("/admin/customers");
  revalidatePath("/admin");
}
