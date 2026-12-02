"use client";

import { useActionState } from "react";
import { ArrowUpRight, UserPlus } from "lucide-react";
import Link from "next/link";
import { convertEnquiryToCustomer, softDeleteEnquiry, updateEnquiryStatus } from "@/app/actions/enquiries-admin";
import type { AdminActionState } from "@/app/actions/menu";
import AdminFeedback from "@/components/admin-feedback";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import type { Database } from "@/lib/supabase/database.types";

type Enquiry = Database["public"]["Tables"]["enquiries"]["Row"];
const statuses = ["new", "contacted", "follow-up", "confirmed", "cancelled"] as const;
const initialState: AdminActionState = {};

function ConvertEnquiryButton({ enquiryId }: { enquiryId: string }) {
  const [state, action, pending] = useActionState(convertEnquiryToCustomer, initialState);
  return (
    <form action={action} className="flex flex-col items-end gap-1">
      <AdminFeedback error={state.error} success={state.success} />
      <input type="hidden" name="id" value={enquiryId} />
      <Button type="submit" size="sm" variant="outline" disabled={pending}>
        <UserPlus className="mr-1 h-3.5 w-3.5" />{pending ? "Linking..." : "Link customer"}
      </Button>
    </form>
  );
}

export default function EnquiriesContent({
  enquiries,
  search,
  statusFilter,
}: {
  enquiries: Enquiry[];
  search: string;
  statusFilter: string;
}) {
  return (
    <div className="admin-content-page mx-auto max-w-7xl">
      <header className="mb-7">
        <h1 className="text-3xl font-bold text-primary">Enquiries</h1>
        <p className="mt-1 text-text-medium">Review event requests, update follow-up status, and add customers to the CRM.</p>
      </header>
      <section className="overflow-hidden rounded-2xl border border-border bg-white shadow-sm">
        <form method="get" className="flex flex-col gap-3 border-b border-border bg-cream/60 p-4 sm:flex-row">
          <Input name="q" defaultValue={search} aria-label="Search enquiries" placeholder="Search name, phone, email, event..." className="sm:max-w-sm" />
          <select name="status" defaultValue={statusFilter} aria-label="Filter by status" className="h-10 rounded-xl border border-border bg-white px-3 text-sm">
            <option value="">All statuses</option>
            {statuses.map((status) => <option key={status} value={status}>{status}</option>)}
          </select>
          <Button type="submit" variant="outline">Search / filter</Button>
        </form>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader><TableRow><TableHead>Customer / event</TableHead><TableHead>Date & guests</TableHead><TableHead>Budget</TableHead><TableHead>Status</TableHead><TableHead>Customer record</TableHead><TableHead><span className="sr-only">Actions</span></TableHead></TableRow></TableHeader>
            <TableBody>
              {enquiries.length === 0 ? (
                <TableRow><TableCell colSpan={6} className="py-12 text-center text-text-light">No enquiries found.</TableCell></TableRow>
              ) : enquiries.map((enquiry) => (
                <TableRow key={enquiry.id}>
                  <TableCell>
                    <p className="font-semibold">{enquiry.customer_name}</p>
                    <p className="text-xs text-text-medium">{enquiry.event_type} · {enquiry.phone}</p>
                    {enquiry.email && <p className="text-xs text-text-light">{enquiry.email}</p>}
                    <details className="mt-2 max-w-sm text-xs"><summary className="cursor-pointer font-semibold text-primary">View message</summary><p className="mt-2 whitespace-pre-wrap text-text-medium">{enquiry.message}</p></details>
                  </TableCell>
                  <TableCell>{new Date(`${enquiry.event_date}T00:00:00`).toLocaleDateString()}<p className="text-xs text-text-light">{enquiry.guest_count.toLocaleString("en-IN")} guests</p></TableCell>
                  <TableCell>{enquiry.budget === null ? "Not provided" : `₹${Number(enquiry.budget).toLocaleString("en-IN")}`}</TableCell>
                  <TableCell>
                    <form action={updateEnquiryStatus} className="flex flex-col gap-2">
                      <input type="hidden" name="id" value={enquiry.id} />
                      <select name="status" defaultValue={enquiry.status} aria-label={`Status for ${enquiry.customer_name}`} className="rounded-lg border border-border bg-white px-2 py-2 text-xs">
                        {statuses.map((status) => <option key={status} value={status}>{status}</option>)}
                      </select>
                      <button type="submit" className="text-left text-xs font-semibold text-primary hover:underline">Save status</button>
                    </form>
                  </TableCell>
                  <TableCell>
                    {enquiry.customer_id ? (
                      <Link href={`/admin/customers/${enquiry.customer_id}`} className="text-sm font-semibold text-primary hover:underline">View customer <ArrowUpRight className="inline h-3 w-3" /></Link>
                    ) : <ConvertEnquiryButton enquiryId={enquiry.id} />}
                  </TableCell>
                  <TableCell>
                    <form action={softDeleteEnquiry} onSubmit={(event) => {
                      if (!window.confirm(`Archive the enquiry from ${enquiry.customer_name}?`)) event.preventDefault();
                    }}>
                      <input type="hidden" name="id" value={enquiry.id} />
                      <button type="submit" className="rounded-lg px-2 py-1 text-xs font-semibold text-red-700 hover:bg-red-50">Archive</button>
                    </form>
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
