import { notFound } from "next/navigation";
import AdminLayout from "@/components/admin-layout";
import { requireAdmin } from "@/lib/supabase/auth";
import EventMenuContent from "./event-menu-content";
import { z } from "zod";

export default async function EventMenuPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  if (!z.uuid().safeParse(id).success) notFound();

  const { supabase, profile } = await requireAdmin();
  const { data: booking, error: bookingError } = await supabase
    .from("bookings")
    .select("*")
    .eq("id", id)
    .is("deleted_at", null)
    .maybeSingle();
  if (bookingError) {
    console.error("Event menu booking lookup failed:", bookingError.message);
    throw new Error("Unable to load this event menu.");
  }
  if (!booking) notFound();

  const [customerResult, itemsResult, menuResult] = await Promise.all([
    supabase
      .from("customers")
      .select("id, name, phone, whatsapp_phone, email, address")
      .eq("id", booking.customer_id)
      .maybeSingle(),
    supabase
      .from("booking_items")
      .select("*")
      .eq("booking_id", id)
      .order("created_at", { ascending: true }),
    supabase
      .from("menu_items")
      .select("id, name, price, unit, category_id")
      .eq("is_active", true)
      .eq("is_available", true)
      .is("deleted_at", null)
      .order("name", { ascending: true })
      .limit(500),
  ]);
  if (customerResult.error || itemsResult.error || menuResult.error) {
    console.error(
      "Event menu details could not be loaded:",
      customerResult.error?.message ?? itemsResult.error?.message ?? menuResult.error?.message
    );
    throw new Error("Unable to load event menu details.");
  }

  return (
    <AdminLayout userName={profile.full_name}>
      <EventMenuContent
        booking={booking}
        customer={customerResult.data}
        items={itemsResult.data ?? []}
        masterItems={menuResult.data ?? []}
      />
    </AdminLayout>
  );
}
