"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import type { AdminActionState } from "./menu";
import { requireAdmin } from "@/lib/supabase/auth";

const eventTypes = [
  "Wedding",
  "Reception",
  "Birthday",
  "Engagement",
  "Family Function",
  "Corporate Event",
  "Other",
] as const;
const timeSchema = z.string().regex(/^(?:[01]\d|2[0-3]):[0-5]\d$/);

const bookingSchema = z.object({
  customerId: z.uuid(),
  programName: z.string().trim().min(2).max(160),
  eventType: z.enum(eventTypes),
  eventDate: z.iso.date(),
  startTime: timeSchema,
  endTime: timeSchema,
  venue: z.string().trim().min(2).max(500),
  venueAddress: z.string().trim().max(1000),
  city: z.string().trim().max(120),
  guestCount: z.coerce.number().int().min(1).max(50000),
  totalAmount: z.string().regex(/^(?:\d{1,10}(?:\.\d{1,2})?)?$/),
  advancePayment: z.string().regex(/^(?:\d{1,10}(?:\.\d{1,2})?)?$/),
  paymentDate: z.iso.date().or(z.literal("")),
  paymentNotes: z.string().trim().max(5000),
  notes: z.string().trim().max(5000),
  items: z.array(z.object({
    menu_item_id: z.uuid().nullable(),
    item_name: z.string().trim().min(2).max(160).nullable(),
  }).refine(
    (item) => item.menu_item_id !== null || Boolean(item.item_name),
    { message: "Each custom menu item requires a name." }
  )).min(1).max(100),
  confirmConflicts: z.boolean(),
});

type BookingConflict = {
  id: string;
  program_name: string | null;
  event_type: string | null;
  start_time: string | null;
  end_time: string | null;
  venue: string;
  city: string | null;
};

function normalizedLocation(value: string | null | undefined) {
  return (value ?? "").trim().toLocaleLowerCase();
}

async function findConflicts(
  supabase: Awaited<ReturnType<typeof requireAdmin>>["supabase"],
  input: {
    eventDate: string;
    startTime: string;
    endTime: string;
    venue: string;
    city: string;
  },
  excludeId?: string
) {
  let query = supabase
    .from("bookings")
    .select("id, program_name, event_type, start_time, end_time, venue, city")
    .eq("event_date", input.eventDate)
    .neq("status", "cancelled")
    .is("deleted_at", null);

  if (excludeId) query = query.neq("id", excludeId);
  const { data, error } = await query;
  if (error) {
    console.error("Could not check booking conflicts:", error.message);
    return { conflicts: [] as BookingConflict[], error: "Unable to check for schedule conflicts." };
  }

  const overlaps = (booking: BookingConflict) =>
    Boolean(
      booking.start_time &&
        booking.end_time &&
        booking.start_time.slice(0, 5) < input.endTime &&
        booking.end_time.slice(0, 5) > input.startTime
    );
  const conflicts = (data ?? []).filter(overlaps) as BookingConflict[];
  const sameVenue = conflicts.filter(
    (booking) =>
      normalizedLocation(booking.venue) === normalizedLocation(input.venue) &&
      (!booking.city ||
        !input.city ||
        normalizedLocation(booking.city) === normalizedLocation(input.city))
  );
  const lines = [
    conflicts.length > 0
      ? `Overlapping time with: ${conflicts
          .map((booking) => `${booking.event_type ?? "Event"}${booking.program_name ? ` — ${booking.program_name}` : ""} (${booking.start_time?.slice(0, 5)}–${booking.end_time?.slice(0, 5)}, ${booking.venue})`)
          .join("; ")}.`
      : "",
    sameVenue.length > 0
      ? `Same venue is already booked for: ${sameVenue
          .map((booking) => `${booking.program_name ?? booking.event_type ?? "Event"} (${booking.start_time?.slice(0, 5)}–${booking.end_time?.slice(0, 5)})`)
          .join("; ")}.`
      : "",
  ].filter(Boolean);

  return { conflicts: lines, error: null };
}

function revalidateBookingViews(id?: string) {
  revalidatePath("/admin/bookings");
  revalidatePath("/admin/planner");
  revalidatePath("/admin");
  if (id) revalidatePath(`/admin/bookings/${id}`);
}

