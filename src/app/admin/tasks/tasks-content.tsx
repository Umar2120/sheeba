"use client";

import { useActionState, useState } from "react";
import { CheckCircle2, Pencil, Plus, Trash2 } from "lucide-react";
import { deleteTask, saveTask, setTaskStatus } from "@/app/actions/tasks";
import type { AdminActionState } from "@/app/actions/menu";
import AdminFeedback from "@/components/admin-feedback";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { Database } from "@/lib/supabase/database.types";

type Task = Database["public"]["Tables"]["tasks"]["Row"];
type BookingOption = {
  id: string;
  program_name: string | null;
  event_type: string | null;
  event_date: string;
  customer_id: string;
  customerName: string;
};

const initialState: AdminActionState = {};
const priorities = ["low", "medium", "high"] as const;
const statuses = ["pending", "in_progress", "completed"] as const;

export default function TasksContent({
  tasks,
  bookings,
  search,
  statusFilter,
  startWithForm,
}: {
  tasks: Task[];
  bookings: BookingOption[];
  search: string;
  statusFilter: string;
  startWithForm: boolean;
}) {
  const [editing, setEditing] = useState<Task | null>(null);
  const [showForm, setShowForm] = useState(startWithForm);
  const [state, action, pending] = useActionState(saveTask, initialState);

  const bookingLabels = new Map(
    bookings.map((booking) => [
      booking.id,
      `${booking.program_name ?? booking.event_type ?? "Program"} · ${booking.customerName} · ${new Date(`${booking.event_date}T00:00:00`).toLocaleDateString()}`,
    ])
  );

  return (
    <div className="admin-content-page mx-auto max-w-7xl">
      <AdminFeedback error={state.error} success={state.success} />
      <header className="mb-7 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-primary">Tasks & reminders</h1>
          <p className="mt-1 text-text-medium">Private tasks are visible only to you; shared tasks are visible to authorized admins.</p>
        </div>
        <Button type="button" onClick={() => { setEditing(null); setShowForm((value) => !value); }}><Plus className="mr-2 h-4 w-4" />{showForm ? "Close form" : "Add task"}</Button>
      </header>

      {showForm && (
        <section className="mb-7 rounded-2xl border border-border bg-white p-5 shadow-sm sm:p-7">
          <h2 className="mb-4 font-display text-xl font-bold">{editing ? "Edit task" : "New task or reminder"}</h2>
          <form key={editing?.id ?? "new-task"} action={action} className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <input type="hidden" name="id" value={editing?.id ?? ""} />
            <div className="space-y-2 sm:col-span-2"><label htmlFor="task-title" className="text-sm font-semibold">Task title</label><Input id="task-title" name="title" required minLength={2} maxLength={200} defaultValue={editing?.title ?? ""} /></div>
            <div className="space-y-2"><label htmlFor="task-date" className="text-sm font-semibold">Due date</label><Input id="task-date" name="dueDate" type="date" required defaultValue={editing?.due_date ?? new Date().toISOString().slice(0, 10)} /></div>
            <div className="space-y-2"><label htmlFor="task-time" className="text-sm font-semibold">Due time (optional)</label><Input id="task-time" name="dueTime" type="time" defaultValue={editing?.due_time?.slice(0, 5) ?? ""} /></div>
            <div className="space-y-2"><label htmlFor="task-priority" className="text-sm font-semibold">Priority</label><select id="task-priority" name="priority" defaultValue={editing?.priority ?? "medium"} className="h-10 w-full rounded-xl border border-border bg-white px-3 text-sm">{priorities.map((priority) => <option key={priority} value={priority}>{priority}</option>)}</select></div>
            <div className="space-y-2"><label htmlFor="task-status" className="text-sm font-semibold">Status</label><select id="task-status" name="status" defaultValue={editing?.status ?? "pending"} className="h-10 w-full rounded-xl border border-border bg-white px-3 text-sm">{statuses.map((status) => <option key={status} value={status}>{status.replaceAll("_", " ")}</option>)}</select></div>
            <div className="space-y-2"><label htmlFor="task-visibility" className="text-sm font-semibold">Visibility</label><select id="task-visibility" name="visibility" defaultValue={editing?.visibility ?? "private"} className="h-10 w-full rounded-xl border border-border bg-white px-3 text-sm"><option value="private">Private to me</option><option value="shared">Shared with admins</option></select></div>
            <div className="space-y-2 sm:col-span-2"><label htmlFor="task-booking" className="text-sm font-semibold">Related program (optional)</label><select id="task-booking" name="bookingId" defaultValue={editing?.booking_id ?? ""} className="h-10 w-full rounded-xl border border-border bg-white px-3 text-sm"><option value="">No related program</option>{bookings.map((booking) => <option key={booking.id} value={booking.id}>{bookingLabels.get(booking.id)}</option>)}</select></div>
            <div className="space-y-2 sm:col-span-2 lg:col-span-3"><label htmlFor="task-description" className="text-sm font-semibold">Description</label><textarea id="task-description" name="description" rows={3} maxLength={5000} defaultValue={editing?.description ?? ""} className="w-full rounded-xl border border-border px-3 py-2 text-sm" /></div>
            <div className="flex gap-3 sm:col-span-2 lg:col-span-3"><Button type="submit" disabled={pending}>{pending ? "Saving..." : editing ? "Save task" : "Create task"}</Button><Button type="button" variant="outline" onClick={() => { setEditing(null); setShowForm(false); }}>Cancel</Button></div>
          </form>
        </section>
      )}

      <section className="overflow-hidden rounded-2xl border border-border bg-white shadow-sm">
        <form method="get" className="flex flex-col gap-3 border-b border-border bg-cream/60 p-4 sm:flex-row">
          <Input name="q" defaultValue={search} aria-label="Search tasks" placeholder="Search task title or description..." className="sm:max-w-md" />
          <select name="status" defaultValue={statusFilter} aria-label="Filter tasks by status" className="h-10 rounded-xl border border-border bg-white px-3 text-sm"><option value="">All statuses</option>{statuses.map((status) => <option key={status} value={status}>{status.replaceAll("_", " ")}</option>)}</select>
          <Button type="submit" variant="outline">Search / filter</Button>
        </form>

        <div className="divide-y divide-border">
          {tasks.length === 0 ? <p className="p-10 text-center text-sm text-text-light">No tasks match these filters.</p> : tasks.map((task) => (
            <article key={task.id} className="flex flex-col gap-4 p-4 sm:flex-row sm:items-start sm:justify-between sm:p-5">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="font-semibold">{task.title}</h2>
                  <span className={`rounded-full px-2.5 py-1 text-xs font-semibold capitalize ${task.priority === "high" ? "bg-red-100 text-red-800" : task.priority === "medium" ? "bg-amber-100 text-amber-900" : "bg-green-100 text-green-800"}`}>{task.priority}</span>
                  <span className="rounded-full bg-cream px-2.5 py-1 text-xs capitalize">{task.visibility === "shared" ? "Shared" : "Private"}</span>
                </div>
                <p className="mt-1 text-sm text-text-medium">{new Date(`${task.due_date}T00:00:00`).toLocaleDateString()}{task.due_time ? ` · ${task.due_time.slice(0, 5)}` : ""} · {task.status.replaceAll("_", " ")}</p>
                {task.description && <p className="mt-2 whitespace-pre-wrap text-sm text-text-medium">{task.description}</p>}
                {task.booking_id && bookingLabels.has(task.booking_id) && <p className="mt-2 text-xs text-text-light">Program: {bookingLabels.get(task.booking_id)}</p>}
              </div>
              <div className="flex shrink-0 flex-wrap gap-2">
                <button type="button" onClick={() => { setEditing(task); setShowForm(true); }} aria-label={`Edit ${task.title}`} className="rounded-lg p-2 text-primary hover:bg-primary/10"><Pencil className="h-4 w-4" /></button>
                {task.status !== "completed" && <form action={setTaskStatus}><input type="hidden" name="id" value={task.id} /><input type="hidden" name="status" value="completed" /><button type="submit" aria-label={`Complete ${task.title}`} className="rounded-lg p-2 text-green-700 hover:bg-green-50"><CheckCircle2 className="h-4 w-4" /></button></form>}
                <form action={deleteTask} onSubmit={(event) => { if (!window.confirm(`Delete task "${task.title}"?`)) event.preventDefault(); }}><input type="hidden" name="id" value={task.id} /><button type="submit" aria-label={`Delete ${task.title}`} className="rounded-lg p-2 text-red-700 hover:bg-red-50"><Trash2 className="h-4 w-4" /></button></form>
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
