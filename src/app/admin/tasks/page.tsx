import AdminLayout from "@/components/admin-layout";
import { requireAdmin } from "@/lib/supabase/auth";
import TasksContent from "./tasks-content";

const statuses = ["pending", "in_progress", "completed"] as const;

export default async function TasksPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; status?: string; new?: string }>;
}) {
  const params = await searchParams;
  const search = (params.q ?? "").trim().replace(/[%_,()]/g, "").slice(0, 100);
  const status = statuses.find((value) => value === params.status) ?? "";
  const { supabase, profile } = await requireAdmin();

  let taskQuery = supabase
    .from("tasks")
    .select("*")
    .order("due_date", { ascending: true })
    .order("due_time", { ascending: true, nullsFirst: true })
    .limit(500);
  if (status) taskQuery = taskQuery.eq("status", status);
  if (search) taskQuery = taskQuery.or(`title.ilike.%${search}%,description.ilike.%${search}%`);

  const [tasksResult, bookingsResult] = await Promise.all([
    taskQuery,
    supabase
      .from("bookings")
      .select("id, program_name, event_type, event_date, customer_id")
      .is("deleted_at", null)
      .order("event_date", { ascending: false })
      .limit(500),
  ]);
  if (tasksResult.error || bookingsResult.error) {
    console.error("Task workspace could not be loaded:", tasksResult.error?.message ?? bookingsResult.error?.message);
    throw new Error("Unable to load the task workspace.");
  }

  const bookings = bookingsResult.data ?? [];
  const customerIds = Array.from(new Set(bookings.map((booking) => booking.customer_id)));
  const { data: customers, error: customerError } = customerIds.length > 0
    ? await supabase.from("customers").select("id, name").in("id", customerIds)
    : { data: [], error: null };
  if (customerError) {
    console.error("Task booking names could not be loaded:", customerError.message);
    throw new Error("Unable to load task booking labels.");
  }

  return (
    <AdminLayout userName={profile.full_name}>
      <TasksContent
        tasks={tasksResult.data ?? []}
        bookings={bookings.map((booking) => ({
          ...booking,
          customerName: customers?.find((customer) => customer.id === booking.customer_id)?.name ?? "Client",
        }))}
        search={search}
        statusFilter={status}
        startWithForm={params.new === "1"}
      />
    </AdminLayout>
  );
}
