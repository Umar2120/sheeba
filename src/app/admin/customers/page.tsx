import AdminLayout from "@/components/admin-layout";
import AdminPagination from "@/components/admin-pagination";
import { requireAdmin } from "@/lib/supabase/auth";
import CustomersContent from "./customers-content";

const pageSize = 10;

export default async function AdminCustomersPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string; q?: string; history?: string }>;
}) {
  const params = await searchParams;
  const parsedPage = Number.parseInt(params.page ?? "1", 10);
  const page = Number.isSafeInteger(parsedPage) && parsedPage > 0 ? parsedPage : 1;
  const search = (params.q ?? "").trim().replace(/[^a-zA-Z0-9+@ .-]/g, "").slice(0, 100);
  const historyFilter =
    params.history === "bookings" || params.history === "enquiries"
      ? params.history
      : "";
  const { supabase, profile } = await requireAdmin();

  let historyCustomerIds: string[] | null = null;
  if (historyFilter) {
    const historyQuery =
      historyFilter === "bookings"
        ? supabase.from("bookings").select("customer_id").is("deleted_at", null)
        : supabase.from("enquiries").select("customer_id").is("deleted_at", null);
    const { data: historyRows, error: historyError } = await historyQuery.range(0, 9999);
    if (historyError) {
      console.error("Customer history filter failed:", historyError.message);
      throw new Error("Unable to filter customers.");
    }
    historyCustomerIds = Array.from(
      new Set(historyRows.flatMap((row) => (row.customer_id ? [row.customer_id] : [])))
    );
  }

  let query = supabase
    .from("customers")
    .select("*", { count: "exact" })
    .is("deleted_at", null)
    .order("created_at", { ascending: false });
  if (historyCustomerIds) {
    query = query.in(
      "id",
      historyCustomerIds.length > 0 ? historyCustomerIds : ["00000000-0000-0000-0000-000000000000"]
    );
  }
  if (search) {
    query = query.or(
      `name.ilike.%${search}%,phone.ilike.%${search}%,email.ilike.%${search}%`
    );
  }
  const { data, error, count } = await query.range(
    (page - 1) * pageSize,
    page * pageSize - 1
  );
  if (error) {
    console.error("Customers could not be loaded:", error.message);
    throw new Error("Unable to load customers.");
  }

  const customers = data ?? [];
  const customerIds = customers.map((customer) => customer.id);
  const [bookingsResult, enquiriesResult] =
    customerIds.length > 0
      ? await Promise.all([
          supabase
            .from("bookings")
            .select("customer_id")
            .in("customer_id", customerIds)
            .is("deleted_at", null),
          supabase
            .from("enquiries")
            .select("customer_id")
            .in("customer_id", customerIds)
            .is("deleted_at", null),
        ])
      : [{ data: [], error: null }, { data: [], error: null }];

  if (bookingsResult.error || enquiriesResult.error) {
    console.error("Customer history counts failed:", bookingsResult.error?.message ?? enquiriesResult.error?.message);
    throw new Error("Unable to load customer history.");
  }

  const historyCounts = new Map<string, { bookings: number; enquiries: number }>();
  for (const customerId of customerIds) historyCounts.set(customerId, { bookings: 0, enquiries: 0 });
  for (const booking of bookingsResult.data ?? []) {
    if (booking.customer_id) historyCounts.get(booking.customer_id)!.bookings += 1;
  }
  for (const enquiry of enquiriesResult.data ?? []) {
    if (enquiry.customer_id) historyCounts.get(enquiry.customer_id)!.enquiries += 1;
  }

  const pageCount = Math.max(1, Math.ceil((count ?? 0) / pageSize));
  return (
    <AdminLayout userName={profile.full_name}>
      <CustomersContent
        customers={customers}
        historyCounts={historyCounts}
        search={search}
        historyFilter={historyFilter}
      />
      <AdminPagination
        pathname="/admin/customers"
        page={Math.min(page, pageCount)}
        pageCount={pageCount}
        params={{
          ...(search ? { q: search } : {}),
          ...(historyFilter ? { history: historyFilter } : {}),
        }}
      />
    </AdminLayout>
  );
}
