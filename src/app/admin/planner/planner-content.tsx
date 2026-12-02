"use client";

import Link from "next/link";
import { useMemo } from "react";
import { addDays, getPlannerRange, getViewDays, parseIsoDate, todayInBusinessTimezone, type PlannerPeriod, type PlannerView } from "@/lib/event-dates";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { Database } from "@/lib/supabase/database.types";

type Booking = Database["public"]["Tables"]["bookings"]["Row"] & {
  customerName: string;
  menuItems: string[];
};
type Task = Database["public"]["Tables"]["tasks"]["Row"];

const eventStatuses = ["enquiry", "pending", "confirmed", "in_preparation", "completed", "cancelled"] as const;
const periods: { value: PlannerPeriod; label: string }[] = [
  { value: "", label: "Selected view" },
  { value: "today", label: "Today" },
  { value: "tomorrow", label: "Tomorrow" },
  { value: "this_week", label: "This week" },
  { value: "this_month", label: "This month" },
  { value: "upcoming", label: "Upcoming" },
  { value: "past", label: "Past events" },
];

function dateLabel(value: string, options: Intl.DateTimeFormatOptions = { month: "short", day: "numeric" }) {
  const date = parseIsoDate(value);
  return date ? new Intl.DateTimeFormat("en", { ...options, timeZone: "UTC" }).format(date) : value;
}

function eventTone(status: Booking["status"]) {
  if (status === "confirmed" || status === "in_preparation") return "border-l-emerald-700 bg-emerald-50";
  if (status === "cancelled") return "border-l-red-600 bg-red-50";
  if (status === "completed") return "border-l-slate-400 bg-slate-50";
  return "border-l-amber-500 bg-amber-50";
}

function PlannerEvent({ event, compact = false }: { event: Booking; compact?: boolean }) {
  const title = event.program_name || event.event_type || "Program";
  return (
    <Link href={`/admin/bookings/${event.id}`} title={`${title} · ${event.customerName}`} className={`block rounded-md border-l-2 px-2 ${compact ? "py-1" : "py-1.5"} text-left text-xs hover:brightness-95 ${eventTone(event.status)}`}>
      <span className="block truncate font-semibold">{event.start_time ? event.start_time.slice(0, 5) : "Time TBD"} · {title}</span>
      <span className="block truncate text-text-medium">{event.customerName}{event.venue ? ` · ${event.venue}` : ""}</span>
      {event.menuItems.slice(0, 3).map((item, index) => <span key={`${event.id}-${index}`} className="block truncate text-[10px] text-text-light">{item}</span>)}
      {event.menuItems.length > 3 && <span className="block text-[10px] text-text-light">+{event.menuItems.length - 3} more menu items</span>}
      {!compact && <span className="mt-1 block capitalize text-text-light">{event.status.replaceAll("_", " ")}</span>}
    </Link>
  );
}

