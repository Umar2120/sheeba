"use server";

import { z } from "zod";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export type EnquiryFormState = {
  error?: string;
  success?: string;
};

const publicEnquirySchema = z.object({
  customerName: z.string().trim().min(2).max(160),
  phone: z.string().trim().min(7).max(24).regex(/^[+0-9() .-]+$/),
  email: z.union([z.literal(""), z.email().max(254)]),
  eventType: z.string().trim().min(2).max(120),
  eventDate: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/)
    .refine((value) => value >= new Date().toISOString().slice(0, 10), {
      message: "Choose today or a future date.",
    }),
  guestCount: z.coerce.number().int().min(1).max(50000),
  budget: z
    .union([z.literal(""), z.string().regex(/^\d{1,10}(?:\.\d{1,2})?$/)])
    .transform((value) => (value === "" ? null : Number(value))),
  message: z.string().trim().min(10).max(5000),
});

export async function submitPublicEnquiry(
  _previousState: EnquiryFormState,
  formData: FormData
): Promise<EnquiryFormState> {
  if (String(formData.get("website") ?? "").trim()) {
    return { error: "Unable to submit the enquiry. Please try again." };
  }

  const parsed = publicEnquirySchema.safeParse({
    customerName: formData.get("customerName"),
    phone: formData.get("phone"),
    email: formData.get("email") ?? "",
    eventType: formData.get("eventType"),
    eventDate: formData.get("eventDate"),
    guestCount: formData.get("guestCount"),
    budget: formData.get("budget") ?? "",
    message: formData.get("message"),
  });

  if (!parsed.success) {
    return {
      error: parsed.error.issues[0]?.message ?? "Check the form fields and try again.",
    };
  }

  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase.rpc("submit_public_enquiry", {
    p_customer_name: parsed.data.customerName,
    p_phone: parsed.data.phone,
    p_email: parsed.data.email || null,
    p_event_type: parsed.data.eventType,
    p_event_date: parsed.data.eventDate,
    p_guest_count: parsed.data.guestCount,
    p_budget: parsed.data.budget,
    p_message: parsed.data.message,
  });

  if (error) {
    console.error("Public enquiry submission failed:", error.message);
    return { error: "We could not submit your enquiry. Please try again later." };
  }

  if (!data) {
    return {
      error: "Submission limit reached. Please try again tomorrow or contact us directly.",
    };
  }

  return {
    success: "Thank you. Your enquiry has been received and our team will be in touch.",
  };
}
