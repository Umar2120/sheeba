"use client";

import { useActionState, useState } from "react";
import { ArrowDown, ArrowUp, Pencil, Plus, ShoppingBag, Trash2 } from "lucide-react";
import { saveMenuItem, setMenuItemActive, setMenuItemAvailability, softDeleteMenuItem, moveMenuItem, type AdminActionState } from "@/app/actions/menu";
import { saveCategory } from "@/app/actions/categories";
import AdminFeedback from "@/components/admin-feedback";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import type { Database } from "@/lib/supabase/database.types";

type MenuItem = Database["public"]["Tables"]["menu_items"]["Row"];
type MenuCategory = Database["public"]["Tables"]["menu_categories"]["Row"];

const initialState: AdminActionState = {};

export default function MenuContent({
  items,
  categories,
  search,
  categoryFilter,
}: {
  items: MenuItem[];
  categories: MenuCategory[];
  search: string;
  categoryFilter: string;
}) {
  const [editing, setEditing] = useState<MenuItem | null>(null);
  const [state, action, pending] = useActionState(saveMenuItem, initialState);
  const [showCategoryForm, setShowCategoryForm] = useState(false);
  const [categoryState, categoryAction, categoryPending] = useActionState(saveCategory, initialState);

  return (
    <div className="admin-content-page mx-auto max-w-7xl">
      <AdminFeedback error={state.error} success={state.success} />
      <header className="mb-7">
        <h1 className="flex items-center gap-3 text-3xl font-bold text-primary">
          <ShoppingBag className="h-7 w-7" />
          Menu management
        </h1>
        <p className="mt-1 text-text-medium">Add menu items manually and manage categories, availability, descriptions, and images.</p>
      </header>

      <section className="mb-8 rounded-2xl border border-border bg-white p-5 shadow-sm sm:p-7">
        <h2 className="mb-5 font-display text-xl font-bold text-text-dark">
          {editing ? "Edit menu item" : "Add a menu item manually"}
        </h2>
        <form key={editing?.id ?? "new-item"} action={action} className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <input type="hidden" name="id" value={editing?.id ?? ""} />
          <div className="space-y-2">
            <label htmlFor="item-name" className="text-sm font-semibold">Item name</label>
            <Input id="item-name" name="name" required minLength={2} maxLength={160} defaultValue={editing?.name ?? ""} />
          </div>
          <div className="space-y-2">
            <label htmlFor="item-category" className="text-sm font-semibold">Category</label>
            <select
              id="item-category"
              name="categoryId"
              defaultValue={editing?.category_id ?? ""}
              onChange={(event) => {
                if (event.currentTarget.value === "__add_category__") {
                  setShowCategoryForm(true);
                  event.currentTarget.value = editing?.category_id ?? "";
                }
              }}
              className="h-10 w-full rounded-xl border border-border bg-white px-3 text-sm"
            >
              <option value="">Uncategorized</option>
              {categories.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.name}{category.is_active ? "" : " (inactive)"}
                </option>
              ))}
              <option value="__add_category__">+ Add a new category…</option>
            </select>
          </div>
          <div className="space-y-2 sm:col-span-2">
            <label htmlFor="item-description" className="text-sm font-semibold">Description</label>
            <textarea id="item-description" name="description" rows={3} maxLength={2000} defaultValue={editing?.description ?? ""} className="w-full rounded-xl border border-border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-gold/50" />
          </div>
          <div className="space-y-2">
            <label htmlFor="item-position" className="text-sm font-semibold">Display order</label>
            <Input id="item-position" name="position" type="number" min={0} max={100000} step={1} defaultValue={editing?.position ?? items.length} />
          </div>
          <div className="space-y-2">
            <label htmlFor="item-image" className="text-sm font-semibold">Menu image (JPG, PNG, WebP; max 5 MB)</label>
            <Input id="item-image" name="image" type="file" accept="image/jpeg,image/png,image/webp" className="h-auto py-2" />
          </div>
          <div className="flex flex-wrap items-center gap-5 sm:col-span-2">
            <label className="flex items-center gap-2 text-sm">
              <input name="isActive" type="checkbox" defaultChecked={editing?.is_active ?? true} />
              Published
            </label>
            <label className="flex items-center gap-2 text-sm">
              <input name="isAvailable" type="checkbox" defaultChecked={editing?.is_available ?? true} />
              Available to order
            </label>
          </div>
          <div className="flex gap-3 sm:col-span-2">
            <Button type="submit" disabled={pending}>
              <Plus className="mr-2 h-4 w-4" />
              {pending ? "Saving..." : editing ? "Save changes" : "Add menu item manually"}
            </Button>
            {editing && (
              <Button type="button" variant="outline" onClick={() => setEditing(null)}>
                Cancel
              </Button>
            )}
          </div>
        </form>
        {showCategoryForm && (
          <div className="mt-5 rounded-xl border border-primary/20 bg-primary/5 p-4">
            <AdminFeedback error={categoryState.error} success={categoryState.success} />
            <form action={categoryAction} className="mt-3 flex flex-wrap items-end gap-3">
              <input type="hidden" name="id" value="" />
              <input type="hidden" name="description" value="" />
              <input type="hidden" name="position" value={categories.length} />
              <input type="hidden" name="isActive" value="on" />
              <div className="min-w-52 flex-1 space-y-2">
                <label htmlFor="new-menu-category" className="text-sm font-semibold">New category name</label>
                <Input id="new-menu-category" name="name" required minLength={2} maxLength={100} placeholder="e.g. Desserts" />
              </div>
              <Button type="submit" disabled={categoryPending}>{categoryPending ? "Adding..." : "Add category"}</Button>
              <Button type="button" variant="outline" onClick={() => setShowCategoryForm(false)}>Cancel</Button>
            </form>
          </div>
        )}
      </section>

      <section className="overflow-hidden rounded-2xl border border-border bg-white shadow-sm">
        <form method="get" className="flex flex-col gap-3 border-b border-border bg-cream/60 p-4 sm:flex-row">
          <Input name="q" aria-label="Search menu items" defaultValue={search} placeholder="Search menu items..." className="sm:max-w-sm" />
          <select name="category" aria-label="Filter by category" defaultValue={categoryFilter} className="h-10 rounded-xl border border-border bg-white px-3 text-sm">
            <option value="">All categories</option>
            {categories.map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}
          </select>
          <Button type="submit" variant="outline">Search / filter</Button>
        </form>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Item</TableHead>
                <TableHead>Category</TableHead>
                <TableHead>Status</TableHead>
                <TableHead><span className="sr-only">Actions</span></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {items.length === 0 ? (
                <TableRow><TableCell colSpan={4} className="py-12 text-center text-text-light">No menu items found. Add an item above.</TableCell></TableRow>
              ) : items.map((item, index) => (
                <TableRow key={item.id}>
                  <TableCell>
                    <p className="font-semibold text-text-dark">{item.name}</p>
                    <p className="mt-1 max-w-md truncate text-xs text-text-light">{item.description || "No description"}</p>
                  </TableCell>
                  <TableCell>{categories.find((category) => category.id === item.category_id)?.name ?? "Uncategorized"}</TableCell>
                  <TableCell>
                    <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${item.is_active && item.is_available ? "bg-green-100 text-green-800" : "bg-amber-100 text-amber-800"}`}>
                      {!item.is_active ? "Hidden" : item.is_available ? "Available" : "Unavailable"}
                    </span>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center justify-end gap-1">
                      <button type="button" aria-label={`Edit ${item.name}`} onClick={() => setEditing(item)} className="rounded-lg p-2 text-primary hover:bg-primary/10"><Pencil className="h-4 w-4" /></button>
                      <form action={moveMenuItem}>
                        <input type="hidden" name="id" value={item.id} />
                        <input type="hidden" name="direction" value="up" />
                        <button type="submit" aria-label={`Move ${item.name} up`} disabled={index === 0} className="rounded-lg p-2 text-text-medium hover:bg-cream disabled:opacity-30"><ArrowUp className="h-4 w-4" /></button>
                      </form>
                      <form action={moveMenuItem}>
                        <input type="hidden" name="id" value={item.id} />
                        <input type="hidden" name="direction" value="down" />
                        <button type="submit" aria-label={`Move ${item.name} down`} disabled={index === items.length - 1} className="rounded-lg p-2 text-text-medium hover:bg-cream disabled:opacity-30"><ArrowDown className="h-4 w-4" /></button>
                      </form>
                      <form action={setMenuItemAvailability}>
                        <input type="hidden" name="id" value={item.id} />
                        <input type="hidden" name="available" value={String(!item.is_available)} />
                        <button type="submit" className="rounded-lg px-2 py-1 text-xs font-semibold text-secondary hover:bg-secondary/10">{item.is_available ? "Unavailable" : "Available"}</button>
                      </form>
                      <form action={setMenuItemActive}>
                        <input type="hidden" name="id" value={item.id} />
                        <input type="hidden" name="active" value={String(!item.is_active)} />
                        <button type="submit" className="rounded-lg px-2 py-1 text-xs font-semibold text-primary hover:bg-primary/10">{item.is_active ? "Unpublish" : "Publish"}</button>
                      </form>
                      <form action={softDeleteMenuItem} onSubmit={(event) => {
                        if (!window.confirm(`Archive ${item.name}?`)) event.preventDefault();
                      }}>
                        <input type="hidden" name="id" value={item.id} />
                        <button type="submit" aria-label={`Archive ${item.name}`} className="rounded-lg p-2 text-red-700 hover:bg-red-50"><Trash2 className="h-4 w-4" /></button>
                      </form>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </section>
    </div>
  );
}
