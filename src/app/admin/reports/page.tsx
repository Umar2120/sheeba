import AdminLayout from "@/components/admin-layout";
import { requireAdmin } from "@/lib/supabase/auth";
import ReportsContent from "./reports-content";

export default async function AdminReportsPage() {
  const { supabase, profile } = await requireAdmin();
  const [customers, menu, enquiries, bookings] = await Promise.all([
    supabase.from("customers").select("id", { count: "exact", head: true }).is("deleted_at", null),
    supabase.from("menu_items").select("id", { count: "exact", head: true }).is("deleted_at", null),
    supabase.from("enquiries").select("id", { count: "exact", head: true }).is("deleted_at", null),
    supabase.from("bookings").select("id", { count: "exact", head: true }).is("deleted_at", null),
  ]);
  const error = [customers, menu, enquiries, bookings].find((result) => result.error)?.error;
  if (error) {
    console.error("Report totals could not be loaded:", error.message);
    throw new Error("Unable to load report totals.");
  }

  return (
    <AdminLayout userName={profile.full_name}>
      <ReportsContent counts={{
        customers: customers.count ?? 0,
        menu: menu.count ?? 0,
        enquiries: enquiries.count ?? 0,
        bookings: bookings.count ?? 0,
      }} />
    </AdminLayout>
  );
}
