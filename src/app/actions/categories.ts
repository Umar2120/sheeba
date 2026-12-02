"use server";

import { revalidatePath, revalidateTag } from "next/cache";
import { z } from "zod";
import type { AdminActionState } from "./menu";
import { requireAdmin } from "@/lib/supabase/auth";

const categorySchema = z.object({
  id: z.union([z.literal(""), z.uuid()]),
  name: z.string().trim().min(2).max(100),
  description: z.string().trim().max(1000),
  position: z.coerce.number().int().min(0).max(100000),
  isActive: z.boolean(),
});

function categorySlug(name: string) {
  return name
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

function refreshCategories() {
  revalidateTag("public-menu", "max");
  revalidatePath("/", "page");
  revalidatePath("/admin/categories");
  revalidatePath("/admin/menu");
}

export async function saveCategory(
  _previousState: AdminActionState,
  formData: FormData
): Promise<AdminActionState> {
  const { supabase } = await requireAdmin();
  const parsed = categorySchema.safeParse({
    id: String(formData.get("id") ?? ""),
    name: formData.get("name"),
    description: formData.get("description") ?? "",
    position: formData.get("position") || 0,
    isActive: formData.get("isActive") === "on",
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Check the category fields." };
  }

  const slug = categorySlug(parsed.data.name);
  if (!slug) {
    return { error: "Category name must include letters or numbers." };
  }

  const record = {
    name: parsed.data.name,
    slug,
    description: parsed.data.description || null,
    position: parsed.data.position,
    is_active: parsed.data.isActive,
  };
  const query = parsed.data.id
    ? supabase
        .from("menu_categories")
        .update(record)
        .eq("id", parsed.data.id)
        .is("deleted_at", null)
    : supabase.from("menu_categories").insert(record);
  const { error } = await query;

  if (error) {
    console.error("Category save failed:", error.message);
    if (error.code === "23505") {
      return { error: "A category with this name already exists." };
    }
    return { error: "The category could not be saved." };
  }

  refreshCategories();
  return { success: parsed.data.id ? "Category updated." : "Category created." };
}

export async function setCategoryActive(formData: FormData) {
  const { supabase } = await requireAdmin();
  const id = z.uuid().parse(formData.get("id"));
  const isActive = formData.get("active") === "true";
  const { error } = await supabase
    .from("menu_categories")
    .update({ is_active: isActive })
    .eq("id", id)
    .is("deleted_at", null);

  if (error) {
    console.error("Category activation update failed:", error.message);
    throw new Error("Unable to update category status.");
  }
  refreshCategories();
}

export async function softDeleteCategory(formData: FormData) {
  const { supabase } = await requireAdmin();
  const id = z.uuid().parse(formData.get("id"));
  const { error } = await supabase
    .from("menu_categories")
    .update({ is_active: false, deleted_at: new Date().toISOString() })
    .eq("id", id)
    .is("deleted_at", null);

  if (error) {
    console.error("Category deletion failed:", error.message);
    throw new Error("Unable to archive category.");
  }
  refreshCategories();
}

export async function moveCategory(formData: FormData) {
  const { supabase } = await requireAdmin();
  const id = z.uuid().parse(formData.get("id"));
  const direction = z.enum(["up", "down"]).parse(formData.get("direction"));
  const { data: categories, error: listError } = await supabase
    .from("menu_categories")
    .select("id, position")
    .is("deleted_at", null)
    .order("position", { ascending: true })
    .order("name", { ascending: true });

  if (listError) {
    console.error("Category order could not be loaded:", listError.message);
    throw new Error("Unable to reorder categories.");
  }

  const index = categories.findIndex((category) => category.id === id);
  const neighbor = categories[index + (direction === "up" ? -1 : 1)];
  if (index < 0 || !neighbor) return;

  const current = categories[index];
  const [first, second] = await Promise.all([
    supabase.from("menu_categories").update({ position: neighbor.position }).eq("id", current.id),
    supabase.from("menu_categories").update({ position: current.position }).eq("id", neighbor.id),
  ]);
  if (first.error || second.error) {
    console.error("Category reorder failed:", first.error?.message ?? second.error?.message);
    throw new Error("Unable to reorder categories.");
  }
  refreshCategories();
}
