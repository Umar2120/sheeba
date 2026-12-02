import Link from "next/link";
import { notFound } from "next/navigation";
import AdminLayout from "@/components/admin-layout";
import { requireAdmin } from "@/lib/supabase/auth";
import { z } from "zod";

export default async function CustomerHistoryPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  if (!z.uuid().safeParse(id).success) notFound();

  const { supabase, profile } = await requireAdmin();
  const { data: customer, error } = await supabase
    .from("customers")
    .select("*")
    .eq("id", id)
    .is("deleted_at", null)
    .maybeSingle();
  if (error) {
    console.error("Customer history lookup failed:", error.message);
    throw new Error("Unable to load customer history.");
  }
  if (!customer) notFound();

  const [bookingsResult, enquiriesResult] = await Promise.all([
    supabase
      .from("bookings")
      .select("id, program_name, event_type, start_time, event_date, venue, guest_count, status, total, remaining_balance")
      .eq("customer_id", id)
      .is("deleted_at", null)
      .order("event_date", { ascending: false }),
    supabase
      .from("enquiries")
      .select("id, event_type, event_date, guest_count, status, created_at")
      .eq("customer_id", id)
      .is("deleted_at", null)
      .order("created_at", { ascending: false }),
  ]);
  if (bookingsResult.error || enquiriesResult.error) {
    console.error("Customer events could not be loaded:", bookingsResult.error?.message ?? enquiriesResult.error?.message);
    throw new Error("Unable to load customer history.");
  }

  return (
    <AdminLayout userName={profile.full_name}>
      <div className="mx-auto max-w-7xl">
        <Link href="/admin/customers" className="text-sm font-semibold text-primary hover:underline">← Back to customers</Link>
        <header className="mb-8 mt-4 rounded-2xl border border-border bg-white p-6 shadow-sm">
          <h1 className="font-display text-3xl font-bold text-primary">{customer.name}</h1>
          <p className="mt-2 text-text-medium">{customer.phone} · {customer.email || "No email"}</p>
          <p className="mt-1 text-sm text-text-light">{customer.address || "No address on file"}</p>
          {customer.notes && <p className="mt-4 whitespace-pre-wrap text-sm text-text-medium">{customer.notes}</p>}
        </header>
        <div className="grid gap-6 lg:grid-cols-2">
          <section className="rounded-2xl border border-border bg-white p-5 shadow-sm">
            <h2 className="mb-4 font-display text-xl font-bold">Bookings ({bookingsResult.data?.length ?? 0})</h2>
            {(bookingsResult.data ?? []).length === 0 ? <p className="text-sm text-text-light">No bookings yet.</p> : (
              <ul className="space-y-3">{bookingsResult.data?.map((booking) => (
                <li key={booking.id} className="rounded-xl bg-cream/60 p-4 text-sm">
                  <div className="flex flex-wrap justify-between gap-3">
                    <Link href={`/admin/bookings/${booking.id}`} className="font-semibold text-primary hover:underline">
                      {booking.program_name || booking.event_type || new Date(`${booking.event_date}T00:00:00`).toLocaleDateString()}
                    </Link>
                    <span className="capitalize">{booking.status.replaceAll("_", " ")}</span>
                  </div>
                  <p className="mt-1 text-text-medium">{new Date(`${booking.event_date}T00:00:00`).toLocaleDateString()}{booking.start_time ? ` · ${booking.start_time.slice(0, 5)}` : ""} · {booking.venue} · {booking.guest_count} guests</p>
                  <p className="mt-2">Total ₹{Number(booking.total).toLocaleString("en-IN")} · Due ₹{Number(booking.remaining_balance).toLocaleString("en-IN")}</p>
                </li>
              ))}</ul>
            )}
          </section>
          <section className="rounded-2xl border border-border bg-white p-5 shadow-sm">
            <h2 className="mb-4 font-display text-xl font-bold">Enquiries ({enquiriesResult.data?.length ?? 0})</h2>
            {(enquiriesResult.data ?? []).length === 0 ? <p className="text-sm text-text-light">No enquiries yet.</p> : (
              <ul className="space-y-3">{enquiriesResult.data?.map((enquiry) => (
                <li key={enquiry.id} className="rounded-xl bg-cream/60 p-4 text-sm">
                  <div className="flex justify-between gap-3"><strong>{enquiry.event_type}</strong><span className="capitalize">{enquiry.status}</span></div>
                  <p className="mt-1 text-text-medium">{new Date(`${enquiry.event_date}T00:00:00`).toLocaleDateString()} · {enquiry.guest_count} guests</p>
                </li>
              ))}</ul>
            )}
          </section>
        </div>
      </div>
    </AdminLayout>
  );
}
