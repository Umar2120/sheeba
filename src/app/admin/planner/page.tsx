import AdminLayout from "@/components/admin-layout";
import { getMonthGridDays, getPeriodRange, getPlannerRange, parseIsoDate, todayInBusinessTimezone, type PlannerPeriod, type PlannerView } from "@/lib/event-dates";
import { requireAdmin } from "@/lib/supabase/auth";
import PlannerContent from "./planner-content";

const views: PlannerView[] = ["month", "week", "day", "agenda"];
const periods: PlannerPeriod[] = ["", "today", "tomorrow", "this_week", "this_month", "upcoming", "past"];
const statuses = ["enquiry", "pending", "confirmed", "in_preparation", "completed", "cancelled"] as const;

export default async function PlannerPage({
  searchParams,
}: {
  searchParams: Promise<{
    view?: string;
    date?: string;
    period?: string;
    status?: string;
    q?: string;
    tasks?: string;
  }>;
}) {
  const params = await searchParams;
  const view = views.includes(params.view as PlannerView) ? (params.view as PlannerView) : "month";
  const period = periods.includes(params.period as PlannerPeriod) ? (params.period as PlannerPeriod) : "";
  const selectedDate = parseIsoDate(params.date ?? "") ? params.date! : todayInBusinessTimezone();
  const status = statuses.find((value) => value === params.status) ?? "";
  const search = (params.q ?? "").trim().replace(/[^a-zA-Z0-9+@ .-]/g, "").slice(0, 100);
  const showTasks = params.tasks === "1";
  const { supabase, profile } = await requireAdmin();
  const monthGridDays = view === "month" ? getMonthGridDays(selectedDate) : [];
  const range = getPeriodRange(period) ?? (
    view === "month"
      ? { start: monthGridDays[0], end: monthGridDays[monthGridDays.length - 1] }
      : getPlannerRange(view, selectedDate)
  );

  let bookingQuery = supabase
    .from("bookings")
    .select("*")
    .is("deleted_at", null)
    .order("event_date", { ascending: period !== "past" })
    .order("start_time", { ascending: true, nullsFirst: true })
    .limit(1000);
  if (range.start) bookingQuery = bookingQuery.gte("event_date", range.start);
  if (range.end) bookingQuery = bookingQuery.lte("event_date", range.end);
  if (status) bookingQuery = bookingQuery.eq("status", status);

  const [bookingsResult, tasksResult] = await Promise.all([
    bookingQuery,
    showTasks
      ? (() => {
          let query = supabase
            .from("tasks")
            .select("*")
            .order("due_date", { ascending: period !== "past" })
            .order("due_time", { ascending: true, nullsFirst: true })
            .limit(1000);
          if (range.start) query = query.gte("due_date", range.start);
          if (range.end) query = query.lte("due_date", range.end);
          return query;
        })()
      : Promise.resolve({ data: [], error: null }),
  ]);
  if (bookingsResult.error || tasksResult.error) {
    console.error("Event planner could not be loaded:", bookingsResult.error?.message ?? tasksResult.error?.message);
    throw new Error("Unable to load the event planner.");
  }

  const bookings = bookingsResult.data ?? [];
  const bookingIds = bookings.map((booking) => booking.id);
  const customerIds = Array.from(new Set(bookings.map((booking) => booking.customer_id)));
  const [customersResult, itemsResult] = bookingIds.length > 0
    ? await Promise.all([
        supabase.from("customers").select("id, name").in("id", customerIds),
        supabase
          .from("booking_items")
          .select("booking_id, item_name_snapshot")
          .in("booking_id", bookingIds)
          .order("created_at", { ascending: true }),
      ])
    : [{ data: [], error: null }, { data: [], error: null }];
  if (customersResult.error || itemsResult.error) {
    console.error("Event planner details could not be loaded:", customersResult.error?.message ?? itemsResult.error?.message);
    throw new Error("Unable to load event planner details.");
  }

  const customerNames = new Map((customersResult.data ?? []).map((customer) => [customer.id, customer.name]));
  const itemsByBooking = new Map<string, string[]>();
  for (const item of itemsResult.data ?? []) {
    const items = itemsByBooking.get(item.booking_id) ?? [];
    items.push(item.item_name_snapshot);
    itemsByBooking.set(item.booking_id, items);
  }
  const events = bookings
    .map((booking) => ({
      ...booking,
      customerName: customerNames.get(booking.customer_id) ?? "Client",
      menuItems: itemsByBooking.get(booking.id) ?? [],
    }))
    .filter((booking) => {
      if (!search) return true;
      const haystack = [
        booking.program_name,
        booking.event_type,
        booking.venue,
        booking.venue_address,
        booking.city,
        booking.customerName,
      ].join(" ").toLocaleLowerCase();
      return haystack.includes(search.toLocaleLowerCase());
    });

  return (
    <AdminLayout userName={profile.full_name}>
      <PlannerContent
        events={events}
        tasks={showTasks ? tasksResult.data ?? [] : []}
        view={period ? "agenda" : view}
        selectedDate={selectedDate}
        period={period}
        statusFilter={status}
        search={search}
        showTasks={showTasks}
      />
    </AdminLayout>
  );
}
