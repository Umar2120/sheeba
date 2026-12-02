"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import { ArrowUpRight, Pencil, Plus, UserRound, X } from "lucide-react";
import { saveCustomer, softDeleteCustomer } from "@/app/actions/customers";
import type { AdminActionState } from "@/app/actions/menu";
import AdminFeedback from "@/components/admin-feedback";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import type { Database } from "@/lib/supabase/database.types";

type Customer = Database["public"]["Tables"]["customers"]["Row"];
const initialState: AdminActionState = {};

export default function CustomersContent({
  customers,
  historyCounts,
  search,
  historyFilter,
}: {
  customers: Customer[];
  historyCounts: Map<string, { bookings: number; enquiries: number }>;
  search: string;
  historyFilter: string;
}) {
  const [editing, setEditing] = useState<Customer | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [state, action, pending] = useActionState(saveCustomer, initialState);

  return (
    <div className="admin-content-page mx-auto max-w-7xl">
      <AdminFeedback error={state.error} success={state.success} />
      <header className="mb-7 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="flex items-center gap-3 text-3xl font-bold text-primary"><UserRound className="h-7 w-7" />Customers</h1>
          <p className="mt-1 text-text-medium">Keep customer contact details and event history together.</p>
        </div>
        <Button type="button" onClick={() => { setEditing(null); setShowForm(true); }}><Plus className="mr-2 h-4 w-4" />Add customer</Button>
      </header>

      {showForm && (
        <section className="mb-8 rounded-2xl border border-border bg-white p-5 shadow-sm sm:p-7">
          <div className="mb-5 flex items-center justify-between">
            <h2 className="font-display text-xl font-bold">{editing ? "Edit customer" : "Add a customer"}</h2>
            <button type="button" onClick={() => { setShowForm(false); setEditing(null); }} aria-label="Close customer form" className="rounded-lg p-2 hover:bg-cream"><X className="h-4 w-4" /></button>
          </div>
          <form key={editing?.id ?? "new-customer"} action={action} className="grid gap-4 sm:grid-cols-2">
            <input type="hidden" name="id" value={editing?.id ?? ""} />
            <div className="space-y-2"><label htmlFor="customer-name" className="text-sm font-semibold">Name</label><Input id="customer-name" name="name" required minLength={2} maxLength={160} defaultValue={editing?.name ?? ""} /></div>
            <div className="space-y-2"><label htmlFor="customer-phone" className="text-sm font-semibold">Phone</label><Input id="customer-phone" name="phone" type="tel" required minLength={7} maxLength={24} defaultValue={editing?.phone ?? ""} /></div>
            <div className="space-y-2"><label htmlFor="customer-whatsapp" className="text-sm font-semibold">WhatsApp (optional)</label><Input id="customer-whatsapp" name="whatsappPhone" type="tel" maxLength={24} defaultValue={editing?.whatsapp_phone ?? ""} /></div>
            <div className="space-y-2"><label htmlFor="customer-email" className="text-sm font-semibold">Email</label><Input id="customer-email" name="email" type="email" maxLength={254} defaultValue={editing?.email ?? ""} /></div>
            <div className="space-y-2"><label htmlFor="customer-address" className="text-sm font-semibold">Address</label><Input id="customer-address" name="address" maxLength={1000} defaultValue={editing?.address ?? ""} /></div>
            <div className="space-y-2 sm:col-span-2"><label htmlFor="customer-notes" className="text-sm font-semibold">Notes</label><textarea id="customer-notes" name="notes" rows={3} maxLength={5000} defaultValue={editing?.notes ?? ""} className="w-full rounded-xl border border-border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-gold/50" /></div>
            <div className="flex gap-3 sm:col-span-2"><Button type="submit" disabled={pending}>{pending ? "Saving..." : editing ? "Save changes" : "Create customer"}</Button><Button type="button" variant="outline" onClick={() => { setShowForm(false); setEditing(null); }}>Cancel</Button></div>
          </form>
        </section>
      )}

      <section className="overflow-hidden rounded-2xl border border-border bg-white shadow-sm">
        <form method="get" className="flex flex-col gap-3 border-b border-border bg-cream/60 p-4 sm:flex-row">
          <Input name="q" defaultValue={search} aria-label="Search customers" placeholder="Search name, phone, or email..." className="max-w-md" />
          <select name="history" defaultValue={historyFilter} aria-label="Filter customers by history" className="h-10 rounded-xl border border-border bg-white px-3 text-sm">
            <option value="">All customers</option>
            <option value="bookings">Has bookings</option>
            <option value="enquiries">Has enquiries</option>
          </select>
          <Button type="submit" variant="outline">Search</Button>
        </form>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader><TableRow><TableHead>Customer</TableHead><TableHead>Contact</TableHead><TableHead>History</TableHead><TableHead>Added</TableHead><TableHead><span className="sr-only">Actions</span></TableHead></TableRow></TableHeader>
            <TableBody>
              {customers.length === 0 ? (
                <TableRow><TableCell colSpan={5} className="py-12 text-center text-text-light">No customer records found.</TableCell></TableRow>
              ) : customers.map((customer) => {
                const history = historyCounts.get(customer.id) ?? { bookings: 0, enquiries: 0 };
                return (
                  <TableRow key={customer.id}>
                    <TableCell><Link href={`/admin/customers/${customer.id}`} className="font-semibold text-primary hover:underline">{customer.name}<ArrowUpRight className="ml-1 inline h-3 w-3" /></Link><p className="mt-1 max-w-xs truncate text-xs text-text-light">{customer.address || "No address"}</p></TableCell>
                    <TableCell><p>{customer.phone}</p><p className="text-xs text-text-light">{customer.whatsapp_phone ? `WhatsApp ${customer.whatsapp_phone}` : customer.email || "No email"}</p></TableCell>
                    <TableCell>{history.bookings} bookings · {history.enquiries} enquiries</TableCell>
                    <TableCell>{new Date(customer.created_at).toLocaleDateString()}</TableCell>
                    <TableCell><div className="flex justify-end gap-2"><button type="button" onClick={() => { setEditing(customer); setShowForm(true); }} aria-label={`Edit ${customer.name}`} className="rounded-lg p-2 text-primary hover:bg-primary/10"><Pencil className="h-4 w-4" /></button><form action={softDeleteCustomer} onSubmit={(event) => { if (!window.confirm(`Archive ${customer.name}?`)) event.preventDefault(); }}><input type="hidden" name="id" value={customer.id} /><button type="submit" aria-label={`Archive ${customer.name}`} className="rounded-lg px-2 py-1 text-xs font-semibold text-red-700 hover:bg-red-50">Archive</button></form></div></TableCell>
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
