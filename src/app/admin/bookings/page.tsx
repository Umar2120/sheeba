import AdminLayout from "@/components/admin-layout";
import AdminPagination from "@/components/admin-pagination";
import { requireAdmin } from "@/lib/supabase/auth";
import BookingsContent from "./bookings-content";

const pageSize = 10;

export default async function AdminBookingsPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string; q?: string; status?: string; from?: string; to?: string }>;
}) {
  const params = await searchParams;
  const parsedPage = Number.parseInt(params.page ?? "1", 10);
  const page = Number.isSafeInteger(parsedPage) && parsedPage > 0 ? parsedPage : 1;
  const search = (params.q ?? "").trim().replace(/[^a-zA-Z0-9+@ .-]/g, "").slice(0, 100);
  const allowedStatuses = ["enquiry", "pending", "confirmed", "in_preparation", "completed", "cancelled"] as const;
  const status = allowedStatuses.find((value) => value === params.status) ?? "";
  const validDate = (value: string | undefined) =>
    Boolean(value && /^\d{4}-\d{2}-\d{2}$/.test(value) && !Number.isNaN(Date.parse(`${value}T00:00:00`)));
  const dateFrom = validDate(params.from) ? params.from! : "";
  const dateTo = validDate(params.to) ? params.to! : "";
  const { supabase, profile } = await requireAdmin();

  const [customerOptionsResult, menuOptionsResult] = await Promise.all([
    supabase
      .from("customers")
      .select("id, name, phone, whatsapp_phone, email, address")
      .is("deleted_at", null)
      .order("name", { ascending: true })
      .limit(500),
    supabase
      .from("menu_items")
      .select("id, name, category_id")
      .eq("is_active", true)
      .eq("is_available", true)
      .is("deleted_at", null)
      .order("name", { ascending: true })
      .limit(500),
  ]);
  if (customerOptionsResult.error || menuOptionsResult.error) {
    console.error("Booking form options could not be loaded:", customerOptionsResult.error?.message ?? menuOptionsResult.error?.message);
    throw new Error("Unable to load booking form data.");
  }

  let query = supabase
    .from("bookings")
    .select("*", { count: "exact" })
    .is("deleted_at", null)
    .order("event_date", { ascending: true });
  if (status) query = query.eq("status", status);
  if (dateFrom) query = query.gte("event_date", dateFrom);
  if (dateTo) query = query.lte("event_date", dateTo);
  if (search) {
    const matchingCustomers = await supabase
      .from("customers")
      .select("id")
      .is("deleted_at", null)
      .or(`name.ilike.%${search}%,phone.ilike.%${search}%,whatsapp_phone.ilike.%${search}%,email.ilike.%${search}%`)
      .limit(500);
    if (matchingCustomers.error) {
      console.error("Booking customer search failed:", matchingCustomers.error.message);
      throw new Error("Unable to search bookings.");
    }
    const searchTerms = [
      `venue.ilike.%${search}%`,
      `city.ilike.%${search}%`,
      `program_name.ilike.%${search}%`,
      `event_type.ilike.%${search}%`,
    ];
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
          supabase.from("customers").select("id, name, phone, whatsapp_phone, email, address").in("id", customerIds),
          supabase
            .from("booking_items")
            .select("booking_id, item_name_snapshot")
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
  if (dateFrom) pageParams.from = dateFrom;
  if (dateTo) pageParams.to = dateTo;
  return (
    <AdminLayout userName={profile.full_name}>
      <BookingsContent
        bookings={rows}
        customers={customerOptionsResult.data ?? []}
        menuOptions={menuOptionsResult.data ?? []}
        bookingItems={itemsResult.data ?? []}
        customerNames={customerNamesResult.data ?? []}
        search={search}
        statusFilter={status}
        dateFrom={dateFrom}
        dateTo={dateTo}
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
