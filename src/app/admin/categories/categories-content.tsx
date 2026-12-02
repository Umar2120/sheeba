"use client";

import { useActionState, useState } from "react";
import { ArrowDown, ArrowUp, Pencil, Plus, Tags, Trash2 } from "lucide-react";
import { moveCategory, saveCategory, setCategoryActive, softDeleteCategory } from "@/app/actions/categories";
import type { AdminActionState } from "@/app/actions/menu";
import AdminFeedback from "@/components/admin-feedback";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import type { Database } from "@/lib/supabase/database.types";

type MenuCategory = Database["public"]["Tables"]["menu_categories"]["Row"];
const initialState: AdminActionState = {};

export default function CategoriesContent({
  categories,
  search,
}: {
  categories: MenuCategory[];
  search: string;
}) {
  const [editing, setEditing] = useState<MenuCategory | null>(null);
  const [state, action, pending] = useActionState(saveCategory, initialState);

  return (
    <div className="admin-content-page mx-auto max-w-7xl">
      <AdminFeedback error={state.error} success={state.success} />
      <header className="mb-7">
        <h1 className="flex items-center gap-3 text-3xl font-bold text-primary"><Tags className="h-7 w-7" />Menu categories</h1>
        <p className="mt-1 text-text-medium">Organize the public menu and choose which categories are visible.</p>
      </header>

      <section className="mb-8 rounded-2xl border border-border bg-white p-5 shadow-sm sm:p-7">
        <h2 className="mb-5 font-display text-xl font-bold">{editing ? "Edit category" : "Add a category"}</h2>
        <form key={editing?.id ?? "new-category"} action={action} className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <input type="hidden" name="id" value={editing?.id ?? ""} />
          <div className="space-y-2">
            <label htmlFor="category-name" className="text-sm font-semibold">Name</label>
            <Input id="category-name" name="name" required minLength={2} maxLength={100} defaultValue={editing?.name ?? ""} />
          </div>
          <div className="space-y-2">
            <label htmlFor="category-description" className="text-sm font-semibold">Description</label>
            <Input id="category-description" name="description" maxLength={1000} defaultValue={editing?.description ?? ""} />
          </div>
          <div className="space-y-2">
            <label htmlFor="category-position" className="text-sm font-semibold">Display order</label>
            <Input id="category-position" name="position" type="number" min={0} step={1} defaultValue={editing?.position ?? categories.length} />
          </div>
          <label className="flex items-center gap-2 self-end pb-2 text-sm">
            <input name="isActive" type="checkbox" defaultChecked={editing?.is_active ?? true} />
            Published
          </label>
          <div className="flex gap-3 sm:col-span-2">
            <Button type="submit" disabled={pending}><Plus className="mr-2 h-4 w-4" />{pending ? "Saving..." : editing ? "Save changes" : "Add category"}</Button>
            {editing && <Button type="button" variant="outline" onClick={() => setEditing(null)}>Cancel</Button>}
          </div>
        </form>
      </section>

      <section className="overflow-hidden rounded-2xl border border-border bg-white shadow-sm">
        <form method="get" className="flex gap-3 border-b border-border bg-cream/60 p-4">
          <Input name="q" defaultValue={search} aria-label="Search categories" placeholder="Search categories..." className="max-w-sm" />
          <Button type="submit" variant="outline">Search</Button>
        </form>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader><TableRow><TableHead>Category</TableHead><TableHead>Display order</TableHead><TableHead>Status</TableHead><TableHead><span className="sr-only">Actions</span></TableHead></TableRow></TableHeader>
            <TableBody>
              {categories.length === 0 ? (
                <TableRow><TableCell colSpan={4} className="py-12 text-center text-text-light">No categories found.</TableCell></TableRow>
              ) : categories.map((category, index) => (
                <TableRow key={category.id}>
                  <TableCell><p className="font-semibold">{category.name}</p><p className="text-xs text-text-light">{category.description || "No description"}</p></TableCell>
                  <TableCell>{category.position}</TableCell>
                  <TableCell><span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${category.is_active ? "bg-green-100 text-green-800" : "bg-gray-100 text-gray-700"}`}>{category.is_active ? "Published" : "Hidden"}</span></TableCell>
                  <TableCell>
                    <div className="flex items-center justify-end gap-1">
                      <button type="button" aria-label={`Edit ${category.name}`} onClick={() => setEditing(category)} className="rounded-lg p-2 text-primary hover:bg-primary/10"><Pencil className="h-4 w-4" /></button>
                      <form action={moveCategory}><input type="hidden" name="id" value={category.id} /><input type="hidden" name="direction" value="up" /><button type="submit" disabled={index === 0} aria-label={`Move ${category.name} up`} className="rounded-lg p-2 disabled:opacity-30"><ArrowUp className="h-4 w-4" /></button></form>
                      <form action={moveCategory}><input type="hidden" name="id" value={category.id} /><input type="hidden" name="direction" value="down" /><button type="submit" disabled={index === categories.length - 1} aria-label={`Move ${category.name} down`} className="rounded-lg p-2 disabled:opacity-30"><ArrowDown className="h-4 w-4" /></button></form>
                      <form action={setCategoryActive}><input type="hidden" name="id" value={category.id} /><input type="hidden" name="active" value={String(!category.is_active)} /><button type="submit" className="rounded-lg px-2 py-1 text-xs font-semibold text-primary hover:bg-primary/10">{category.is_active ? "Unpublish" : "Publish"}</button></form>
                      <form action={softDeleteCategory} onSubmit={(event) => {
                        if (!window.confirm(`Archive ${category.name}? Menu items in this category will no longer be publicly listed.`)) event.preventDefault();
                      }}><input type="hidden" name="id" value={category.id} /><button type="submit" aria-label={`Archive ${category.name}`} className="rounded-lg p-2 text-red-700 hover:bg-red-50"><Trash2 className="h-4 w-4" /></button></form>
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
