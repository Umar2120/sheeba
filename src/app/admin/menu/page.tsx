import AdminLayout from "@/components/admin-layout";
import AdminPagination from "@/components/admin-pagination";
import { requireAdmin } from "@/lib/supabase/auth";
import MenuContent from "./menu-content";

const pageSize = 10;

export default async function AdminMenuPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string; q?: string; category?: string }>;
}) {
  const params = await searchParams;
  const parsedPage = Number.parseInt(params.page ?? "1", 10);
  const page = Number.isSafeInteger(parsedPage) && parsedPage > 0 ? parsedPage : 1;
  const search = (params.q ?? "").trim().replace(/[%_,()]/g, "").slice(0, 100);
  const categoryFilter = params.category ?? "";
  const { supabase, profile } = await requireAdmin();

  let itemsQuery = supabase
    .from("menu_items")
    .select("*", { count: "exact" })
    .is("deleted_at", null)
    .order("position", { ascending: true })
    .order("name", { ascending: true });

  if (search) itemsQuery = itemsQuery.ilike("name", `%${search}%`);
  if (categoryFilter) itemsQuery = itemsQuery.eq("category_id", categoryFilter);

  const [itemsResult, categoriesResult] = await Promise.all([
    itemsQuery.range((page - 1) * pageSize, page * pageSize - 1),
    supabase
      .from("menu_categories")
      .select("*")
      .is("deleted_at", null)
      .order("position", { ascending: true })
      .order("name", { ascending: true }),
  ]);

  if (itemsResult.error || categoriesResult.error) {
    console.error(
      "Admin menu data could not be loaded:",
      itemsResult.error?.message ?? categoriesResult.error?.message
    );
    throw new Error("Unable to load menu management data.");
  }

  const queryParams: Record<string, string> = {};
  if (search) queryParams.q = search;
  if (categoryFilter) queryParams.category = categoryFilter;
  const pageCount = Math.max(1, Math.ceil((itemsResult.count ?? 0) / pageSize));

  return (
    <AdminLayout userName={profile.full_name}>
      <MenuContent
        items={itemsResult.data ?? []}
        categories={categoriesResult.data ?? []}
        search={search}
        categoryFilter={categoryFilter}
      />
      <AdminPagination
          pathname="/admin/menu"
          page={Math.min(page, pageCount)}
          pageCount={pageCount}
          params={queryParams}
        />
    </AdminLayout>
  );
}
