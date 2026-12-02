import AdminLayout from "@/components/admin-layout";
import AdminPagination from "@/components/admin-pagination";
import { requireAdmin } from "@/lib/supabase/auth";
import CategoriesContent from "./categories-content";

const pageSize = 10;

export default async function AdminCategoriesPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string; q?: string }>;
}) {
  const params = await searchParams;
  const parsedPage = Number.parseInt(params.page ?? "1", 10);
  const page = Number.isSafeInteger(parsedPage) && parsedPage > 0 ? parsedPage : 1;
  const search = (params.q ?? "").trim().replace(/[%_,()]/g, "").slice(0, 100);
  const { supabase, profile } = await requireAdmin();

  let query = supabase
    .from("menu_categories")
    .select("*", { count: "exact" })
    .is("deleted_at", null)
    .order("position", { ascending: true })
    .order("name", { ascending: true });
  if (search) query = query.ilike("name", `%${search}%`);

  const { data, error, count } = await query.range(
    (page - 1) * pageSize,
    page * pageSize - 1
  );
  if (error) {
    console.error("Categories could not be loaded:", error.message);
    throw new Error("Unable to load categories.");
  }

  const pageCount = Math.max(1, Math.ceil((count ?? 0) / pageSize));
  return (
    <AdminLayout userName={profile.full_name}>
      <CategoriesContent categories={data ?? []} search={search} />
      <AdminPagination
        pathname="/admin/categories"
        page={Math.min(page, pageCount)}
        pageCount={pageCount}
        params={search ? { q: search } : {}}
      />
    </AdminLayout>
  );
}
