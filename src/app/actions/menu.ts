"use server";

import { randomUUID } from "node:crypto";
import { revalidatePath, revalidateTag } from "next/cache";
import { z } from "zod";
import { requireAdmin } from "@/lib/supabase/auth";

export type AdminActionState = {
  error?: string;
  success?: string;
  warning?: string;
};

const optionalUuid = z.union([z.literal(""), z.uuid()]);
const priceValue = z.string().regex(/^\d{1,10}(?:\.\d{1,2})?$/);
const quantityValue = z.string().regex(/^\d{1,7}(?:\.\d{1,3})?$/);
const menuSchema = z.object({
  id: optionalUuid,
  categoryId: optionalUuid,
  name: z.string().trim().min(2).max(160),
  description: z.string().trim().max(2000),
  price: priceValue,
  quantity: quantityValue,
  unit: z.string().trim().min(1).max(32),
  position: z.coerce.number().int().min(0).max(100000),
  isActive: z.boolean(),
  isAvailable: z.boolean(),
});

function refreshMenu() {
  revalidateTag("public-menu", "max");
  revalidatePath("/", "page");
  revalidatePath("/admin/menu");
}

function imageExtension(type: string) {
  if (type === "image/jpeg") return "jpg";
  if (type === "image/png") return "png";
  if (type === "image/webp") return "webp";
  return null;
}

async function removeUploadedImage(supabase: Awaited<ReturnType<typeof requireAdmin>>["supabase"], path: string) {
  const { error } = await supabase.storage.from("menu-images").remove([path]);
  if (error) {
    console.error("Temporary menu image cleanup failed:", error.message);
  }
}

export async function saveMenuItem(
  _previousState: AdminActionState,
  formData: FormData
): Promise<AdminActionState> {
  const { supabase } = await requireAdmin();
  const parsed = menuSchema.safeParse({
    id: String(formData.get("id") ?? ""),
    categoryId: String(formData.get("categoryId") ?? ""),
    name: formData.get("name"),
    description: formData.get("description") ?? "",
    price: String(formData.get("price") ?? ""),
    quantity: String(formData.get("quantity") ?? ""),
    unit: formData.get("unit"),
    position: formData.get("position") || 0,
    isActive: formData.get("isActive") === "on",
    isAvailable: formData.get("isAvailable") === "on",
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Check the menu item fields." };
  }

  const file = formData.get("image");
  let uploadedPath: string | null = null;
  if (file instanceof File && file.size > 0) {
    const extension = imageExtension(file.type);
    if (!extension || file.size > 5 * 1024 * 1024) {
      return { error: "Choose a JPG, PNG, or WebP image smaller than 5 MB." };
    }

    uploadedPath = `${randomUUID()}.${extension}`;
    const { error: uploadError } = await supabase.storage
      .from("menu-images")
      .upload(uploadedPath, file, {
        contentType: file.type,
        cacheControl: "31536000",
        upsert: false,
      });

    if (uploadError) {
      console.error("Menu image upload failed:", uploadError.message);
      return { error: "The image could not be uploaded. Please try again." };
    }
  }

  const { id, ...values } = parsed.data;
  const record = {
    category_id: values.categoryId || null,
    name: values.name,
    description: values.description,
    price: Number(values.price),
    quantity: Number(values.quantity),
    unit: values.unit,
    position: values.position,
    is_active: values.isActive,
    is_available: values.isAvailable,
    ...(uploadedPath ? { image_path: uploadedPath } : {}),
  };

  let previousImagePath: string | null = null;
  if (id) {
    const { data: current, error: currentError } = await supabase
      .from("menu_items")
      .select("image_path")
      .eq("id", id)
      .is("deleted_at", null)
      .maybeSingle();

    if (currentError || !current) {
      console.error("Could not load menu item for update:", currentError?.message);
      if (uploadedPath) {
        await removeUploadedImage(supabase, uploadedPath);
      }
      return { error: "That menu item could not be found." };
    }
    previousImagePath = current.image_path;

    const { error } = await supabase
      .from("menu_items")
      .update(record)
      .eq("id", id)
      .is("deleted_at", null);

    if (error) {
      console.error("Menu item update failed:", error.message);
      if (uploadedPath) {
        await removeUploadedImage(supabase, uploadedPath);
      }
      return { error: "The menu item could not be updated." };
    }
  } else {
    const { error } = await supabase.from("menu_items").insert(record);
    if (error) {
      console.error("Menu item creation failed:", error.message);
      if (uploadedPath) {
        await removeUploadedImage(supabase, uploadedPath);
      }
      return { error: "The menu item could not be created." };
    }
  }

  if (uploadedPath && previousImagePath) {
    await removeUploadedImage(supabase, previousImagePath);
  }

  refreshMenu();
  return { success: id ? "Menu item updated." : "Menu item created." };
}

export async function setMenuItemActive(formData: FormData) {
  const { supabase } = await requireAdmin();
  const id = z.uuid().parse(formData.get("id"));
  const isActive = formData.get("active") === "true";
  const { error } = await supabase
    .from("menu_items")
    .update({ is_active: isActive })
    .eq("id", id)
    .is("deleted_at", null);

  if (error) {
    console.error("Menu item activation update failed:", error.message);
    throw new Error("Unable to update menu item status.");
  }
  refreshMenu();
}

export async function setMenuItemAvailability(formData: FormData) {
  const { supabase } = await requireAdmin();
  const id = z.uuid().parse(formData.get("id"));
  const isAvailable = formData.get("available") === "true";
  const { error } = await supabase
    .from("menu_items")
    .update({ is_available: isAvailable })
    .eq("id", id)
    .is("deleted_at", null);

  if (error) {
    console.error("Menu item availability update failed:", error.message);
    throw new Error("Unable to update menu item availability.");
  }
  refreshMenu();
}

export async function softDeleteMenuItem(formData: FormData) {
  const { supabase } = await requireAdmin();
  const id = z.uuid().parse(formData.get("id"));
  const { error } = await supabase
    .from("menu_items")
    .update({ is_active: false, deleted_at: new Date().toISOString() })
    .eq("id", id)
    .is("deleted_at", null);

  if (error) {
    console.error("Menu item deletion failed:", error.message);
    throw new Error("Unable to archive menu item.");
  }
  refreshMenu();
}

export async function moveMenuItem(formData: FormData) {
  const { supabase } = await requireAdmin();
  const id = z.uuid().parse(formData.get("id"));
  const direction = z.enum(["up", "down"]).parse(formData.get("direction"));
  const { data: items, error: listError } = await supabase
    .from("menu_items")
    .select("id, position")
    .is("deleted_at", null)
    .order("position", { ascending: true })
    .order("name", { ascending: true });

  if (listError) {
    console.error("Menu order could not be loaded:", listError.message);
    throw new Error("Unable to reorder menu items.");
  }

  const index = items.findIndex((item) => item.id === id);
  const neighbor = items[index + (direction === "up" ? -1 : 1)];
  if (index < 0 || !neighbor) return;

  const current = items[index];
  const [first, second] = await Promise.all([
    supabase.from("menu_items").update({ position: neighbor.position }).eq("id", current.id),
    supabase.from("menu_items").update({ position: current.position }).eq("id", neighbor.id),
  ]);
  if (first.error || second.error) {
    console.error("Menu item reorder failed:", first.error?.message ?? second.error?.message);
    throw new Error("Unable to reorder menu items.");
  }

  refreshMenu();
}
