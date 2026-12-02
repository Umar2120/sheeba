"use client";

import {
  ArrowUpRight,
  CalendarDays,
  ClipboardList,
  FileText,
  LayoutDashboard,
  LogOut,
  Settings,
  ShoppingBag,
  Sparkles,
  Tags,
  UserRound,
} from "lucide-react";
import { usePathname } from "next/navigation";
import Link from "next/link";
import { signOut } from "@/app/actions/auth";

const navigation = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard },
  { href: "/admin/customers", label: "Customers", icon: UserRound },
  { href: "/admin/enquiries", label: "Enquiries", icon: ClipboardList },
  { href: "/admin/bookings", label: "Bookings", icon: CalendarDays },
  { href: "/admin/planner", label: "Event planner", icon: CalendarDays },
  { href: "/admin/tasks", label: "Tasks & reminders", icon: ClipboardList },
  { href: "/admin/menu", label: "Menu", icon: ShoppingBag },
  { href: "/admin/categories", label: "Categories", icon: Tags },
  { href: "/admin/reports", label: "Reports", icon: FileText },
  { href: "/admin/settings", label: "Settings", icon: Settings },
];

const pageTitles: Record<string, string> = {
  "/admin": "Dashboard",
  "/admin/customers": "Customer management",
  "/admin/enquiries": "Enquiry management",
  "/admin/bookings": "Booking management",
  "/admin/planner": "Event planner",
  "/admin/tasks": "Tasks & reminders",
  "/admin/menu": "Menu management",
  "/admin/categories": "Category management",
  "/admin/reports": "Reports & analytics",
  "/admin/settings": "Business settings",
};

export default function AdminLayout({
  children,
  userName,
}: {
  children: React.ReactNode;
  userName: string;
}) {
  const pathname = usePathname();

  return (
    <div className="admin-shell min-h-screen lg:flex">
      <aside className="admin-sidebar flex w-full flex-col lg:sticky lg:top-0 lg:h-screen lg:w-72 lg:shrink-0">
        <Link href="/admin" className="admin-brand flex items-center gap-3 px-5 py-5 lg:px-7 lg:py-8">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-white/15 ring-1 ring-white/20">
            <Sparkles className="h-5 w-5 text-gold" />
          </span>
          <span>
            <span className="block font-display text-lg font-extrabold leading-tight text-white">
              Sheeba <span className="text-shimmer font-extrabold">Dastar Khwan</span>
            </span>
            <span className="mt-1 block text-xs tracking-[0.16em] text-white/60 uppercase">
              Admin workspace
            </span>
          </span>
        </Link>

        <div className="hidden px-7 pb-3 text-[11px] font-semibold tracking-[0.18em] text-white/45 uppercase lg:block">
          Workspace
        </div>
        <nav aria-label="Admin navigation" className="admin-nav flex gap-2 overflow-x-auto px-4 pb-4 lg:flex-1 lg:flex-col lg:overflow-visible lg:px-4">
          {navigation.map(({ href, label, icon: Icon }) => {
            const active =
              pathname === href ||
              (href !== "/admin" && pathname.startsWith(`${href}/`));
            return (
              <Link
                key={href}
                href={href}
                aria-current={active ? "page" : undefined}
                className={`admin-nav-link flex min-w-max items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition-all ${
                  active
                    ? "bg-white/15 text-white shadow-inner ring-1 ring-white/10"
                    : "text-white/70 hover:bg-white/10 hover:text-white"
                }`}
              >
                <Icon className="h-[18px] w-[18px]" />
                {label}
                {active && <ArrowUpRight className="ml-auto hidden h-4 w-4 text-gold lg:block" />}
              </Link>
            );
          })}
        </nav>

        <div className="hidden border-t border-white/10 px-7 py-5 lg:block">
          <p className="truncate text-sm font-medium text-white">{userName}</p>
          <p className="mt-1 text-xs text-white/50">Manage your event business</p>
        </div>
      </aside>

      <div className="min-w-0 flex-1">
        <header className="admin-topbar flex items-center justify-between gap-4 px-5 py-4 sm:px-8 sm:py-5">
          <div>
            <p className="text-xs font-semibold tracking-[0.16em] text-secondary uppercase">
              Sheeba Dastar Khwan
            </p>
            <h1 className="mt-1 font-display text-xl font-bold text-text-dark sm:text-2xl">
              {pageTitles[pathname] ??
                (pathname.startsWith("/admin/customers/")
                  ? "Customer history"
                  : "Admin workspace")}
            </h1>
          </div>
          <form action={signOut}>
            <button
              type="submit"
              className="inline-flex items-center gap-2 rounded-full border border-border bg-white px-4 py-2.5 text-sm font-semibold text-text-medium shadow-sm transition hover:border-primary/30 hover:text-primary"
            >
              <LogOut className="h-4 w-4" />
              <span className="hidden sm:inline">Sign out</span>
            </button>
          </form>
        </header>

        <main className="admin-main px-4 py-6 sm:px-8 sm:py-8">
          <div className="admin-content">{children}</div>
        </main>
      </div>
    </div>
  );
}
