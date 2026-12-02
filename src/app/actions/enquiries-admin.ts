"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import type { AdminActionState } from "./menu";
import { requireAdmin } from "@/lib/supabase/auth";

const enquiryStatuses = ["new", "contacted", "follow-up", "confirmed", "cancelled"] as const;

export async function updateEnquiryStatus(formData: FormData) {
  const { supabase } = await requireAdmin();
  const id = z.uuid().parse(formData.get("id"));
  const status = z.enum(enquiryStatuses).parse(formData.get("status"));
  const { error } = await supabase
    .from("enquiries")
    .update({ status })
    .eq("id", id)
    .is("deleted_at", null);

  if (error) {
    console.error("Enquiry status update failed:", error.message);
    throw new Error("Unable to update enquiry status.");
  }
  revalidatePath("/admin/enquiries");
  revalidatePath("/admin");
}

export async function softDeleteEnquiry(formData: FormData) {
  const { supabase } = await requireAdmin();
  const id = z.uuid().parse(formData.get("id"));
  const { error } = await supabase
    .from("enquiries")
    .update({ deleted_at: new Date().toISOString() })
    .eq("id", id)
    .is("deleted_at", null);

  if (error) {
    console.error("Enquiry archival failed:", error.message);
    throw new Error("Unable to archive enquiry.");
  }
  revalidatePath("/admin/enquiries");
  revalidatePath("/admin");
}

export async function convertEnquiryToCustomer(
  _previousState: AdminActionState,
  formData: FormData
): Promise<AdminActionState> {
  const { supabase } = await requireAdmin();
  const id = z.uuid().safeParse(formData.get("id"));
  if (!id.success) return { error: "Select a valid enquiry." };

  const { error } = await supabase.rpc("convert_enquiry_to_customer", {
    p_enquiry_id: id.data,
  });
  if (error) {
    console.error("Enquiry conversion failed:", error.message);
    return { error: "The enquiry could not be linked to a customer." };
  }

  revalidatePath("/admin/enquiries");
  revalidatePath("/admin/customers");
  return { success: "Enquiry linked to a customer record." };
}
