import AdminLayout from "@/components/admin-layout";
import { requireAdmin } from "@/lib/supabase/auth";
import DashboardContent from "./dashboard-content";

export default async function AdminPage() {
  const { supabase, profile } = await requireAdmin();
  const today = new Date().toISOString().slice(0, 10);
  const [customersCount, menuCount, enquiriesCount, bookingsCount, enquiries, bookings, activity] =
    await Promise.all([
      supabase.from("customers").select("id", { count: "exact", head: true }).is("deleted_at", null),
      supabase.from("menu_items").select("id", { count: "exact", head: true }).eq("is_active", true).is("deleted_at", null),
      supabase.from("enquiries").select("id", { count: "exact", head: true }).eq("status", "new").is("deleted_at", null),
      supabase.from("bookings").select("id", { count: "exact", head: true }).gte("event_date", today).in("status", ["enquiry", "tentative", "confirmed"]).is("deleted_at", null),
      supabase.from("enquiries").select("id, customer_name, event_type, event_date, status, created_at").is("deleted_at", null).order("created_at", { ascending: false }).limit(5),
      supabase.from("bookings").select("id, customer_id, event_date, venue, status, total, remaining_balance").gte("event_date", today).is("deleted_at", null).order("event_date", { ascending: true }).limit(5),
      supabase.from("activity_logs").select("id, action, entity_table, created_at").order("created_at", { ascending: false }).limit(8),
    ]);

  const errors = [customersCount, menuCount, enquiriesCount, bookingsCount, enquiries, bookings, activity]
    .map((result) => result.error?.message)
    .filter(Boolean);
  if (errors.length > 0) {
    console.error("Dashboard data could not be loaded:", errors);
    throw new Error("Unable to load the dashboard.");
  }
  const customerIds = Array.from(new Set((bookings.data ?? []).map((booking) => booking.customer_id)));
  const { data: customers, error: customerError } = customerIds.length > 0
    ? await supabase.from("customers").select("id, name").in("id", customerIds)
    : { data: [], error: null };
  if (customerError) {
    console.error("Dashboard customer names could not be loaded:", customerError.message);
    throw new Error("Unable to load dashboard booking details.");
  }

  return (
    <AdminLayout userName={profile.full_name}>
      <DashboardContent
        customersCount={customersCount.count ?? 0}
        menuItemsCount={menuCount.count ?? 0}
        newEnquiriesCount={enquiriesCount.count ?? 0}
        upcomingBookingsCount={bookingsCount.count ?? 0}
        enquiries={enquiries.data ?? []}
        bookings={bookings.data ?? []}
        customers={customers ?? []}
        activity={activity.data ?? []}
      />
    </AdminLayout>
  );
}