export default function PlannerContent({
  events,
  tasks,
  view,
  selectedDate,
  period,
  statusFilter,
  search,
  showTasks,
}: {
  events: Booking[];
  tasks: Task[];
  view: PlannerView;
  selectedDate: string;
  period: PlannerPeriod;
  statusFilter: string;
  search: string;
  showTasks: boolean;
}) {
  const viewDays = useMemo(() => getViewDays(view, selectedDate), [view, selectedDate]);
  const eventsByDate = useMemo(() => {
    const result = new Map<string, Booking[]>();
    for (const event of events) {
      const dayEvents = result.get(event.event_date) ?? [];
      dayEvents.push(event);
      result.set(event.event_date, dayEvents);
    }
    return result;
  }, [events]);
  const tasksByDate = useMemo(() => {
    const result = new Map<string, Task[]>();
    for (const task of tasks) {
      const dayTasks = result.get(task.due_date) ?? [];
      dayTasks.push(task);
      result.set(task.due_date, dayTasks);
    }
    return result;
  }, [tasks]);
  const range = getPlannerRange(view, selectedDate);
  const heading = period
    ? periods.find((option) => option.value === period)?.label ?? "Event planner"
    : view === "month"
      ? dateLabel(selectedDate, { month: "long", year: "numeric" })
      : view === "week"
        ? `${dateLabel(range.start ?? selectedDate)} – ${dateLabel(range.end ?? selectedDate, { month: "short", day: "numeric", year: "numeric" })}`
        : view === "day"
          ? dateLabel(selectedDate, { weekday: "long", month: "long", day: "numeric", year: "numeric" })
          : "Upcoming programs";
  const url = (changes: Partial<Record<"view" | "date" | "period" | "status" | "q" | "tasks", string>>) => {
    const values: Record<string, string> = {
      view,
      date: selectedDate,
      period,
      status: statusFilter,
      q: search,
      tasks: showTasks ? "1" : "",
      ...changes,
    };
    const query = new URLSearchParams();
    for (const [key, value] of Object.entries(values)) if (value) query.set(key, value);
    return `/admin/planner?${query.toString()}`;
  };
  const step = view === "month" ? -1 : view === "week" || view === "agenda" ? -7 : -1;
  const nextStep = Math.abs(step);
  const monthDate = parseIsoDate(selectedDate);
  const previousDate = view === "month" && monthDate
    ? new Date(Date.UTC(monthDate.getUTCFullYear(), monthDate.getUTCMonth() - 1, 1)).toISOString().slice(0, 10)
    : addDays(selectedDate, step);
  const nextDate = view === "month" && monthDate
    ? new Date(Date.UTC(monthDate.getUTCFullYear(), monthDate.getUTCMonth() + 1, 1)).toISOString().slice(0, 10)
    : addDays(selectedDate, nextStep);
  const bookingLabels = new Map(events.map((event) => [event.id, `${event.program_name || event.event_type || "Program"} · ${event.customerName}`]));

  function DayEvents({ date, compact = false }: { date: string; compact?: boolean }) {
    const dayEvents = eventsByDate.get(date) ?? [];
    return <div className="mt-1 space-y-1">{dayEvents.map((event) => <PlannerEvent key={event.id} event={event} compact={compact} />)}</div>;
  }

  return (
    <div className="admin-content-page mx-auto max-w-[1500px]">
      <header className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-primary">Event planner</h1>
          <p className="mt-1 text-text-medium">Plan programs, review bookings, and keep service tasks close at hand.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link className="inline-flex items-center justify-center rounded-xl bg-primary px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-primary-dark" href="/admin/bookings">Manage bookings</Link>
          <Link className="inline-flex items-center justify-center rounded-xl border-2 border-primary px-4 py-2 text-sm font-medium text-primary transition-colors hover:bg-primary/10" href="/admin/tasks">Manage tasks</Link>
        </div>
      </header>

      <form method="get" className="mb-5 grid gap-3 rounded-2xl border border-border bg-white p-4 sm:grid-cols-2 lg:grid-cols-6">
        <label className="space-y-1 text-xs font-semibold text-text-medium">View<select name="view" defaultValue={view} className="h-10 w-full rounded-xl border border-border bg-white px-3 text-sm text-foreground"><option value="month">Month</option><option value="week">Week</option><option value="day">Day</option><option value="agenda">Agenda</option></select></label>
        <label className="space-y-1 text-xs font-semibold text-text-medium">Date<Input type="date" name="date" defaultValue={selectedDate} disabled={Boolean(period)} className="text-foreground" /><span className="block font-normal">{period ? "Disabled while a time range is selected." : "Used by the selected calendar view."}</span></label>
        <label className="space-y-1 text-xs font-semibold text-text-medium">Time range<select name="period" defaultValue={period} className="h-10 w-full rounded-xl border border-border bg-white px-3 text-sm text-foreground">{periods.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}</select></label>
        <label className="space-y-1 text-xs font-semibold text-text-medium">Program status<select name="status" defaultValue={statusFilter} className="h-10 w-full rounded-xl border border-border bg-white px-3 text-sm text-foreground"><option value="">All statuses</option>{eventStatuses.map((status) => <option key={status} value={status}>{status.replaceAll("_", " ")}</option>)}</select></label>
        <label className="space-y-1 text-xs font-semibold text-text-medium">Search<Input name="q" defaultValue={search} maxLength={100} placeholder="Program, client, venue" className="text-foreground" /></label>
        <label className="flex items-center gap-2 self-end pb-2 text-sm"><input type="checkbox" name="tasks" value="1" defaultChecked={showTasks} className="accent-primary" />Show tasks</label>
        <div className="flex flex-wrap gap-2 sm:col-span-2 lg:col-span-6">
          <Button type="submit" variant="outline">Apply filters</Button>
          <Button type="button" variant="ghost" onClick={() => { window.location.href = url({ date: todayInBusinessTimezone(), period: "" }); }}>Today</Button>
          {!period && <div className="ml-auto flex gap-2">
            <Link href={url({ date: previousDate })} aria-label="Previous period" className="inline-flex items-center justify-center rounded-xl border-2 border-primary px-4 py-2 text-sm font-medium text-primary hover:bg-primary/10">Previous</Link>
            <Link href={url({ date: nextDate })} aria-label="Next period" className="inline-flex items-center justify-center rounded-xl border-2 border-primary px-4 py-2 text-sm font-medium text-primary hover:bg-primary/10">Next</Link>
          </div>}
        </div>
      </form>

      <div className={showTasks ? "grid gap-5 xl:grid-cols-[minmax(0,1fr)_320px]" : ""}>
        <section className="min-w-0 overflow-hidden rounded-2xl border border-border bg-white shadow-sm">
          <div className="flex items-center justify-between border-b border-border p-4">
            <h2 className="font-display text-xl font-bold">{heading}</h2>
            <span className="text-sm text-text-light">{events.length} {events.length === 1 ? "program" : "programs"}</span>
          </div>
          {view === "month" || view === "week" ? (
            <div className="overflow-x-auto">
              <div className={`min-w-[900px] ${view === "month" ? "grid grid-cols-7" : "grid grid-cols-7"}`}>
                {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((day) => <div key={day} className="border-b border-border bg-cream/60 p-2 text-center text-xs font-bold uppercase text-text-medium">{day}</div>)}
                {viewDays.map((date) => {
                  const inMonth = date.slice(0, 7) === selectedDate.slice(0, 7);
                  return (
                    <div key={date} className={`min-h-36 border-b border-r border-border p-1.5 ${view === "month" && !inMonth ? "bg-slate-50/70 text-text-light" : ""}`}>
                      <div className="flex items-center justify-between px-1">
                        <Link href={url({ view: "day", date })} className={`text-xs font-semibold hover:text-primary ${date === selectedDate ? "rounded-full bg-primary px-2 py-1 text-white" : ""}`}>{dateLabel(date, { day: "numeric" })}</Link>
                        <span className="text-[10px] text-text-light">{(eventsByDate.get(date) ?? []).length || ""}</span>
                      </div>
                      <DayEvents date={date} compact />
                      {(tasksByDate.get(date) ?? []).slice(0, 2).map((task) => <div key={task.id} className="mt-1 truncate rounded bg-violet-50 px-2 py-1 text-[11px] text-violet-900">Task · {task.title}</div>)}
                      {(tasksByDate.get(date) ?? []).length > 2 && <div className="text-[10px] text-text-light">+{(tasksByDate.get(date) ?? []).length - 2} tasks</div>}
                    </div>
                  );
                })}
              </div>
            </div>
          ) : view === "day" ? (
            <div className="divide-y divide-border">
              {(eventsByDate.get(selectedDate) ?? []).length === 0 && (tasksByDate.get(selectedDate) ?? []).length === 0
                ? <p className="p-10 text-center text-sm text-text-light">No programs or tasks on this date.</p>
                : <div className="space-y-3 p-4">{(eventsByDate.get(selectedDate) ?? []).map((event) => <PlannerEvent key={event.id} event={event} />)}{(tasksByDate.get(selectedDate) ?? []).map((task) => <TaskRow key={task.id} task={task} bookingLabel={task.booking_id ? bookingLabels.get(task.booking_id) : undefined} />)}</div>}
            </div>
          ) : (
            <div className="divide-y divide-border">
              {Array.from(new Set([...events.map((event) => event.event_date), ...tasks.map((task) => task.due_date)])).sort().map((date) => (
                <section key={date} className="p-4 sm:p-5">
                  <h3 className="mb-3 text-sm font-bold text-primary">{dateLabel(date, { weekday: "long", month: "long", day: "numeric", year: "numeric" })}</h3>
                  <div className="grid gap-3 lg:grid-cols-2">{(eventsByDate.get(date) ?? []).map((event) => <PlannerEvent key={event.id} event={event} />)}{(tasksByDate.get(date) ?? []).map((task) => <TaskRow key={task.id} task={task} bookingLabel={task.booking_id ? bookingLabels.get(task.booking_id) : undefined} />)}</div>
                </section>
              ))}
              {events.length === 0 && tasks.length === 0 && <p className="p-10 text-center text-sm text-text-light">No programs match this view and these filters.</p>}
            </div>
          )}
        </section>

        {showTasks && <aside className="rounded-2xl border border-border bg-white shadow-sm">
          <div className="flex items-center justify-between border-b border-border p-4"><div><h2 className="font-display text-lg font-bold">Tasks & reminders</h2><p className="text-xs text-text-light">{tasks.length} in this view</p></div><Link href="/admin/tasks" className="text-sm font-semibold text-primary hover:underline">Manage</Link></div>
          <div className="divide-y divide-border">
            {tasks.length === 0 ? <p className="p-5 text-sm text-text-light">No tasks due in this period.</p> : tasks.map((task) => <TaskRow key={task.id} task={task} bookingLabel={task.booking_id ? bookingLabels.get(task.booking_id) : undefined} />)}
          </div>
        </aside>}
      </div>
    </div>
  );
}

function TaskRow({ task, bookingLabel }: { task: Task; bookingLabel?: string }) {
  return (
    <div className="rounded-xl border border-border bg-white p-3">
      <div className="flex items-start justify-between gap-3">
        <div><p className="font-semibold">{task.title}</p><p className="mt-1 text-xs text-text-medium">{dateLabel(task.due_date, { month: "short", day: "numeric" })}{task.due_time ? ` · ${task.due_time.slice(0, 5)}` : ""}</p></div>
        <span className={`shrink-0 rounded-full px-2 py-1 text-[10px] font-semibold capitalize ${task.priority === "high" ? "bg-red-100 text-red-800" : task.priority === "medium" ? "bg-amber-100 text-amber-900" : "bg-green-100 text-green-800"}`}>{task.priority}</span>
      </div>
      {bookingLabel && <p className="mt-2 text-xs text-text-light">{bookingLabel}</p>}
      <p className="mt-1 text-xs capitalize text-text-light">{task.status.replaceAll("_", " ")} · {task.visibility}</p>
    </div>
  );
}
