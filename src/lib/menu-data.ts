import { unstable_cache } from "next/cache";
import { createClient } from "@supabase/supabase-js";
import { getSupabaseEnvironment } from "@/lib/supabase/environment";
import type { Database } from "@/lib/supabase/database.types";

export interface PublicMenuItem {
  id: string;
  name: string;
  description: string;
  price: number;
  quantity: number;
  unit: string;
  category: string;
  imageUrl: string | null;
}

export const getPublicMenuItems = unstable_cache(
  async (): Promise<PublicMenuItem[]> => {
    const { url, key } = getSupabaseEnvironment();
    const supabase = createClient<Database>(url, key, {
      auth: {
        autoRefreshToken: false,
        persistSession: false,
        detectSessionInUrl: false,
      },
    });

    const { data, error } = await supabase
      .from("menu_items")
      .select(
        "id, category_id, name, description, price, quantity, unit, image_path"
      )
      .eq("is_active", true)
      .eq("is_available", true)
      .is("deleted_at", null)
      .order("position", { ascending: true });

    if (error) {
      console.error("Could not load the public menu:", error.message);
      throw new Error("The menu is temporarily unavailable.");
    }

    const items = data ?? [];
    const categoryIds = Array.from(
      new Set(items.flatMap((item) => (item.category_id ? [item.category_id] : [])))
    );
    const { data: categories, error: categoryError } =
      categoryIds.length > 0
        ? await supabase
            .from("menu_categories")
            .select("id, name")
            .in("id", categoryIds)
        : { data: [], error: null };

    if (categoryError) {
      console.error("Could not load menu categories:", categoryError.message);
      throw new Error("The menu is temporarily unavailable.");
    }

    const categoryNames = new Map(
      (categories ?? []).map((category) => [category.id, category.name])
    );

    return items.map((item) => {
      const imagePath = item.image_path;

      return {
        id: item.id,
        name: item.name,
        description: item.description,
        price: item.price,
        quantity: Number(item.quantity),
        unit: item.unit,
        category: (item.category_id && categoryNames.get(item.category_id)) || "Menu",
        imageUrl: imagePath
          ? supabase.storage.from("menu-images").getPublicUrl(imagePath).data.publicUrl
          : null,
      };
    });
  },
  ["public-menu-items"],
  { revalidate: 300, tags: ["public-menu"] }
);
