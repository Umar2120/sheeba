"use client";

import { useActionState } from "react";
import { Settings } from "lucide-react";
import { saveContactSettings } from "@/app/actions/settings";
import type { AdminActionState } from "@/app/actions/menu";
import AdminFeedback from "@/components/admin-feedback";
import type { ContactSettings } from "@/lib/site-settings";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

const initialState: AdminActionState = {};

export default function SettingsContent({ settings }: { settings: ContactSettings }) {
  const [state, action, pending] = useActionState(saveContactSettings, initialState);

  return (
    <div className="admin-content-page mx-auto max-w-4xl">
      <AdminFeedback error={state.error} success={state.success} />
      <header className="mb-7">
        <h1 className="flex items-center gap-3 text-3xl font-bold text-primary"><Settings className="h-7 w-7" />Business settings</h1>
        <p className="mt-1 text-text-medium">These public contact details are shown in the website footer.</p>
      </header>
      <section className="rounded-2xl border border-border bg-white p-5 shadow-sm sm:p-8">
        <h2 className="mb-5 font-display text-xl font-bold">Public contact details</h2>
        <form action={action} className="space-y-5">
          <div className="space-y-2"><label htmlFor="settings-address" className="text-sm font-semibold">Address</label><Input id="settings-address" name="address" required minLength={2} maxLength={200} defaultValue={settings.address} /></div>
          <div className="space-y-2"><label htmlFor="settings-city" className="text-sm font-semibold">City / area</label><Input id="settings-city" name="city" required minLength={2} maxLength={200} defaultValue={settings.city} /></div>
          <div className="space-y-2"><label htmlFor="settings-phone" className="text-sm font-semibold">Phone</label><Input id="settings-phone" name="phone" type="tel" required minLength={7} maxLength={24} defaultValue={settings.phone} /></div>
          <div className="space-y-2"><label htmlFor="settings-email" className="text-sm font-semibold">Email</label><Input id="settings-email" name="email" type="email" required maxLength={254} defaultValue={settings.email} /></div>
          <Button type="submit" disabled={pending}>{pending ? "Saving..." : "Save contact details"}</Button>
        </form>
      </section>
    </div>
  );
}
