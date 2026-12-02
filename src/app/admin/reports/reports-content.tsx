import Link from "next/link";
import { Download, FileText } from "lucide-react";

type ExportType = "customers" | "menu" | "enquiries" | "bookings";

const labels: Record<ExportType, { title: string; description: string }> = {
  customers: { title: "Customers", description: "Customer contact records and notes; passwords are never collected or exported." },
  menu: { title: "Menu", description: "Current item prices, portions, category, and publication/availability state." },
  enquiries: { title: "Enquiries", description: "Event requests, customer contact details, guest counts, and follow-up status." },
  bookings: { title: "Bookings", description: "Event, menu total, advance payment, and remaining balance." },
};

export default function ReportsContent({
  counts,
}: {
  counts: Record<ExportType, number>;
}) {
  return (
    <div className="admin-content-page mx-auto max-w-7xl">
      <header className="mb-8">
        <h1 className="flex items-center gap-3 text-3xl font-bold text-primary"><FileText className="h-7 w-7" />Reports & exports</h1>
        <p className="mt-1 text-text-medium">Export authorized business records as CSV files.</p>
      </header>
      <div className="grid gap-5 md:grid-cols-2">
        {(Object.keys(labels) as ExportType[]).map((type) => (
          <section key={type} className="rounded-2xl border border-border bg-white p-6 shadow-sm">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 className="font-display text-xl font-bold text-text-dark">{labels[type].title}</h2>
                <p className="mt-1 text-sm text-text-light">{counts[type].toLocaleString("en-IN")} active records</p>
              </div>
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10 text-primary"><Download className="h-5 w-5" /></span>
            </div>
            <p className="mt-4 min-h-12 text-sm leading-6 text-text-medium">{labels[type].description}</p>
            <Link
              href={`/admin/reports/export?type=${type}`}
              className="mt-5 inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-primary-dark"
            >
              <Download className="h-4 w-4" />
              Download CSV
            </Link>
          </section>
        ))}
      </div>
      <p className="mt-6 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm leading-6 text-amber-900">
        CSV downloads are private and require an administrator session. Spreadsheet formula-like values are escaped. Exports are limited to 10,000 rows per download.
      </p>
    </div>
  );
}
