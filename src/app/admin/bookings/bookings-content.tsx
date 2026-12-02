"use client";

import { useActionState, useMemo, useState } from "react";
import { CalendarDays, Plus } from "lucide-react";
import { archiveBooking, createBooking, updateBooking } from "@/app/actions/bookings";
import type { AdminActionState } from "@/app/actions/menu";
import AdminFeedback from "@/components/admin-feedback";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import type { Database } from "@/lib/supabase/database.types";

type Booking = Database["public"]["Tables"]["bookings"]["Row"];
type CustomerOption = Pick<Database["public"]["Tables"]["customers"]["Row"], "id" | "name" | "phone">;
type MenuOption = Pick<Database["public"]["Tables"]["menu_items"]["Row"], "id" | "name" | "price" | "quantity" | "unit">;
type BookingItem = Pick<Database["public"]["Tables"]["booking_items"]["Row"], "booking_id" | "item_name_snapshot" | "quantity" | "unit" | "line_total">;
const initialState: AdminActionState = {};
const statuses = ["enquiry", "tentative", "confirmed", "completed", "cancelled"] as const;
const money = (value: number) => `₹${Number(value).toLocaleString("en-IN", { maximumFractionDigits: 2 })}`;

function BookingUpdateForm({ booking }: { booking: Booking }) {
  const [state, action, pending] = useActionState(updateBooking, initialState);

  return (
    <>
      <AdminFeedback error={state.error} success={state.success} />
      <form action={action} className="space-y-2">
        <input type="hidden" name="id" value={booking.id} />
        <Input name="eventDate" aria-label="Event date" type="date" required defaultValue={booking.event_date} />
        <Input name="venue" aria-label="Venue" maxLength={500} minLength={2} required defaultValue={booking.venue} />
        <Input name="guestCount" aria-label="Guest count" type="number" min={1} max={50000} step={1} required defaultValue={booking.guest_count} />
        <select name="status" defaultValue={booking.status} aria-label={`Status for booking at ${booking.venue}`} className="w-full rounded-lg border border-border bg-white px-2 py-2 text-xs">
          {statuses.map((status) => <option key={status} value={status}>{status}</option>)}
        </select>
        <Input name="advancePayment" aria-label="Advance payment" type="number" min={0} max={booking.total} step="0.01" required defaultValue={booking.advance_payment} />
        <Input name="notes" aria-label="Booking notes" maxLength={5000} defaultValue={booking.notes ?? ""} placeholder="Notes" />
        <button type="submit" disabled={pending} className="text-xs font-semibold text-primary hover:underline disabled:opacity-50">{pending ? "Saving..." : "Save booking"}</button>
      </form>
    </>
  );
}

