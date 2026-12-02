"use client";

import { useActionState } from "react";
import { submitPublicEnquiry, type EnquiryFormState } from "@/app/actions/enquiries";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

const initialState: EnquiryFormState = {};

export default function EnquiryForm() {
  const [state, action, pending] = useActionState(submitPublicEnquiry, initialState);

  return (
    <form action={action} className="space-y-5">
      {state.error && (
        <p role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
          {state.error}
        </p>
      )}
      {state.success && (
        <p role="status" className="rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-800">
          {state.success}
        </p>
      )}
      <div className="absolute -left-[10000px] top-auto h-px w-px overflow-hidden" aria-hidden="true">
        <label htmlFor="website">Leave this field empty</label>
        <input id="website" name="website" type="text" tabIndex={-1} autoComplete="off" />
      </div>
      <div className="grid gap-5 sm:grid-cols-2">
        <div className="space-y-2">
          <label htmlFor="customerName" className="text-sm font-semibold text-text-dark">Your name</label>
          <Input id="customerName" name="customerName" required minLength={2} maxLength={160} autoComplete="name" />
        </div>
        <div className="space-y-2">
          <label htmlFor="phone" className="text-sm font-semibold text-text-dark">Phone number</label>
          <Input id="phone" name="phone" type="tel" required minLength={7} maxLength={24} autoComplete="tel" />
        </div>
        <div className="space-y-2">
          <label htmlFor="email" className="text-sm font-semibold text-text-dark">Email (optional)</label>
          <Input id="email" name="email" type="email" maxLength={254} autoComplete="email" />
        </div>
        <div className="space-y-2">
          <label htmlFor="eventType" className="text-sm font-semibold text-text-dark">Event type</label>
          <Input id="eventType" name="eventType" required minLength={2} maxLength={120} placeholder="Wedding, family event..." />
        </div>
        <div className="space-y-2">
          <label htmlFor="eventDate" className="text-sm font-semibold text-text-dark">Event date</label>
          <Input id="eventDate" name="eventDate" type="date" required min={new Date().toISOString().slice(0, 10)} />
        </div>
        <div className="space-y-2">
          <label htmlFor="guestCount" className="text-sm font-semibold text-text-dark">Estimated guests</label>
          <Input id="guestCount" name="guestCount" type="number" min={1} max={50000} step={1} required />
        </div>
        <div className="space-y-2 sm:col-span-2">
          <label htmlFor="budget" className="text-sm font-semibold text-text-dark">Estimated budget in INR (optional)</label>
          <Input id="budget" name="budget" type="number" min={0} max={9999999999} step="0.01" />
        </div>
        <div className="space-y-2 sm:col-span-2">
          <label htmlFor="message" className="text-sm font-semibold text-text-dark">Tell us about your event</label>
          <textarea
            id="message"
            name="message"
            required
            minLength={10}
            maxLength={5000}
            rows={5}
            className="w-full rounded-xl border border-border bg-white px-4 py-3 text-sm text-text-dark placeholder:text-text-light/70 focus:outline-none focus:ring-2 focus:ring-gold/50"
          />
        </div>
      </div>
      <Button type="submit" disabled={pending} className="w-full py-3 sm:w-auto">
        {pending ? "Sending enquiry..." : "Send enquiry"}
      </Button>
      <p className="text-xs leading-5 text-text-light">
        For abuse prevention, a phone number can submit up to three enquiries per day.
      </p>
    </form>
  );
}
