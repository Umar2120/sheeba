import Link from "next/link";
import { Activity, CalendarDays, ClipboardList, Plus, Users, UtensilsCrossed } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { Database } from "@/lib/supabase/database.types";

type Enquiry = Pick<
  Database["public"]["Tables"]["enquiries"]["Row"],
  "id" | "customer_name" | "event_type" | "event_date" | "status" | "created_at"
>;
type Booking = Pick<
  Database["public"]["Tables"]["bookings"]["Row"],
  "id" | "customer_id" | "program_name" | "event_type" | "start_time" | "event_date" | "venue" | "status" | "total" | "remaining_balance"
>;
type Customer = Pick<Database["public"]["Tables"]["customers"]["Row"], "id" | "name">;
type ActivityLog = Pick<
  Database["public"]["Tables"]["activity_logs"]["Row"],
  "id" | "action" | "entity_table" | "created_at"
>;

export default function DashboardContent({
  customersCount,
  menuItemsCount,
  newEnquiriesCount,
  upcomingBookingsCount,
  todayBookingsCount,
  weekBookingsCount,
  enquiries,
  bookings,
  customers,
  activity,
}: {
  customersCount: number;
  menuItemsCount: number;
  newEnquiriesCount: number;
  upcomingBookingsCount: number;
  todayBookingsCount: number;
  weekBookingsCount: number;
  enquiries: Enquiry[];
  bookings: Booking[];
  customers: Customer[];
  activity: ActivityLog[];
}) {
  const customerNames = new Map(customers.map((customer) => [customer.id, customer.name]));
  const stats = [
    { title: "Customers", value: customersCount, icon: Users, tone: "text-primary" },
    { title: "Published menu items", value: menuItemsCount, icon: UtensilsCrossed, tone: "text-secondary" },
    { title: "New enquiries", value: newEnquiriesCount, icon: ClipboardList, tone: "text-gold" },
    { title: "Upcoming bookings", value: upcomingBookingsCount, icon: CalendarDays, tone: "text-primary" },
    { title: "Events today", value: todayBookingsCount, icon: CalendarDays, tone: "text-secondary" },
    { title: "Events next 7 days", value: weekBookingsCount, icon: CalendarDays, tone: "text-primary" },
  ];

  return (
    <div className="admin-content-page mx-auto max-w-7xl">
      <header className="mb-8">
        <h1 className="text-3xl font-bold text-primary">Business overview</h1>
        <p className="mt-1 text-text-medium">Current customer, menu, enquiry, and event activity.</p>
      </header>

      <section aria-label="Business summary" className="mb-8 grid gap-5 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-6">
        {stats.map(({ title, value, icon: Icon, tone }) => (
          <Card key={title} className="border border-border bg-white shadow-sm">
            <CardHeader className="border-0 pb-2">
              <CardTitle className="flex items-center gap-3 text-text-medium">
                <span className={`flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 ${tone}`}><Icon className="h-5 w-5" /></span>
                {title}
              </CardTitle>
            </CardHeader>
            <CardContent><p className={`text-4xl font-bold ${tone}`}>{value.toLocaleString("en-IN")}</p></CardContent>
          </Card>
        ))}
      </section>

      <section aria-label="Quick actions" className="mb-8 rounded-2xl border border-border bg-white p-5 shadow-sm">
        <h2 className="mb-4 font-display text-xl font-bold">Quick actions</h2>
        <div className="flex flex-wrap gap-3">
          {[
            { href: "/admin/bookings", label: "Manage bookings" },
            { href: "/admin/planner", label: "Open event planner" },
            { href: "/admin/tasks?new=1", label: "Add a task" },
            { href: "/admin/menu", label: "Update menu" },
            { href: "/admin/customers", label: "Find a customer" },
          ].map((item) => (
            <Link key={item.href} href={item.href} className="inline-flex items-center gap-2 rounded-xl border border-border px-4 py-2.5 text-sm font-semibold text-primary transition-colors hover:border-primary hover:bg-primary/5">
              <Plus className="h-4 w-4" />{item.label}
            </Link>
          ))}
        </div>
      </section>

      <div className="grid gap-6 xl:grid-cols-2">
        <section className="rounded-2xl border border-border bg-white shadow-sm">
          <div className="flex items-center justify-between border-b border-border p-5">
            <div><h2 className="font-display text-xl font-bold">Recent enquiries</h2><p className="text-sm text-text-light">Latest public consultation requests</p></div>
            <Link href="/admin/enquiries" className="text-sm font-semibold text-primary hover:underline">View all</Link>
          </div>
          {enquiries.length === 0 ? <p className="p-6 text-sm text-text-light">No enquiries to display.</p> : (
            <ul className="divide-y divide-border">{enquiries.map((enquiry) => (
              <li key={enquiry.id} className="flex items-center justify-between gap-4 p-4">
                <div className="min-w-0"><p className="truncate font-semibold">{enquiry.customer_name}</p><p className="truncate text-sm text-text-medium">{enquiry.event_type} · {new Date(`${enquiry.event_date}T00:00:00`).toLocaleDateString()}</p></div>
                <span className="rounded-full bg-cream px-3 py-1 text-xs capitalize">{enquiry.status}</span>
              </li>
            ))}</ul>
          )}
        </section>

        <section className="rounded-2xl border border-border bg-white shadow-sm">
          <div className="flex items-center justify-between border-b border-border p-5">
            <div><h2 className="font-display text-xl font-bold">Upcoming events</h2><p className="text-sm text-text-light">Programs scheduled over the next seven days</p></div>
            <Link href="/admin/planner" className="text-sm font-semibold text-primary hover:underline">Open planner</Link>
          </div>
          {bookings.length === 0 ? <p className="p-6 text-sm text-text-light">No upcoming bookings.</p> : (
            <ul className="divide-y divide-border">{bookings.map((booking) => (
              <li key={booking.id} className="flex items-center justify-between gap-4 p-4">
                <div className="min-w-0"><p className="truncate font-semibold">{booking.program_name || booking.event_type || customerNames.get(booking.customer_id) || "Program"}</p><p className="truncate text-sm text-text-medium">{customerNames.get(booking.customer_id) ?? "Customer"} · {booking.venue} · {new Date(`${booking.event_date}T00:00:00`).toLocaleDateString()}{booking.start_time ? ` · ${booking.start_time.slice(0, 5)}` : ""}</p></div>
                <span className="whitespace-nowrap text-sm font-semibold">₹{Number(booking.total).toLocaleString("en-IN")}</span>
              </li>
            ))}</ul>
          )}
        </section>
      </div>

      <section className="mt-6 rounded-2xl border border-border bg-white shadow-sm">
        <div className="border-b border-border p-5">
          <h2 className="flex items-center gap-2 font-display text-xl font-bold"><Activity className="h-5 w-5 text-secondary" />Recent admin activity</h2>
        </div>
        {activity.length === 0 ? <p className="p-6 text-sm text-text-light">No audited admin changes yet.</p> : (
          <ul className="divide-y divide-border sm:grid sm:grid-cols-2 sm:divide-x">
            {activity.map((entry) => (
              <li key={entry.id} className="p-4 text-sm">
                <p><span className="font-semibold capitalize">{entry.action}</span> in <span className="font-medium">{entry.entity_table.replaceAll("_", " ")}</span></p>
                <p className="mt-1 text-xs text-text-light">{new Date(entry.created_at).toLocaleString()}</p>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