export default function BookingsContent({
  bookings,
  customers,
  customerNames,
  bookingItems,
  menuItems,
  search,
  statusFilter,
}: {
  bookings: Booking[];
  customers: CustomerOption[];
  customerNames: CustomerOption[];
  bookingItems: BookingItem[];
  menuItems: MenuOption[];
  search: string;
  statusFilter: string;
}) {
  const [showForm, setShowForm] = useState(false);
  const [selectedItems, setSelectedItems] = useState<Record<string, string>>({});
  const [state, action, pending] = useActionState(createBooking, initialState);

  const subtotalEstimate = useMemo(
    () =>
      menuItems.reduce(
        (sum, item) => sum + Number(item.price) * Number(selectedItems[item.id] || 0),
        0
      ),
    [menuItems, selectedItems]
  );
  const customerById = new Map(customerNames.map((customer) => [customer.id, customer]));
  const itemGroups = new Map<string, BookingItem[]>();
  for (const item of bookingItems) {
    const current = itemGroups.get(item.booking_id) ?? [];
    current.push(item);
    itemGroups.set(item.booking_id, current);
  }

  return (
    <div className="admin-content-page mx-auto max-w-7xl">
      <AdminFeedback error={state.error} success={state.success} />
      <header className="mb-7 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="flex items-center gap-3 text-3xl font-bold text-primary"><CalendarDays className="h-7 w-7" />Bookings</h1>
          <p className="mt-1 text-text-medium">Track event details, menu quantities, payment advances, and balances.</p>
        </div>
        <Button type="button" onClick={() => setShowForm((value) => !value)}><Plus className="mr-2 h-4 w-4" />{showForm ? "Close form" : "Create booking"}</Button>
      </header>

      {showForm && (
        <section className="mb-8 rounded-2xl border border-border bg-white p-5 shadow-sm sm:p-7">
          <h2 className="mb-5 font-display text-xl font-bold">New event booking</h2>
          {customers.length === 0 && <p role="alert" className="mb-4 text-sm text-amber-800">Create a customer record before creating a booking.</p>}
          {menuItems.length === 0 && <p role="alert" className="mb-4 text-sm text-amber-800">Publish at least one available menu item before creating a booking.</p>}
          <form action={action} className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2 sm:col-span-2">
              <label htmlFor="booking-customer" className="text-sm font-semibold">Customer</label>
              <select id="booking-customer" name="customerId" required disabled={customers.length === 0} className="h-10 w-full rounded-xl border border-border bg-white px-3 text-sm">
                <option value="">Select a customer</option>
                {customers.map((customer) => <option key={customer.id} value={customer.id}>{customer.name} · {customer.phone}</option>)}
              </select>
            </div>
            <div className="space-y-2"><label htmlFor="booking-date" className="text-sm font-semibold">Event date</label><Input id="booking-date" name="eventDate" type="date" min={new Date().toISOString().slice(0, 10)} required /></div>
            <div className="space-y-2"><label htmlFor="booking-guests" className="text-sm font-semibold">Guest count</label><Input id="booking-guests" name="guestCount" type="number" min={1} max={50000} step={1} required /></div>
            <div className="space-y-2 sm:col-span-2"><label htmlFor="booking-venue" className="text-sm font-semibold">Venue</label><Input id="booking-venue" name="venue" required minLength={2} maxLength={500} /></div>
            <fieldset className="space-y-3 sm:col-span-2">
              <legend className="text-sm font-semibold">Menu items and quantities</legend>
              <div className="max-h-72 space-y-2 overflow-y-auto rounded-xl border border-border p-3">
                {menuItems.map((item) => (
                  <label key={item.id} className="flex flex-wrap items-center justify-between gap-3 rounded-lg bg-cream/50 px-3 py-2 text-sm">
                    <span className="flex min-w-0 items-center gap-2">
                      <input
                        type="checkbox"
                        checked={Boolean(selectedItems[item.id])}
                        onChange={(event) => setSelectedItems((current) => ({
                          ...current,
                          [item.id]: event.target.checked ? current[item.id] || "1" : "",
                        }))}
                      />
                      <span className="truncate">{item.name} · {money(Number(item.price))}/{item.unit}</span>
                    </span>
                    {selectedItems[item.id] && (
                      <Input
                        type="number"
                        min="0.001"
                        max="100000"
                        step="0.001"
                        aria-label={`Quantity for ${item.name}`}
                        value={selectedItems[item.id]}
                        onChange={(event) => setSelectedItems((current) => ({ ...current, [item.id]: event.target.value }))}
                        className="w-28"
                      />
                    )}
                  </label>
                ))}
                {menuItems.length === 0 && <p className="text-sm text-text-light">No available menu items.</p>}
              </div>
              <input
                type="hidden"
                name="items"
                value={JSON.stringify(
                  Object.entries(selectedItems)
                    .filter(([, quantity]) => Number(quantity) > 0)
                    .map(([menu_item_id, quantity]) => ({ menu_item_id, quantity: Number(quantity) }))
                )}
              />
              <p className="text-sm text-text-medium">Current menu estimate: <strong>{money(subtotalEstimate)}</strong>. Final totals are calculated from current database prices when saved.</p>
            </fieldset>
            <div className="space-y-2"><label htmlFor="booking-advance" className="text-sm font-semibold">Advance payment (INR)</label><Input id="booking-advance" name="advancePayment" type="number" min={0} step="0.01" required defaultValue="0" /></div>
            <div className="space-y-2"><label htmlFor="booking-notes" className="text-sm font-semibold">Notes (optional)</label><Input id="booking-notes" name="notes" maxLength={5000} /></div>
            <Button type="submit" disabled={pending || customers.length === 0 || menuItems.length === 0} className="sm:col-span-2">{pending ? "Creating booking..." : "Create booking"}</Button>
          </form>
        </section>
      )}

      <section className="overflow-hidden rounded-2xl border border-border bg-white shadow-sm">
        <form method="get" className="flex flex-col gap-3 border-b border-border bg-cream/60 p-4 sm:flex-row">
          <Input name="q" defaultValue={search} aria-label="Search bookings" placeholder="Search customer or venue..." className="sm:max-w-sm" />
          <select name="status" defaultValue={statusFilter} aria-label="Filter bookings by status" className="h-10 rounded-xl border border-border bg-white px-3 text-sm">
            <option value="">All statuses</option>
            {statuses.map((status) => <option key={status} value={status}>{status}</option>)}
          </select>
          <Button type="submit" variant="outline">Search / filter</Button>
        </form>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader><TableRow><TableHead>Event</TableHead><TableHead>Menu</TableHead><TableHead>Totals</TableHead><TableHead>Manage</TableHead></TableRow></TableHeader>
            <TableBody>
              {bookings.length === 0 ? (
                <TableRow><TableCell colSpan={4} className="py-12 text-center text-text-light">No bookings found.</TableCell></TableRow>
              ) : bookings.map((booking) => {
                const customer = customerById.get(booking.customer_id);
                const items = itemGroups.get(booking.id) ?? [];
                return (
                  <TableRow key={booking.id} className="align-top">
                    <TableCell className="min-w-52">
                      <p className="font-semibold">{customer?.name ?? "Archived customer"}</p>
                      <p className="text-xs text-text-light">{new Date(`${booking.event_date}T00:00:00`).toLocaleDateString()} · {booking.guest_count} guests</p>
                      <p className="mt-1 max-w-xs truncate text-xs text-text-medium">{booking.venue}</p>
                    </TableCell>
                    <TableCell className="min-w-48">
                      {items.length === 0 ? <span className="text-xs text-text-light">No saved items</span> : (
                        <ul className="space-y-1 text-xs">{items.map((item) => <li key={`${booking.id}-${item.item_name_snapshot}`}>{item.item_name_snapshot} · {item.quantity} {item.unit} · {money(Number(item.line_total))}</li>)}</ul>
                      )}
                    </TableCell>
                    <TableCell className="min-w-36 text-sm">
                      <p>Total: <strong>{money(Number(booking.total))}</strong></p>
                      <p>Advance: {money(Number(booking.advance_payment))}</p>
                      <p>Due: <strong>{money(Number(booking.remaining_balance))}</strong></p>
                    </TableCell>
                    <TableCell className="min-w-56">
                      <BookingUpdateForm booking={booking} />
                      <form action={archiveBooking} className="mt-2" onSubmit={(event) => {
                        if (!window.confirm("Archive this booking? Its financial and menu history will be retained.")) event.preventDefault();
                      }}>
                        <input type="hidden" name="id" value={booking.id} />
                        <button type="submit" className="text-xs font-semibold text-red-700 hover:underline">Archive</button>
                      </form>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </div>
      </section>
    </div>
  );
}
