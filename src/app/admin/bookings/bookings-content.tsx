"use client";

import Link from "next/link";
import { useActionState, useRef, useState } from "react";
import { CalendarDays, Plus, Trash2 } from "lucide-react";
import { archiveBooking, createBooking, updateBooking } from "@/app/actions/bookings";
import type { AdminActionState } from "@/app/actions/menu";
import AdminFeedback from "@/components/admin-feedback";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import type { Database } from "@/lib/supabase/database.types";

type Booking = Database["public"]["Tables"]["bookings"]["Row"];
type CustomerOption = Pick<
  Database["public"]["Tables"]["customers"]["Row"],
  "id" | "name" | "phone" | "whatsapp_phone" | "email" | "address"
>;
type BookingItem = Pick<
  Database["public"]["Tables"]["booking_items"]["Row"],
  "booking_id" | "item_name_snapshot"
>;
type MenuOption = Pick<
  Database["public"]["Tables"]["menu_items"]["Row"],
  "id" | "name" | "category_id"
>;
type DraftBookingItem = {
  key: string;
  menuItemId: string | null;
  name: string;
};

const initialState: AdminActionState = {};
const statuses = ["enquiry", "pending", "confirmed", "in_preparation", "completed", "cancelled"] as const;
const eventTypes = [
  "Wedding",
  "Reception",
  "Birthday",
  "Engagement",
  "Family Function",
  "Corporate Event",
  "Other",
] as const;
const money = (value: number) => `₹${Number(value).toLocaleString("en-IN", { maximumFractionDigits: 2 })}`;

function ConflictReview({
  warning,
  formRef,
}: {
  warning?: string;
  formRef: React.RefObject<HTMLFormElement | null>;
}) {
  if (!warning) return null;

  return (
    <div role="alert" className="rounded-xl border border-amber-300 bg-amber-50 p-3 text-sm text-amber-950 sm:col-span-2">
      <p>{warning}</p>
      <button
        type="button"
        className="mt-2 font-semibold underline"
        onClick={() => {
          const form = formRef.current;
          const confirmation = form?.querySelector<HTMLInputElement>('input[name="confirmConflicts"]');
          if (form && confirmation) {
            confirmation.value = "true";
            form.requestSubmit();
          }
        }}
      >
        Proceed anyway — I have reviewed the conflict
      </button>
    </div>
  );
}

function BookingUpdateForm({ booking }: { booking: Booking }) {
  const formRef = useRef<HTMLFormElement>(null);
  const [state, action, pending] = useActionState(updateBooking, initialState);

  return (
    <>
      <AdminFeedback error={state.error} success={state.success} />
      <form ref={formRef} action={action} className="space-y-2">
        <input type="hidden" name="id" value={booking.id} />
        <input type="hidden" name="confirmConflicts" value="false" />
        <Input name="programName" aria-label="Program name" maxLength={160} defaultValue={booking.program_name ?? ""} placeholder="Program name" />
        <select name="eventType" aria-label="Event type" defaultValue={booking.event_type ?? ""} className="w-full rounded-lg border border-border bg-white px-2 py-2 text-xs">
          <option value="">Select event type</option>
          {eventTypes.map((type) => <option key={type} value={type}>{type}</option>)}
        </select>
        <Input name="eventDate" aria-label="Event date" type="date" required defaultValue={booking.event_date} />
        <div className="grid grid-cols-2 gap-2">
          <Input name="startTime" aria-label="Start time" type="time" defaultValue={booking.start_time?.slice(0, 5) ?? ""} />
          <Input name="endTime" aria-label="End time" type="time" defaultValue={booking.end_time?.slice(0, 5) ?? ""} />
        </div>
        <Input name="venue" aria-label="Venue name" maxLength={500} minLength={2} required defaultValue={booking.venue} />
        <Input name="venueAddress" aria-label="Complete venue address" maxLength={1000} defaultValue={booking.venue_address ?? ""} placeholder="Venue address" />
        <Input name="city" aria-label="City or location" maxLength={120} defaultValue={booking.city ?? ""} placeholder="City / location" />
        <Input name="guestCount" aria-label="Guest count" type="number" min={1} max={50000} step={1} required defaultValue={booking.guest_count} />
        <select name="status" defaultValue={booking.status} aria-label={`Status for ${booking.program_name ?? booking.venue}`} className="w-full rounded-lg border border-border bg-white px-2 py-2 text-xs">
          {statuses.map((status) => <option key={status} value={status}>{status.replaceAll("_", " ")}</option>)}
        </select>
        <Input name="totalAmount" aria-label="Total amount" type="number" min={0} max={9999999999.99} step="0.01" defaultValue={booking.total} placeholder="Total amount (INR)" />
        <Input name="advancePayment" aria-label="Advance payment" type="number" min={0} max={9999999999.99} step="0.01" defaultValue={booking.advance_payment} placeholder="Advance payment (INR)" />
        <Input name="paymentDate" aria-label="Payment date" type="date" defaultValue={booking.payment_date ?? ""} />
        <Input name="paymentNotes" aria-label="Payment notes" maxLength={5000} defaultValue={booking.payment_notes ?? ""} placeholder="Payment notes" />
        <Input name="notes" aria-label="Booking notes" maxLength={5000} defaultValue={booking.notes ?? ""} placeholder="Additional information" />
        <ConflictReview warning={state.warning} formRef={formRef} />
        <button type="submit" disabled={pending} className="text-xs font-semibold text-primary hover:underline disabled:opacity-50">
          {pending ? "Saving..." : "Save booking"}
        </button>
      </form>
    </>
  );
}

