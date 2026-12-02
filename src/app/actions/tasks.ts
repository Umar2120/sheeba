"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import type { AdminActionState } from "./menu";
import { requireAdmin } from "@/lib/supabase/auth";

const taskSchema = z.object({
  id: z.union([z.literal(""), z.uuid()]),
  title: z.string().trim().min(2).max(200),
  description: z.string().trim().max(5000),
  dueDate: z.iso.date(),
  dueTime: z.string().regex(/^(?:[01]\d|2[0-3]):[0-5]\d$/).or(z.literal("")),
  priority: z.enum(["low", "medium", "high"]),
  status: z.enum(["pending", "in_progress", "completed"]),
  bookingId: z.union([z.literal(""), z.uuid()]),
  visibility: z.enum(["private", "shared"]),
});

function refreshTasks() {
  revalidatePath("/admin/tasks");
  revalidatePath("/admin/planner");
  revalidatePath("/admin");
}

export async function saveTask(
  _previousState: AdminActionState,
  formData: FormData
): Promise<AdminActionState> {
  const { supabase, user } = await requireAdmin();
  const parsed = taskSchema.safeParse({
    id: String(formData.get("id") ?? ""),
    title: formData.get("title"),
    description: formData.get("description") ?? "",
    dueDate: formData.get("dueDate"),
    dueTime: formData.get("dueTime") ?? "",
    priority: formData.get("priority"),
    status: formData.get("status"),
    bookingId: String(formData.get("bookingId") ?? ""),
    visibility: formData.get("visibility"),
  });
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Check the task fields." };
  }

  const bookingId = parsed.data.bookingId || null;
  if (bookingId) {
    const { data: booking, error } = await supabase
      .from("bookings")
      .select("id")
      .eq("id", bookingId)
      .is("deleted_at", null)
      .maybeSingle();
    if (error || !booking) {
      return { error: "Select an active booking or leave the related booking blank." };
    }
  }

  const record = {
    title: parsed.data.title,
    description: parsed.data.description || null,
    due_date: parsed.data.dueDate,
    due_time: parsed.data.dueTime || null,
    priority: parsed.data.priority,
    status: parsed.data.status,
    booking_id: bookingId,
    visibility: parsed.data.visibility,
  };
  const result = parsed.data.id
    ? await supabase
        .from("tasks")
        .update(record)
        .eq("id", parsed.data.id)
        .select("id")
        .maybeSingle()
    : await supabase
        .from("tasks")
        .insert({ ...record, created_by: user.id })
        .select("id")
        .single();

  if (result.error || !result.data) {
    console.error("Task save failed:", result.error?.message);
    return { error: "The task could not be saved. Check that you can access this task." };
  }

  refreshTasks();
  return { success: parsed.data.id ? "Task updated." : "Task created." };
}

export async function setTaskStatus(formData: FormData) {
  const { supabase } = await requireAdmin();
  const parsed = z.object({
    id: z.uuid(),
    status: z.enum(["pending", "in_progress", "completed"]),
  }).safeParse({
    id: formData.get("id"),
    status: formData.get("status"),
  });
  if (!parsed.success) throw new Error("Invalid task status update.");

  const { data, error } = await supabase
    .from("tasks")
    .update({ status: parsed.data.status })
    .eq("id", parsed.data.id)
    .select("id")
    .maybeSingle();
  if (error || !data) {
    console.error("Task status update failed:", error?.message);
    throw new Error("Unable to update task status.");
  }
  refreshTasks();
}

export async function deleteTask(formData: FormData) {
  const { supabase } = await requireAdmin();
  const id = z.uuid().parse(formData.get("id"));
  const { data, error } = await supabase
    .from("tasks")
    .delete()
    .eq("id", id)
    .select("id")
    .maybeSingle();
  if (error || !data) {
    console.error("Task deletion failed:", error?.message);
    throw new Error("Unable to delete task.");
  }
  refreshTasks();
}
