"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import { ArrowLeft, Download, Plus, Printer, Trash2 } from "lucide-react";
import { saveBookingMenu } from "@/app/actions/bookings";
import type { AdminActionState } from "@/app/actions/menu";
import AdminFeedback from "@/components/admin-feedback";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { generateEventMenuPDF } from "@/lib/pdf-utils";
import type { Database } from "@/lib/supabase/database.types";

type Booking = Database["public"]["Tables"]["bookings"]["Row"];
type Customer = Pick<
  Database["public"]["Tables"]["customers"]["Row"],
  "id" | "name" | "phone" | "whatsapp_phone" | "email" | "address"
>;
type BookingItem = Database["public"]["Tables"]["booking_items"]["Row"];
type MasterItem = Pick<
  Database["public"]["Tables"]["menu_items"]["Row"],
  "id" | "name" | "category_id"
>;
type DraftItem = {
  bookingItemId?: string;
  menuItemId?: string;
  name: string;
  preparationInstructions: string;
  kitchenNotes: string;
};

const initialState: AdminActionState = {};
export default function EventMenuContent({
  booking,
  customer,
  items: savedItems,
  masterItems,
}: {
  booking: Booking;
  customer: Customer | null;
  items: BookingItem[];
  masterItems: MasterItem[];
}) {
  const [items, setItems] = useState<DraftItem[]>(() =>
    savedItems.map((item) => ({
      bookingItemId: item.id,
      menuItemId: item.menu_item_id ?? undefined,
      name: item.item_name_snapshot,
      preparationInstructions: item.preparation_instructions ?? "",
      kitchenNotes: item.kitchen_notes ?? "",
    }))
  );
  const [masterId, setMasterId] = useState("");
  const [customName, setCustomName] = useState("");
  const [state, action, pending] = useActionState(saveBookingMenu, initialState);

  const formItems = items.map((item) => ({
    booking_item_id: item.bookingItemId ?? null,
    menu_item_id: item.bookingItemId ? null : item.menuItemId ?? null,
    item_name: item.name,
    quantity: 1,
    unit: "item",
    unit_price: 0,
    preparation_instructions: item.preparationInstructions,
    kitchen_notes: item.kitchenNotes,
  }));
  const pdfData = {
    clientName: customer?.name ?? "Client",
    programName: booking.program_name ?? booking.event_type ?? "Program",
    eventType: booking.event_type ?? "",
    eventDate: booking.event_date,
    startTime: booking.start_time?.slice(0, 5) ?? null,
    endTime: booking.end_time?.slice(0, 5) ?? null,
    venue: booking.venue,
    city: booking.city,
    guestCount: booking.guest_count,
    items: items.map((item) => ({
      name: item.name,
      preparationInstructions: item.preparationInstructions || null,
    })),
  };

  function addMasterItem() {
    const masterItem = masterItems.find((item) => item.id === masterId);
    if (!masterItem) return;
    setItems((current) => [
      ...current,
      {
        menuItemId: masterItem.id,
        name: masterItem.name,
        preparationInstructions: "",
        kitchenNotes: "",
      },
    ]);
    setMasterId("");
  }

  function addCustomItem() {
    if (!customName.trim()) return;
    setItems((current) => [
      ...current,
      {
        name: customName.trim(),
        preparationInstructions: "",
        kitchenNotes: "",
      },
    ]);
    setCustomName("");
  }

  function updateItem(index: number, patch: Partial<DraftItem>) {
    setItems((current) => current.map((item, currentIndex) =>
      currentIndex === index ? { ...item, ...patch } : item
    ));
  }

  return (
    <div className="admin-content-page event-menu-print mx-auto max-w-5xl">
      <div className="print-hidden mb-5 flex flex-wrap items-center justify-between gap-3">
        <Link href={`/admin/bookings/${booking.id}`} className="inline-flex items-center gap-2 text-sm font-semibold text-primary hover:underline">
          <ArrowLeft className="h-4 w-4" />Back to booking
        </Link>
        <div className="flex gap-2">
          <Button type="button" variant="outline" onClick={() => window.print()}><Printer className="mr-2 h-4 w-4" />Print menu</Button>
          <Button type="button" variant="outline" onClick={() => generateEventMenuPDF(pdfData)}><Download className="mr-2 h-4 w-4" />Download PDF</Button>
        </div>
      </div>

      <AdminFeedback error={state.error} success={state.success} />
      <header className="mb-6 rounded-2xl border border-border bg-white p-5 shadow-sm sm:p-7">
        <p className="font-display text-xl font-extrabold text-shimmer">SHEEBA DASTAR KHWAN</p>
        <h1 className="mt-2 text-2xl font-bold">{booking.program_name ?? booking.event_type ?? "Program menu"}</h1>
        <p className="mt-2 text-sm text-text-medium">
          {customer?.name ?? "Archived client"} · {booking.event_type ?? "Event type not set"} ·{" "}
          {new Date(`${booking.event_date}T00:00:00`).toLocaleDateString()} ·{" "}
          {booking.start_time?.slice(0, 5) ?? "Time TBD"}–{booking.end_time?.slice(0, 5) ?? "Time TBD"}
        </p>
        <p className="mt-1 text-sm text-text-medium">
          {booking.venue}{booking.city ? ` · ${booking.city}` : ""} · {booking.guest_count} guests
        </p>
        {booking.venue_address && <p className="mt-1 text-sm text-text-light">{booking.venue_address}</p>}
      </header>

      <section className="print-hidden mb-6 grid gap-5 rounded-2xl border border-border bg-white p-5 shadow-sm lg:grid-cols-2">
        <div>
          <h2 className="mb-3 font-display text-lg font-bold">Add from master menu</h2>
          {masterItems.length === 0 ? (
            <p className="text-sm text-text-light">No available master dishes. Add an extra dish manually below or create one in Menu Management.</p>
          ) : (
            <div className="flex flex-wrap gap-2">
              <select aria-label="Master menu item" value={masterId} onChange={(event) => setMasterId(event.target.value)} className="h-10 min-w-48 flex-1 rounded-xl border border-border bg-white px-3 text-sm">
                <option value="">Select a dish</option>
                {masterItems.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
              </select>
              <Button type="button" onClick={addMasterItem} disabled={!masterId}><Plus className="mr-1 h-4 w-4" />Add</Button>
            </div>
          )}
        </div>
        <div>
          <h2 className="mb-3 font-display text-lg font-bold">Add an extra dish manually</h2>
          <p className="mb-3 text-xs text-text-light">Add the dish name only. The booking total is entered separately.</p>
          <div className="grid gap-2 sm:grid-cols-[minmax(0,1fr)_auto]">
            <Input aria-label="Custom dish name" value={customName} onChange={(event) => setCustomName(event.target.value)} maxLength={160} placeholder="Dish name" />
            <Button type="button" onClick={addCustomItem} disabled={!customName.trim()}><Plus className="mr-2 h-4 w-4" />Add extra dish</Button>
          </div>
        </div>
      </section>

      <form action={action} className="space-y-5">
        <input type="hidden" name="bookingId" value={booking.id} />
        <input type="hidden" name="items" value={JSON.stringify(formItems)} />
        <section className="rounded-2xl border border-border bg-white p-5 shadow-sm sm:p-7">
          <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 className="font-display text-xl font-bold">Event menu</h2>
              <p className="text-sm text-text-light">Dish names and preparation notes are managed here. Set the booking total separately in the booking details.</p>
            </div>
          </div>

          {items.length === 0 ? (
            <p className="rounded-xl bg-cream/60 p-5 text-sm text-text-medium">No dishes added yet. Choose from the master menu or add an extra dish manually.</p>
          ) : (
          <>
          <ol className="space-y-4 print:hidden">
              {items.map((item, index) => (
              <li key={item.bookingItemId ?? (item.menuItemId ? `${item.menuItemId}-${index}` : `custom-${index}`)} className="rounded-xl border border-border p-4">
                  <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_auto]">
                    <Input aria-label={`Dish name ${index + 1}`} value={item.name} onChange={(event) => updateItem(index, { name: event.target.value })} maxLength={160} required />
                    <button type="button" onClick={() => setItems((current) => current.filter((_, currentIndex) => currentIndex !== index))} aria-label={`Remove ${item.name}`} className="rounded-lg p-2 text-red-700 hover:bg-red-50"><Trash2 className="h-4 w-4" /></button>
                  </div>
                  <div className="mt-3 grid gap-3 sm:grid-cols-2">
                    <textarea aria-label={`Preparation instructions for ${item.name}`} value={item.preparationInstructions} onChange={(event) => updateItem(index, { preparationInstructions: event.target.value })} maxLength={2000} rows={2} placeholder="Preparation instructions" className="w-full rounded-xl border border-border px-3 py-2 text-sm" />
                    <textarea aria-label={`Kitchen notes for ${item.name}`} value={item.kitchenNotes} onChange={(event) => updateItem(index, { kitchenNotes: event.target.value })} maxLength={2000} rows={2} placeholder="Kitchen notes" className="w-full rounded-xl border border-border px-3 py-2 text-sm" />
                  </div>
                </li>
              ))}
            </ol>
            <ol className="hidden list-decimal space-y-3 pl-6 print:block">
              {items.map((item, index) => (
                <li key={`print-${item.bookingItemId ?? item.menuItemId ?? index}`} className="break-inside-avoid">
                  <p className="font-semibold">{item.name}</p>
                  {item.preparationInstructions && <p className="mt-1 text-sm">{item.preparationInstructions}</p>}
                  {item.kitchenNotes && <p className="mt-1 text-sm"><strong>Kitchen:</strong> {item.kitchenNotes}</p>}
                </li>
              ))}
            </ol>
            </>
          )}

          <div className="print-hidden mt-5 flex flex-wrap items-center gap-3">
            <Button type="submit" disabled={pending}>{pending ? "Saving menu..." : "Save event menu"}</Button>
          </div>
        </section>
      </form>

      <style jsx global>{`
        @media print {
          .admin-sidebar, .admin-topbar, .print-hidden { display: none !important; }
          .admin-main, .admin-content, .event-menu-print { margin: 0 !important; padding: 0 !important; max-width: none !important; }
          .event-menu-print { color: #172a1c !important; }
          .event-menu-print header, .event-menu-print section { box-shadow: none !important; border-color: #d9e2d9 !important; }
          body { background: white !important; }
        }
      `}</style>
    </div>
  );
}
