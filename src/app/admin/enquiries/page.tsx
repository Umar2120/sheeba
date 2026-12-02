import AdminLayout from "@/components/admin-layout";
import AdminPagination from "@/components/admin-pagination";
import { requireAdmin } from "@/lib/supabase/auth";
import EnquiriesContent from "./enquiries-content";

const pageSize = 10;

export default async function AdminEnquiriesPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string; q?: string; status?: string }>;
}) {
  const params = await searchParams;
  const parsedPage = Number.parseInt(params.page ?? "1", 10);
  const page = Number.isSafeInteger(parsedPage) && parsedPage > 0 ? parsedPage : 1;
  const search = (params.q ?? "").trim().replace(/[^a-zA-Z0-9+@ .-]/g, "").slice(0, 100);
  const allowedStatuses = ["new", "contacted", "follow-up", "confirmed", "cancelled"];
  const status = allowedStatuses.includes(params.status ?? "") ? params.status ?? "" : "";
  const { supabase, profile } = await requireAdmin();

  let query = supabase
    .from("enquiries")
    .select("*", { count: "exact" })
    .is("deleted_at", null)
    .order("created_at", { ascending: false });
  if (status) query = query.eq("status", status as "new" | "contacted" | "follow-up" | "confirmed" | "cancelled");
  if (search) {
    query = query.or(
      `customer_name.ilike.%${search}%,phone.ilike.%${search}%,email.ilike.%${search}%,event_type.ilike.%${search}%`
    );
  }
  const { data, error, count } = await query.range(
    (page - 1) * pageSize,
    page * pageSize - 1
  );
  if (error) {
    console.error("Enquiries could not be loaded:", error.message);
    throw new Error("Unable to load enquiries.");
  }

  const pageCount = Math.max(1, Math.ceil((count ?? 0) / pageSize));
  const pageParams: Record<string, string> = {};
  if (search) pageParams.q = search;
  if (status) pageParams.status = status;
  return (
    <AdminLayout userName={profile.full_name}>
      <EnquiriesContent enquiries={data ?? []} search={search} statusFilter={status} />
      <AdminPagination
        pathname="/admin/enquiries"
        page={Math.min(page, pageCount)}
        pageCount={pageCount}
        params={pageParams}
      />
    </AdminLayout>
  );
}