export async function createBooking(
  _previousState: AdminActionState,
  formData: FormData
): Promise<AdminActionState> {
  const { supabase } = await requireAdmin();
  let items: unknown;
  try {
    items = JSON.parse(String(formData.get("items") ?? "[]"));
  } catch {
    return { error: "Menu selection is invalid. Refresh and try again." };
  }

  const parsed = bookingSchema.safeParse({
    customerId: formData.get("customerId"),
    programName: formData.get("programName"),
    eventType: formData.get("eventType"),
    eventDate: formData.get("eventDate"),
    startTime: formData.get("startTime"),
    endTime: formData.get("endTime"),
    venue: formData.get("venue"),
    venueAddress: formData.get("venueAddress") ?? "",
    city: formData.get("city") ?? "",
    guestCount: formData.get("guestCount"),
    totalAmount: String(formData.get("totalAmount") ?? ""),
    advancePayment: String(formData.get("advancePayment") ?? "0"),
    paymentDate: formData.get("paymentDate") ?? "",
    paymentNotes: formData.get("paymentNotes") ?? "",
    notes: formData.get("notes") ?? "",
    items,
    confirmConflicts: formData.get("confirmConflicts") === "true",
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Check the booking fields." };
  }
  if (parsed.data.endTime <= parsed.data.startTime) {
    return { error: "End time must be later than start time." };
  }
  if (Number(parsed.data.advancePayment) > Number(parsed.data.totalAmount)) {
    return { error: "Advance payment cannot exceed the total amount." };
  }

  const conflictCheck = await findConflicts(supabase, parsed.data);
  if (conflictCheck.error) return { error: conflictCheck.error };
  if (conflictCheck.conflicts.length > 0 && !parsed.data.confirmConflicts) {
    return { warning: conflictCheck.conflicts.join(" ") };
  }

  const { data: bookingId, error } = await supabase.rpc("create_program_booking", {
    p_customer_id: parsed.data.customerId,
    p_program_name: parsed.data.programName,
    p_event_type: parsed.data.eventType,
    p_event_date: parsed.data.eventDate,
    p_start_time: parsed.data.startTime,
    p_end_time: parsed.data.endTime,
    p_venue: parsed.data.venue,
    p_venue_address: parsed.data.venueAddress || null,
    p_city: parsed.data.city || null,
    p_guest_count: parsed.data.guestCount,
    p_total_amount: Number(parsed.data.totalAmount),
    p_advance_payment: Number(parsed.data.advancePayment),
    p_payment_date: parsed.data.paymentDate || null,
    p_payment_notes: parsed.data.paymentNotes || null,
    p_notes: parsed.data.notes || null,
    p_items: parsed.data.items,
  });

  if (error || !bookingId) {
    console.error("Program booking creation failed:", error?.message);
    if (error?.message.includes("advance payment")) {
      return { error: "Advance payment cannot exceed the total amount." };
    }
    if (error?.message.includes("unavailable")) {
      return { error: "A selected menu item is unavailable. Refresh and try again." };
    }
    if (error?.message.includes("Custom menu item")) {
      return { error: error.message };
    }
    return { error: "The booking and its menu could not be created." };
  }

  revalidateBookingViews(bookingId);
  redirect(`/admin/bookings/${bookingId}`);
}

export async function updateBooking(
  _previousState: AdminActionState,
  formData: FormData
): Promise<AdminActionState> {
  const { supabase } = await requireAdmin();
  const parsed = z.object({
    id: z.uuid(),
    programName: z.string().trim().max(160).refine((value) => value === "" || value.length >= 2),
    eventType: z.enum(eventTypes).or(z.literal("")),
    eventDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
    startTime: timeSchema.or(z.literal("")),
    endTime: timeSchema.or(z.literal("")),
    venue: z.string().trim().min(2).max(500),
    venueAddress: z.string().trim().max(1000),
    city: z.string().trim().max(120),
    guestCount: z.coerce.number().int().min(1).max(50000),
    status: z.enum(["enquiry", "pending", "confirmed", "in_preparation", "completed", "cancelled"]),
    totalAmount: z.string().regex(/^(?:\d{1,10}(?:\.\d{1,2})?)?$/),
    advancePayment: z.string().regex(/^(?:\d{1,10}(?:\.\d{1,2})?)?$/),
    paymentDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).or(z.literal("")),
    paymentNotes: z.string().trim().max(5000),
    notes: z.string().trim().max(5000),
    confirmConflicts: z.boolean(),
  }).safeParse({
    id: formData.get("id"),
    programName: formData.get("programName"),
    eventType: formData.get("eventType"),
    eventDate: formData.get("eventDate"),
    startTime: formData.get("startTime"),
    endTime: formData.get("endTime"),
    venue: formData.get("venue"),
    venueAddress: formData.get("venueAddress") ?? "",
    city: formData.get("city") ?? "",
    guestCount: formData.get("guestCount"),
    status: formData.get("status"),
    totalAmount: String(formData.get("totalAmount") ?? ""),
    advancePayment: String(formData.get("advancePayment") ?? "0"),
    paymentDate: formData.get("paymentDate") ?? "",
    paymentNotes: formData.get("paymentNotes") ?? "",
    notes: formData.get("notes") ?? "",
    confirmConflicts: formData.get("confirmConflicts") === "true",
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Check the booking fields." };
  }
  if (Boolean(parsed.data.startTime) !== Boolean(parsed.data.endTime)) {
    return { error: "Enter both a start and end time, or leave both blank for older bookings." };
  }
  if (parsed.data.startTime && parsed.data.endTime && parsed.data.endTime <= parsed.data.startTime) {
    return { error: "End time must be later than start time." };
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
  if (Number(parsed.data.advancePayment) > Number(parsed.data.totalAmount)) {
    return { error: "Advance payment cannot exceed the total amount." };
  }

  if (parsed.data.startTime && parsed.data.endTime) {
    const conflictCheck = await findConflicts(supabase, {
      eventDate: parsed.data.eventDate,
      startTime: parsed.data.startTime,
      endTime: parsed.data.endTime,
      venue: parsed.data.venue,
      city: parsed.data.city,
    }, parsed.data.id);
    if (conflictCheck.error) return { error: conflictCheck.error };
    if (conflictCheck.conflicts.length > 0 && !parsed.data.confirmConflicts) {
      return { warning: conflictCheck.conflicts.join(" ") };
    }
  }

  const { error } = await supabase
    .from("bookings")
    .update({
      program_name: parsed.data.programName || null,
      event_type: parsed.data.eventType || null,
      event_date: parsed.data.eventDate,
      start_time: parsed.data.startTime || null,
      end_time: parsed.data.endTime || null,
      venue: parsed.data.venue,
      venue_address: parsed.data.venueAddress || null,
      city: parsed.data.city || null,
      guest_count: parsed.data.guestCount,
      status: parsed.data.status,
      subtotal: Number(parsed.data.totalAmount),
      total: Number(parsed.data.totalAmount),
      advance_payment: Number(parsed.data.advancePayment),
      payment_date: parsed.data.paymentDate || null,
      payment_notes: parsed.data.paymentNotes || null,
      notes: parsed.data.notes || null,
    })
    .eq("id", parsed.data.id)
    .is("deleted_at", null);

  if (error) {
    console.error("Booking update failed:", error.message);
    return { error: "Unable to update booking." };
  }

  revalidateBookingViews(parsed.data.id);
  return { success: "Booking updated." };
}

export async function saveBookingMenu(
  _previousState: AdminActionState,
  formData: FormData
): Promise<AdminActionState> {
  const { supabase } = await requireAdmin();
  const bookingId = z.uuid().safeParse(formData.get("bookingId"));
  if (!bookingId.success) return { error: "Invalid booking." };

  let items: unknown;
  try {
    items = JSON.parse(String(formData.get("items") ?? "[]"));
  } catch {
    return { error: "Menu data is invalid. Refresh and try again." };
  }

  const parsedItems = z.array(z.object({
    booking_item_id: z.uuid().nullable().optional(),
    menu_item_id: z.uuid().nullable().optional(),
    item_name: z.string().trim().min(2).max(160).optional(),
    quantity: z.number().positive().max(100000),
    unit: z.string().trim().min(1).max(32).optional(),
    unit_price: z.number().min(0).max(9999999999.99).optional(),
    preparation_instructions: z.string().trim().max(2000).optional(),
    kitchen_notes: z.string().trim().max(2000).optional(),
  }).refine(
    (item) => item.booking_item_id || item.menu_item_id || (item.item_name && item.unit && item.unit_price !== undefined),
    { message: "Custom menu items require a name, serving unit, and price." }
  )).max(100).safeParse(items);

  if (!parsedItems.success) {
    return { error: parsedItems.error.issues[0]?.message ?? "Check the event menu items." };
  }

  const { data: total, error } = await supabase.rpc("save_booking_menu", {
    p_booking_id: bookingId.data,
    p_items: parsedItems.data,
  });
  if (error) {
    console.error("Event menu save failed:", error.message);
    if (error.message.includes("advance payment")) {
      return { error: "The updated menu total is below the recorded advance. Update the advance first." };
    }
    if (error.message.includes("unavailable")) {
      return { error: "A selected master menu item is unavailable. Refresh and try again." };
    }
    return { error: "The event menu could not be saved." };
  }

  revalidateBookingViews(bookingId.data);
  return { success: `Event menu saved. Updated total: ₹${Number(total).toLocaleString("en-IN", { maximumFractionDigits: 2 })}.` };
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
  revalidateBookingViews(id);
}
