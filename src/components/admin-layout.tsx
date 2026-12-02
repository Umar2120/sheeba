"use client";

import { useEffect, useSyncExternalStore } from "react";
import {
  ArrowUpRight,
  FileText,
  LayoutDashboard,
  LogOut,
  ShoppingBag,
  Sparkles,
  UserRound,
} from "lucide-react";
import { usePathname } from "next/navigation";
import Link from "next/link";

const navigation = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard },
  { href: "/admin/clients", label: "Clients", icon: UserRound },
  { href: "/admin/menu", label: "Menu", icon: ShoppingBag },
  { href: "/admin/reports", label: "Reports", icon: FileText },
];

const pageTitles: Record<string, string> = {
  "/admin": "Dashboard",
  "/admin/clients": "Client management",
  "/admin/menu": "Menu management",
  "/admin/reports": "Reports & analytics",
};

function subscribeToAdminAuth(onChange: () => void) {
  window.addEventListener("storage", onChange);
  return () => window.removeEventListener("storage", onChange);
}

function getAdminAuth() {
  return localStorage.getItem("sheeba-auth") === "admin";
}

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const isAuthenticated = useSyncExternalStore(
    subscribeToAdminAuth,
    getAdminAuth,
    () => null
  );

  useEffect(() => {
    if (isAuthenticated === false) {
      window.location.href = "/login";
    }
  }, [isAuthenticated]);

  const logout = () => {
    localStorage.removeItem("sheeba-auth");
    window.location.href = "/login";
  };

  if (isAuthenticated === null) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-cream">
        <div className="flex flex-col items-center gap-4 text-primary">
          <Sparkles className="h-8 w-8 animate-pulse" />
          <span className="text-sm font-medium">Preparing your workspace</span>
        </div>
      </div>
    );
  }

  if (isAuthenticated === false) {
    return null;
  }

  return (
    <div className="admin-shell min-h-screen lg:flex">
      <aside className="admin-sidebar flex w-full flex-col lg:sticky lg:top-0 lg:h-screen lg:w-72 lg:shrink-0">
        <Link href="/admin" className="admin-brand flex items-center gap-3 px-5 py-5 lg:px-7 lg:py-8">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-white/15 ring-1 ring-white/20">
            <Sparkles className="h-5 w-5 text-gold" />
          </span>
          <span>
            <span className="block font-display text-lg font-bold leading-tight text-white">
              Sheeba Dastar Khwan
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
            const active = pathname === href;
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
          <p className="text-sm font-medium text-white">Administrator</p>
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
              {pageTitles[pathname] ?? "Admin workspace"}
            </h1>
          </div>
          <button
            type="button"
            onClick={logout}
            className="inline-flex items-center gap-2 rounded-full border border-border bg-white px-4 py-2.5 text-sm font-semibold text-text-medium shadow-sm transition hover:border-primary/30 hover:text-primary"
          >
            <LogOut className="h-4 w-4" />
            <span className="hidden sm:inline">Sign out</span>
          </button>
        </header>

        <main className="admin-main px-4 py-6 sm:px-8 sm:py-8">
          <div className="admin-content">{children}</div>
        </main>
      </div>
    </div>
  );
}
