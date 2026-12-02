"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import type { AdminActionState } from "./menu";
import { requireAdmin } from "@/lib/supabase/auth";

const bookingItemSchema = z.object({
  menu_item_id: z.uuid(),
  quantity: z.number().positive().max(100000),
});

const bookingSchema = z.object({
  customerId: z.uuid(),
  eventDate: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/)
    .refine((value) => value >= new Date().toISOString().slice(0, 10), {
      message: "Choose today or a future date.",
    }),
  venue: z.string().trim().min(2).max(500),
  guestCount: z.coerce.number().int().min(1).max(50000),
  advancePayment: z.string().regex(/^\d{1,10}(?:\.\d{1,2})?$/),
  notes: z.string().trim().max(5000),
  items: z.array(bookingItemSchema).min(1).max(100),
});

export async function createBooking(
  _previousState: AdminActionState,
  formData: FormData
): Promise<AdminActionState> {
  const { supabase } = await requireAdmin();
  let items: unknown;
  try {
    items = JSON.parse(String(formData.get("items") ?? "[]"));
  } catch {
    return { error: "Select one or more valid menu items." };
  }

  const parsed = bookingSchema.safeParse({
    customerId: formData.get("customerId"),
    eventDate: formData.get("eventDate"),
    venue: formData.get("venue"),
    guestCount: formData.get("guestCount"),
    advancePayment: String(formData.get("advancePayment") ?? "0"),
    notes: formData.get("notes") ?? "",
    items,
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Check the booking fields." };
  }

  const { data, error } = await supabase.rpc("create_booking", {
    p_customer_id: parsed.data.customerId,
    p_event_date: parsed.data.eventDate,
    p_venue: parsed.data.venue,
    p_guest_count: parsed.data.guestCount,
    p_advance_payment: Number(parsed.data.advancePayment),
    p_notes: parsed.data.notes || null,
    p_items: parsed.data.items,
  });

  if (error) {
    console.error("Booking creation failed:", error.message);
    if (error.message.includes("Advance payment")) {
      return { error: "Advance payment cannot exceed the calculated booking total." };
    }
    if (error.message.includes("unavailable")) {
      return { error: "A selected menu item is no longer available. Refresh and try again." };
    }
    return { error: "The booking could not be created." };
  }

  revalidatePath("/admin/bookings");
  revalidatePath("/admin");
  return { success: `Booking created (${data.slice(0, 8)}).` };
}

export async function updateBooking(
  _previousState: AdminActionState,
  formData: FormData
): Promise<AdminActionState> {
  const { supabase } = await requireAdmin();
  const parsed = z.object({
    id: z.uuid(),
    status: z.enum(["enquiry", "tentative", "confirmed", "completed", "cancelled"]),
    eventDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
    venue: z.string().trim().min(2).max(500),
    guestCount: z.coerce.number().int().min(1).max(50000),
    advancePayment: z.string().regex(/^\d{1,10}(?:\.\d{1,2})?$/),
    notes: z.string().trim().max(5000),
  }).safeParse({
    id: formData.get("id"),
    status: formData.get("status"),
    eventDate: formData.get("eventDate"),
    venue: formData.get("venue"),
    guestCount: formData.get("guestCount"),
    advancePayment: formData.get("advancePayment"),
    notes: formData.get("notes") ?? "",
  });
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Check the booking fields." };
  }

  const { data: booking, error: loadError } = await supabase
    .from("bookings")
    .select("total")
    .eq("id", parsed.data.id)
    .is("deleted_at", null)
    .maybeSingle();

  if (loadError || !booking) {
    console.error("Booking could not be loaded for update:", loadError?.message);
    return { error: "Booking not found." };
  }
  if (Number(parsed.data.advancePayment) > Number(booking.total)) {
    return { error: "Advance payment cannot exceed the booking total." };
  }

  const { error } = await supabase
    .from("bookings")
    .update({
      event_date: parsed.data.eventDate,
      venue: parsed.data.venue,
      guest_count: parsed.data.guestCount,
      status: parsed.data.status,
      advance_payment: Number(parsed.data.advancePayment),
      notes: parsed.data.notes || null,
    })
    .eq("id", parsed.data.id)
    .is("deleted_at", null);

  if (error) {
    console.error("Booking update failed:", error.message);
    return { error: "Unable to update booking." };
  }
  revalidatePath("/admin/bookings");
  revalidatePath("/admin");
  return { success: "Booking updated." };
}

export async function archiveBooking(formData: FormData) {
  const { supabase } = await requireAdmin();
  const id = z.uuid().parse(formData.get("id"));
  const { error } = await supabase
    .from("bookings")
    .update({ deleted_at: new Date().toISOString(), status: "cancelled" })
    .eq("id", id)
    .is("deleted_at", null);

  if (error) {
    console.error("Booking archival failed:", error.message);
    throw new Error("Unable to archive booking.");
  }
  revalidatePath("/admin/bookings");
  revalidatePath("/admin");
}
