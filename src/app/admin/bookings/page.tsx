import AdminLayout from "@/components/admin-layout";
import AdminPagination from "@/components/admin-pagination";
import { requireAdmin } from "@/lib/supabase/auth";
import BookingsContent from "./bookings-content";

const pageSize = 10;

export default async function AdminBookingsPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string; q?: string; status?: string }>;
}) {
  const params = await searchParams;
  const parsedPage = Number.parseInt(params.page ?? "1", 10);
  const page = Number.isSafeInteger(parsedPage) && parsedPage > 0 ? parsedPage : 1;
  const search = (params.q ?? "").trim().replace(/[^a-zA-Z0-9+@ .-]/g, "").slice(0, 100);
  const allowedStatuses = ["enquiry", "tentative", "confirmed", "completed", "cancelled"] as const;
  const status = allowedStatuses.find((value) => value === params.status) ?? "";
  const { supabase, profile } = await requireAdmin();

  const [customersResult, menuResult] = await Promise.all([
    supabase
      .from("customers")
      .select("id, name, phone")
      .is("deleted_at", null)
      .order("name", { ascending: true })
      .limit(500),
    supabase
      .from("menu_items")
      .select("id, name, price, quantity, unit")
      .eq("is_active", true)
      .eq("is_available", true)
      .is("deleted_at", null)
      .order("name", { ascending: true })
      .limit(500),
  ]);
  if (customersResult.error || menuResult.error) {
    console.error("Booking form data could not be loaded:", customersResult.error?.message ?? menuResult.error?.message);
    throw new Error("Unable to load booking form data.");
  }

  let query = supabase
    .from("bookings")
    .select("*", { count: "exact" })
    .is("deleted_at", null)
    .order("event_date", { ascending: true });
  if (status) query = query.eq("status", status);
  if (search) {
    const matchingCustomers = await supabase
      .from("customers")
      .select("id")
      .is("deleted_at", null)
      .or(`name.ilike.%${search}%,phone.ilike.%${search}%,email.ilike.%${search}%`)
      .limit(500);
    if (matchingCustomers.error) {
      console.error("Booking customer search failed:", matchingCustomers.error.message);
      throw new Error("Unable to search bookings.");
    }
    const searchTerms = [`venue.ilike.%${search}%`];
    if (matchingCustomers.data.length > 0) {
      searchTerms.push(`customer_id.in.(${matchingCustomers.data.map((customer) => customer.id).join(",")})`);
    }
    query = query.or(searchTerms.join(","));
  }
  const { data: bookings, error, count } = await query.range(
    (page - 1) * pageSize,
    page * pageSize - 1
  );
  if (error) {
    console.error("Bookings could not be loaded:", error.message);
    throw new Error("Unable to load bookings.");
  }

  const rows = bookings ?? [];
  const customerIds = Array.from(new Set(rows.map((booking) => booking.customer_id)));
  const bookingIds = rows.map((booking) => booking.id);
  const [customerNamesResult, itemsResult] =
    bookingIds.length > 0
      ? await Promise.all([
          supabase.from("customers").select("id, name, phone").in("id", customerIds),
          supabase
            .from("booking_items")
            .select("booking_id, item_name_snapshot, quantity, unit, line_total")
            .in("booking_id", bookingIds),
        ])
      : [{ data: [], error: null }, { data: [], error: null }];
  if (customerNamesResult.error || itemsResult.error) {
    console.error("Booking details could not be loaded:", customerNamesResult.error?.message ?? itemsResult.error?.message);
    throw new Error("Unable to load booking details.");
  }

  const pageCount = Math.max(1, Math.ceil((count ?? 0) / pageSize));
  const pageParams: Record<string, string> = {};
  if (search) pageParams.q = search;
  if (status) pageParams.status = status;
  return (
    <AdminLayout userName={profile.full_name}>
      <BookingsContent
        bookings={rows}
        customers={customersResult.data ?? []}
        bookingItems={itemsResult.data ?? []}
        menuItems={menuResult.data ?? []}
        customerNames={customerNamesResult.data ?? []}
        search={search}
        statusFilter={status}
      />
      <AdminPagination
        pathname="/admin/bookings"
        page={Math.min(page, pageCount)}
        pageCount={pageCount}
        params={pageParams}
      />
    </AdminLayout>
  );
}