export default function BookingsContent({
  bookings,
  customers,
  menuOptions,
  customerNames,
  bookingItems,
  search,
  statusFilter,
  dateFrom,
  dateTo,
}: {
  bookings: Booking[];
  customers: CustomerOption[];
  menuOptions: MenuOption[];
  customerNames: CustomerOption[];
  bookingItems: BookingItem[];
  search: string;
  statusFilter: string;
  dateFrom: string;
  dateTo: string;
}) {
  const formRef = useRef<HTMLFormElement>(null);
  const [showForm, setShowForm] = useState(false);
  const [state, action, pending] = useActionState(createBooking, initialState);
  const [selectedMenuId, setSelectedMenuId] = useState("");
  const [draftItems, setDraftItems] = useState<DraftBookingItem[]>([]);
  const [customName, setCustomName] = useState("");
  const [totalAmount, setTotalAmount] = useState("");
  const [advancePayment, setAdvancePayment] = useState("");
  const enteredTotal = Number(totalAmount) || 0;
  const dueAmount = Math.max(0, enteredTotal - (Number(advancePayment) || 0));
  const bookingItemsPayload = draftItems.map((item) => ({
    menu_item_id: item.menuItemId,
    item_name: item.menuItemId ? null : item.name,
  }));

  const customerById = new Map(customerNames.map((customer) => [customer.id, customer]));
  const itemGroups = new Map<string, BookingItem[]>();
  for (const item of bookingItems) {
    const current = itemGroups.get(item.booking_id) ?? [];
    current.push(item);
    itemGroups.set(item.booking_id, current);
  }

  function addMasterMenuItem() {
    const option = menuOptions.find((item) => item.id === selectedMenuId);
    if (!option) return;
    setDraftItems((current) => {
      if (current.some((item) => item.menuItemId === option.id)) return current;
      return [...current, {
        key: crypto.randomUUID(),
        menuItemId: option.id,
        name: option.name,
      }];
    });
    setSelectedMenuId("");
  }

  function addCustomBookingItem() {
    if (!customName.trim()) return;
    setDraftItems((current) => [...current, {
      key: crypto.randomUUID(),
      menuItemId: null,
      name: customName.trim(),
    }]);
    setCustomName("");
  }

  return (
    <div className="admin-content-page mx-auto max-w-7xl">
      <AdminFeedback error={state.error} success={state.success} />
      <header className="mb-7 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="flex items-center gap-3 text-3xl font-bold text-primary"><CalendarDays className="h-7 w-7" />Program bookings</h1>
          <p className="mt-1 text-text-medium">Manage each client program, schedule, venue, menu, and payment balance.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link href="/admin/customers" className="inline-flex items-center rounded-full border border-border bg-white px-4 py-2 text-sm font-semibold text-primary">Add client</Link>
          <Link href="/admin/planner" className="inline-flex items-center rounded-full border border-border bg-white px-4 py-2 text-sm font-semibold text-primary">Open planner</Link>
          <Button type="button" onClick={() => setShowForm((value) => !value)}><Plus className="mr-2 h-4 w-4" />{showForm ? "Close form" : "Create booking"}</Button>
        </div>
      </header>

      {showForm && (
        <section className="mb-8 rounded-2xl border border-border bg-white p-5 shadow-sm sm:p-7">
          <h2 className="mb-5 font-display text-xl font-bold">New program booking</h2>
          {customers.length === 0 && <p role="alert" className="mb-4 text-sm text-amber-800">Create a client record before creating a booking.</p>}
          <form ref={formRef} action={action} className="grid gap-4 sm:grid-cols-2">
            <input type="hidden" name="confirmConflicts" value="false" />
            <input type="hidden" name="items" value={JSON.stringify(bookingItemsPayload)} />
            <div className="space-y-2 sm:col-span-2">
              <label htmlFor="booking-customer" className="text-sm font-semibold">Client</label>
              <select id="booking-customer" name="customerId" required disabled={customers.length === 0} className="h-10 w-full rounded-xl border border-border bg-white px-3 text-sm">
                <option value="">Select a client</option>
                {customers.map((customer) => <option key={customer.id} value={customer.id}>{customer.name} · {customer.phone}</option>)}
              </select>
            </div>
            <div className="space-y-2"><label htmlFor="booking-program" className="text-sm font-semibold">Program name</label><Input id="booking-program" name="programName" required minLength={2} maxLength={160} placeholder="e.g. Family wedding" /></div>
            <div className="space-y-2"><label htmlFor="booking-type" className="text-sm font-semibold">Event type</label><select id="booking-type" name="eventType" required defaultValue="" className="h-10 w-full rounded-xl border border-border bg-white px-3 text-sm"><option value="" disabled>Select type</option>{eventTypes.map((type) => <option key={type} value={type}>{type}</option>)}</select></div>
            <div className="space-y-2"><label htmlFor="booking-date" className="text-sm font-semibold">Program date</label><Input id="booking-date" name="eventDate" type="date" min={new Date().toISOString().slice(0, 10)} required /></div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2"><label htmlFor="booking-start" className="text-sm font-semibold">Start time</label><Input id="booking-start" name="startTime" type="time" required /></div>
              <div className="space-y-2"><label htmlFor="booking-end" className="text-sm font-semibold">End time</label><Input id="booking-end" name="endTime" type="time" required /></div>
            </div>
            <div className="space-y-2"><label htmlFor="booking-guests" className="text-sm font-semibold">Guest count</label><Input id="booking-guests" name="guestCount" type="number" min={1} max={50000} step={1} required /></div>
            <div className="space-y-2"><label htmlFor="booking-venue" className="text-sm font-semibold">Venue name</label><Input id="booking-venue" name="venue" required minLength={2} maxLength={500} /></div>
            <div className="space-y-2"><label htmlFor="booking-city" className="text-sm font-semibold">City / location</label><Input id="booking-city" name="city" maxLength={120} /></div>
            <div className="space-y-2 sm:col-span-2"><label htmlFor="booking-address" className="text-sm font-semibold">Complete venue address</label><Input id="booking-address" name="venueAddress" maxLength={1000} /></div>
            <section className="space-y-4 rounded-xl border border-border p-4 sm:col-span-2">
              <div>
                <h3 className="font-display text-lg font-bold">Menu for this booking</h3>
                <p className="text-sm text-text-light">Add the dish names, then enter the agreed event total separately.</p>
              </div>
              <div className="flex flex-col gap-2 sm:flex-row">
                <select aria-label="Choose a master menu item" value={selectedMenuId} onChange={(event) => setSelectedMenuId(event.target.value)} className="h-10 min-w-0 flex-1 rounded-xl border border-border bg-white px-3 text-sm">
                  <option value="">Select a menu item</option>
                  {menuOptions.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
                </select>
                <Button type="button" onClick={addMasterMenuItem} disabled={!selectedMenuId}><Plus className="mr-2 h-4 w-4" />Add menu item</Button>
              </div>
              {menuOptions.length === 0 && <p className="text-sm text-amber-800">No available master menu items. Add one in Menu Management first.</p>}

              <div className="rounded-lg bg-cream/60 p-3">
                <h4 className="mb-2 text-sm font-semibold">Add an extra dish manually</h4>
                <div className="grid gap-2 sm:grid-cols-[minmax(0,1fr)_auto]">
                  <Input aria-label="Extra dish name" value={customName} onChange={(event) => setCustomName(event.target.value)} minLength={2} maxLength={160} placeholder="Dish name" />
                  <Button type="button" onClick={addCustomBookingItem} disabled={customName.trim().length < 2}><Plus className="mr-1 h-4 w-4" />Add extra</Button>
                </div>
              </div>

              {draftItems.length === 0 ? (
                <p className="rounded-lg border border-dashed border-border p-4 text-center text-sm text-text-light">No menu items selected yet.</p>
              ) : (
                <ul className="divide-y divide-border rounded-lg border border-border">
                  {draftItems.map((item) => (
                    <li key={item.key} className="flex items-center justify-between gap-3 p-3">
                      <p className="min-w-0 truncate font-semibold">{item.name}</p>
                      <button type="button" aria-label={`Remove ${item.name}`} onClick={() => setDraftItems((current) => current.filter((entry) => entry.key !== item.key))} className="justify-self-start rounded-lg p-2 text-red-700 hover:bg-red-50 sm:justify-self-center"><Trash2 className="h-4 w-4" /></button>
                    </li>
                  ))}
                </ul>
              )}
            </section>
            <section className="grid gap-4 rounded-xl border border-border p-4 sm:col-span-2 sm:grid-cols-2">
              <div className="space-y-2"><label htmlFor="booking-total" className="text-sm font-semibold">Total amount (INR) <span className="font-normal text-text-light">— optional</span></label><Input id="booking-total" name="totalAmount" type="number" min="0" max="9999999999.99" step="0.01" value={totalAmount} onChange={(event) => setTotalAmount(event.target.value)} /></div>
              <div className="space-y-2"><label htmlFor="booking-advance" className="text-sm font-semibold">Advance received (INR) <span className="font-normal text-text-light">— optional</span></label><Input id="booking-advance" name="advancePayment" type="number" min="0" max={enteredTotal} step="0.01" value={advancePayment} onChange={(event) => setAdvancePayment(event.target.value)} /></div>
              <div className="rounded-lg bg-primary/5 p-3 sm:col-span-2"><p className="text-sm text-text-medium">Remaining due</p><p className="text-xl font-bold text-primary">{money(dueAmount)}</p></div>
              <div className="space-y-2"><label htmlFor="booking-payment-date" className="text-sm font-semibold">Advance payment date</label><Input id="booking-payment-date" name="paymentDate" type="date" /></div>
              <div className="space-y-2"><label htmlFor="booking-payment-notes" className="text-sm font-semibold">Payment notes</label><Input id="booking-payment-notes" name="paymentNotes" maxLength={5000} placeholder="Optional" /></div>
            </section>
            <div className="space-y-2 sm:col-span-2"><label htmlFor="booking-notes" className="text-sm font-semibold">Additional information</label><textarea id="booking-notes" name="notes" rows={3} maxLength={5000} className="w-full rounded-xl border border-border px-3 py-2 text-sm" /></div>
            <ConflictReview warning={state.warning} formRef={formRef} />
            <Button type="submit" disabled={pending || customers.length === 0 || draftItems.length === 0} className="sm:col-span-2">{pending ? "Creating booking..." : "Create booking with menu"}</Button>
          </form>
        </section>
      )}

      <section className="overflow-hidden rounded-2xl border border-border bg-white shadow-sm">
        <form method="get" className="flex flex-col gap-3 border-b border-border bg-cream/60 p-4 sm:flex-row">
          <Input name="q" defaultValue={search} aria-label="Search bookings" placeholder="Search client, program, venue..." className="sm:max-w-sm" />
          <Input name="from" defaultValue={dateFrom} aria-label="Bookings from date" type="date" />
          <Input name="to" defaultValue={dateTo} aria-label="Bookings through date" type="date" />
          <select name="status" defaultValue={statusFilter} aria-label="Filter bookings by status" className="h-10 rounded-xl border border-border bg-white px-3 text-sm">
            <option value="">All statuses</option>
            {statuses.map((status) => <option key={status} value={status}>{status.replaceAll("_", " ")}</option>)}
          </select>
          <Button type="submit" variant="outline">Search / filter</Button>
        </form>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader><TableRow><TableHead>Program / client</TableHead><TableHead>Event menu</TableHead><TableHead>Payment</TableHead><TableHead>Manage</TableHead></TableRow></TableHeader>
            <TableBody>
              {bookings.length === 0 ? (
                <TableRow><TableCell colSpan={4} className="py-12 text-center text-text-light">No bookings found.</TableCell></TableRow>
              ) : bookings.map((booking) => {
                const customer = customerById.get(booking.customer_id);
                const items = itemGroups.get(booking.id) ?? [];
                return (
                  <TableRow key={booking.id} className="align-top">
                    <TableCell className="min-w-52">
                      <Link href={`/admin/bookings/${booking.id}`} className="font-semibold text-primary hover:underline">{booking.program_name ?? booking.event_type ?? "Program"} · {customer?.name ?? "Archived client"}</Link>
                      <p className="text-xs text-text-light">{new Date(`${booking.event_date}T00:00:00`).toLocaleDateString()} · {booking.start_time?.slice(0, 5) ?? "Time TBD"}–{booking.end_time?.slice(0, 5) ?? "Time TBD"} · {booking.guest_count} guests</p>
                      <p className="mt-1 max-w-xs truncate text-xs text-text-medium">{booking.venue}{booking.city ? ` · ${booking.city}` : ""}</p>
                      <span className="mt-2 inline-flex rounded-full bg-cream px-2.5 py-1 text-xs capitalize">{booking.status.replaceAll("_", " ")}</span>
                    </TableCell>
                    <TableCell className="min-w-48">
                      {items.length === 0 ? <span className="text-xs text-text-light">No event menu yet</span> : (
                        <ul className="space-y-1 text-xs">{items.slice(0, 5).map((item) => <li key={`${booking.id}-${item.item_name_snapshot}`}>{item.item_name_snapshot}</li>)}</ul>
                      )}
                      {items.length > 5 && <p className="mt-1 text-xs text-text-light">+ {items.length - 5} more items</p>}
                      <Link href={`/admin/bookings/${booking.id}/menu`} className="mt-2 inline-block text-xs font-semibold text-primary hover:underline">Manage Event Menu</Link>
                    </TableCell>
                    <TableCell className="min-w-36 text-sm">
                      <p>Total: <strong>{money(Number(booking.total))}</strong></p>
                      <p>Advance: {money(Number(booking.advance_payment))}</p>
                      <p>Due: <strong>{money(Number(booking.remaining_balance))}</strong></p>
                      <p className="mt-1 text-xs capitalize">{booking.payment_status}</p>
                      {booking.payment_date && <p className="text-xs text-text-light">Paid {new Date(`${booking.payment_date}T00:00:00`).toLocaleDateString()}</p>}
                    </TableCell>
                    <TableCell className="min-w-64">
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
