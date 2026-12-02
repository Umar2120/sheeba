"use client";

import Link from "next/link";
import { useActionState, useMemo, useState } from "react";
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
  "id" | "name" | "price" | "unit" | "category_id"
>;
type DraftItem = {
  bookingItemId?: string;
  menuItemId?: string;
  name: string;
  quantity: string;
  unit: string;
  unitPrice: string;
  preparationInstructions: string;
  kitchenNotes: string;
};

const initialState: AdminActionState = {};
const money = (value: number) => `₹${Number(value).toLocaleString("en-IN", { maximumFractionDigits: 2 })}`;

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
      quantity: String(item.quantity),
      unit: item.unit,
      unitPrice: String(item.unit_price_snapshot),
      preparationInstructions: item.preparation_instructions ?? "",
      kitchenNotes: item.kitchen_notes ?? "",
    }))
  );
  const [masterId, setMasterId] = useState("");
  const [masterQuantity, setMasterQuantity] = useState("1");
  const [customName, setCustomName] = useState("");
  const [customQuantity, setCustomQuantity] = useState("1");
  const [customUnit, setCustomUnit] = useState("portion");
  const [customPrice, setCustomPrice] = useState("0");
  const [state, action, pending] = useActionState(saveBookingMenu, initialState);

  const total = useMemo(
    () => items.reduce((sum, item) => sum + Number(item.quantity || 0) * Number(item.unitPrice || 0), 0),
    [items]
  );
  const formItems = items.map((item) => ({
    booking_item_id: item.bookingItemId ?? null,
    menu_item_id: item.bookingItemId ? null : item.menuItemId ?? null,
    item_name: item.name,
    quantity: Number(item.quantity),
    unit: item.unit,
    unit_price: Number(item.unitPrice || 0),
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
      quantity: Number(item.quantity),
      unit: item.unit,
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
        quantity: masterQuantity,
        unit: masterItem.unit,
        unitPrice: String(masterItem.price),
        preparationInstructions: "",
        kitchenNotes: "",
      },
    ]);
    setMasterId("");
    setMasterQuantity("1");
  }

  function addCustomItem() {
    if (!customName.trim()) return;
    setItems((current) => [
      ...current,
      {
        name: customName.trim(),
        quantity: customQuantity,
        unit: customUnit,
        unitPrice: customPrice,
        preparationInstructions: "",
        kitchenNotes: "",
      },
    ]);
    setCustomName("");
    setCustomQuantity("1");
    setCustomUnit("portion");
    setCustomPrice("0");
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
        <p className="font-display text-xl font-bold text-primary">SHEEBA DASTAR KHWAN</p>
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
            <p className="text-sm text-text-light">No available master dishes. Add a dish below or publish an item in Menu Management.</p>
          ) : (
            <div className="flex flex-wrap gap-2">
              <select aria-label="Master menu item" value={masterId} onChange={(event) => setMasterId(event.target.value)} className="h-10 min-w-48 flex-1 rounded-xl border border-border bg-white px-3 text-sm">
                <option value="">Select a dish</option>
                {masterItems.map((item) => <option key={item.id} value={item.id}>{item.name} · {money(Number(item.price))}/{item.unit}</option>)}
              </select>
              <Input aria-label="Menu item quantity" type="number" min="0.001" max="100000" step="0.001" value={masterQuantity} onChange={(event) => setMasterQuantity(event.target.value)} className="w-24" />
              <Button type="button" onClick={addMasterItem} disabled={!masterId}><Plus className="mr-1 h-4 w-4" />Add</Button>
            </div>
          )}
        </div>
        <div>
          <h2 className="mb-3 font-display text-lg font-bold">Add a custom dish</h2>
          <div className="grid gap-2 sm:grid-cols-2">
            <Input aria-label="Custom dish name" value={customName} onChange={(event) => setCustomName(event.target.value)} maxLength={160} placeholder="Dish name" />
            <Input aria-label="Serving unit" value={customUnit} onChange={(event) => setCustomUnit(event.target.value)} maxLength={32} placeholder="Serving unit" />
            <Input aria-label="Custom dish quantity" type="number" min="0.001" max="100000" step="0.001" value={customQuantity} onChange={(event) => setCustomQuantity(event.target.value)} />
            <Input aria-label="Price per unit (INR)" type="number" min="0" max="9999999999.99" step="0.01" value={customPrice} onChange={(event) => setCustomPrice(event.target.value)} />
            <Button type="button" onClick={addCustomItem} disabled={!customName.trim()} className="sm:col-span-2"><Plus className="mr-2 h-4 w-4" />Add custom dish</Button>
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
              <p className="text-sm text-text-light">Master-menu prices are snapshotted for this program. Edit item names and quantities without changing saved price snapshots.</p>
            </div>
          <p className="print-hidden text-lg font-bold">Menu total: {money(total)}</p>
          </div>

          {items.length === 0 ? (
            <p className="rounded-xl bg-cream/60 p-5 text-sm text-text-medium">No dishes added yet. Choose from the master menu or add a custom dish.</p>
          ) : (
          <>
          <ol className="space-y-4 print:hidden">
              {items.map((item, index) => (
              <li key={item.bookingItemId ?? (item.menuItemId ? `${item.menuItemId}-${index}` : `custom-${index}`)} className="rounded-xl border border-border p-4">
                  <div className="grid gap-3 sm:grid-cols-[minmax(0,1.3fr)_130px_130px_auto]">
                    <Input aria-label={`Dish name ${index + 1}`} value={item.name} onChange={(event) => updateItem(index, { name: event.target.value })} maxLength={160} required />
                    <Input aria-label={`Quantity ${index + 1}`} type="number" min="0.001" max="100000" step="0.001" value={item.quantity} onChange={(event) => updateItem(index, { quantity: event.target.value })} required />
                    <Input aria-label={`Unit ${index + 1}`} value={item.unit} onChange={(event) => updateItem(index, { unit: event.target.value })} maxLength={32} required />
                    <button type="button" onClick={() => setItems((current) => current.filter((_, currentIndex) => currentIndex !== index))} aria-label={`Remove ${item.name}`} className="rounded-lg p-2 text-red-700 hover:bg-red-50"><Trash2 className="h-4 w-4" /></button>
                  </div>
                  <p className="mt-2 text-xs text-text-light">Price snapshot: {money(Number(item.unitPrice))} per {item.unit}</p>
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
                  <p className="font-semibold">{item.name} — {item.quantity} {item.unit}</p>
                  {item.preparationInstructions && <p className="mt-1 text-sm">{item.preparationInstructions}</p>}
                  {item.kitchenNotes && <p className="mt-1 text-sm"><strong>Kitchen:</strong> {item.kitchenNotes}</p>}
                </li>
              ))}
            </ol>
            </>
          )}

          <div className="print-hidden mt-5 flex flex-wrap items-center gap-3">
            <Button type="submit" disabled={pending}>{pending ? "Saving menu..." : "Save event menu"}</Button>
            <span className="text-sm text-text-medium">Current booking total: {money(Number(booking.total))}</span>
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
