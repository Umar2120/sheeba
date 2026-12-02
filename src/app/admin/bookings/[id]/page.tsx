import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ClipboardList, Pencil } from "lucide-react";
import AdminLayout from "@/components/admin-layout";
import { requireAdmin } from "@/lib/supabase/auth";
import { z } from "zod";

const money = (value: number) => `₹${Number(value).toLocaleString("en-IN", { maximumFractionDigits: 2 })}`;

export default async function BookingDetailPage({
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
    console.error("Booking detail lookup failed:", bookingError.message);
    throw new Error("Unable to load this booking.");
  }
  if (!booking) notFound();

  const [customerResult, itemsResult] = await Promise.all([
    supabase
      .from("customers")
      .select("id, name, phone, whatsapp_phone, email, address, notes")
      .eq("id", booking.customer_id)
      .maybeSingle(),
    supabase
      .from("booking_items")
      .select("*")
      .eq("booking_id", id)
      .order("created_at", { ascending: true }),
  ]);
  if (customerResult.error || itemsResult.error) {
    console.error("Booking details could not be loaded:", customerResult.error?.message ?? itemsResult.error?.message);
    throw new Error("Unable to load booking details.");
  }
  const customer = customerResult.data;

  return (
    <AdminLayout userName={profile.full_name}>
      <div className="admin-content-page mx-auto max-w-5xl">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <Link href="/admin/bookings" className="inline-flex items-center gap-2 text-sm font-semibold text-primary hover:underline">
            <ArrowLeft className="h-4 w-4" />Back to bookings
          </Link>
          <div className="flex gap-2">
            <Link href={`/admin/bookings/${id}/menu`} className="inline-flex items-center gap-2 rounded-full bg-primary px-4 py-2 text-sm font-semibold text-white">
              <ClipboardList className="h-4 w-4" />Manage Event Menu
            </Link>
            <Link href="/admin/planner" className="rounded-full border border-border bg-white px-4 py-2 text-sm font-semibold text-primary">Event planner</Link>
          </div>
        </div>

        <header className="mb-6 rounded-2xl border border-border bg-white p-6 shadow-sm">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <p className="text-sm font-semibold uppercase tracking-wide text-secondary">{booking.event_type ?? "Event type not set"}</p>
              <h1 className="mt-1 text-3xl font-bold text-primary">{booking.program_name ?? "Program name not set"}</h1>
              <p className="mt-2 text-text-medium">{customer?.name ?? "Archived client"} · {booking.guest_count} guests</p>
            </div>
            <span className="rounded-full bg-cream px-3 py-1 text-sm font-semibold capitalize">{booking.status.replaceAll("_", " ")}</span>
          </div>
        </header>

        <div className="grid gap-6 md:grid-cols-2">
          <section className="rounded-2xl border border-border bg-white p-5 shadow-sm">
            <h2 className="mb-4 font-display text-xl font-bold">Program details</h2>
            <dl className="space-y-3 text-sm">
              <div><dt className="text-text-light">Date and time</dt><dd className="font-medium">{new Date(`${booking.event_date}T00:00:00`).toLocaleDateString()} · {booking.start_time?.slice(0, 5) ?? "Time TBD"}–{booking.end_time?.slice(0, 5) ?? "Time TBD"}</dd></div>
              <div><dt className="text-text-light">Venue</dt><dd className="font-medium">{booking.venue}</dd></div>
              <div><dt className="text-text-light">Address</dt><dd className="font-medium">{booking.venue_address || "Not recorded"}{booking.city ? ` · ${booking.city}` : ""}</dd></div>
              {booking.notes && <div><dt className="text-text-light">Additional information</dt><dd className="whitespace-pre-wrap font-medium">{booking.notes}</dd></div>}
            </dl>
          </section>

          <section className="rounded-2xl border border-border bg-white p-5 shadow-sm">
            <h2 className="mb-4 font-display text-xl font-bold">Client</h2>
            {customer ? (
              <dl className="space-y-3 text-sm">
                <div><dt className="text-text-light">Name</dt><dd className="font-medium">{customer.name}</dd></div>
                <div><dt className="text-text-light">Phone</dt><dd className="font-medium">{customer.phone}</dd></div>
                <div><dt className="text-text-light">WhatsApp</dt><dd className="font-medium">{customer.whatsapp_phone || "Not recorded"}</dd></div>
                <div><dt className="text-text-light">Email</dt><dd className="font-medium">{customer.email || "Not recorded"}</dd></div>
                <div><dt className="text-text-light">Address</dt><dd className="font-medium">{customer.address || "Not recorded"}</dd></div>
                {customer.notes && <div><dt className="text-text-light">Client notes</dt><dd className="whitespace-pre-wrap font-medium">{customer.notes}</dd></div>}
              </dl>
            ) : <p className="text-sm text-text-light">The client record is unavailable.</p>}
          </section>
        </div>

        <section className="mt-6 rounded-2xl border border-border bg-white p-5 shadow-sm">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-display text-xl font-bold">Event menu</h2>
            <Link href={`/admin/bookings/${id}/menu`} className="inline-flex items-center gap-2 text-sm font-semibold text-primary hover:underline"><Pencil className="h-4 w-4" />Edit menu</Link>
          </div>
          {(itemsResult.data ?? []).length === 0 ? (
            <p className="text-sm text-text-light">No menu has been saved for this program yet.</p>
          ) : (
            <ol className="grid gap-3 sm:grid-cols-2">
              {(itemsResult.data ?? []).map((item) => (
                <li key={item.id} className="rounded-xl bg-cream/60 p-4 text-sm">
                  <p className="font-semibold">{item.item_name_snapshot} · {item.quantity} {item.unit}</p>
                  {item.preparation_instructions && <p className="mt-2 text-text-medium">{item.preparation_instructions}</p>}
                  {item.kitchen_notes && <p className="mt-1 text-xs text-text-light">Kitchen: {item.kitchen_notes}</p>}
                </li>
              ))}
            </ol>
          )}
        </section>

        <section className="mt-6 rounded-2xl border border-border bg-white p-5 shadow-sm">
          <h2 className="mb-4 font-display text-xl font-bold">Payment</h2>
          <div className="grid gap-4 sm:grid-cols-4">
            <div><p className="text-sm text-text-light">Total</p><p className="font-semibold">{money(Number(booking.total))}</p></div>
            <div><p className="text-sm text-text-light">Advance</p><p className="font-semibold">{money(Number(booking.advance_payment))}</p></div>
            <div><p className="text-sm text-text-light">Remaining</p><p className="font-semibold">{money(Number(booking.remaining_balance))}</p></div>
            <div><p className="text-sm text-text-light">Status</p><p className="font-semibold capitalize">{booking.payment_status}</p></div>
          </div>
          {booking.payment_date && <p className="mt-3 text-sm text-text-medium">Last payment date: {new Date(`${booking.payment_date}T00:00:00`).toLocaleDateString()}</p>}
          {booking.payment_notes && <p className="mt-2 whitespace-pre-wrap text-sm text-text-medium">{booking.payment_notes}</p>}
        </section>
      </div>
    </AdminLayout>
  );
}
