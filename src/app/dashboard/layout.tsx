"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  Inbox,
  Briefcase,
  Users,
  KeyRound,
  MonitorSmartphone,
  ShieldCheck,
  LogOut,
  Menu,
  X,
  ArrowUpRight,
  Loader2,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";

interface NavItem {
  label: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
  requiredPermission?: string;
  superAdminOnly?: boolean;
}

const PORTAL_NAV_ITEMS: NavItem[] = [
  {
    label: "Command Overview",
    href: "/dashboard",
    icon: LayoutDashboard,
  },
  {
    label: "Leads Pipeline",
    href: "/dashboard/leads",
    icon: Inbox,
  },
  {
    label: "Cases & Managers",
    href: "/dashboard/cases",
    icon: Briefcase,
  },
  {
    label: "Users & RBAC",
    href: "/dashboard/users",
    icon: Users,
    requiredPermission: "users:read",
  },
  {
    label: "Password Resets",
    href: "/dashboard/password-resets",
    icon: KeyRound,
    superAdminOnly: true,
  },
  {
    label: "Active Sessions",
    href: "/dashboard/sessions",
    icon: MonitorSmartphone,
    superAdminOnly: true,
  },
  {
    label: "Audit Ledger",
    href: "/dashboard/audit-logs",
    icon: ShieldCheck,
    superAdminOnly: true,
  },
];

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, isAuthenticated, isLoading, logout, hasPermission } = useAuth();
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);

  // Secondary client guard: if FastAPI rejects the HttpOnly cookie, bounce to /login
  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      router.replace(`/login?redirect=${encodeURIComponent(pathname || "/dashboard")}`);
    }
  }, [isLoading, isAuthenticated, pathname, router]);

  if (isLoading || !isAuthenticated || !user) {
    return (
      <div className="flex min-h-screen w-full flex-col items-center justify-center bg-iidrc-navy text-iidrc-ivory">
        <Loader2 className="h-8 w-8 animate-spin text-iidrc-gold" />
        <p className="mt-4 text-xs font-bold uppercase tracking-[0.2em] text-iidrc-gold">
          Verifying Secretariat Session...
        </p>
      </div>
    );
  }

  const visibleNavItems = PORTAL_NAV_ITEMS.filter((item) => {
    if (item.superAdminOnly) return user.role === "SUPERADMIN";
    if (item.requiredPermission) return hasPermission(item.requiredPermission);
    return true;
  });

  const renderNavLinks = (onNavigate?: () => void) => (
    <nav aria-label="Portal Navigation" className="space-y-1.5">
      {visibleNavItems.map((item) => {
        const Icon = item.icon;
        const isActive =
          item.href === "/dashboard"
            ? pathname === "/dashboard"
            : pathname?.startsWith(item.href);

        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={onNavigate}
            className={`group flex items-center justify-between rounded-xl px-3.5 py-3 text-sm font-semibold transition-all duration-200 ${
              isActive
                ? "border border-iidrc-gold/60 bg-iidrc-gold text-iidrc-navy shadow-md"
                : "text-iidrc-ivory/80 hover:bg-iidrc-ivory/[0.07] hover:text-iidrc-ivory"
            }`}
          >
            <span className="flex items-center gap-3">
              <Icon
                className={`h-4 w-4 ${
                  isActive
                    ? "text-iidrc-navy"
                    : "text-iidrc-gold transition-transform group-hover:scale-110"
                }`}
              />
              <span>{item.label}</span>
            </span>
          </Link>
        );
      })}
    </nav>
  );

  return (
    <div className="flex min-h-screen w-full bg-iidrc-ivory text-iidrc-navy">
      {/* =========================================================
          DESKTOP IMPERIAL MIDNIGHT NAVY SIDEBAR
         ========================================================= */}
      <aside className="surface-navy hidden w-72 shrink-0 flex-col justify-between border-r border-iidrc-gold/40 bg-iidrc-navy p-5 text-iidrc-ivory lg:flex">
        <div>
          {/* Institutional Logo */}
          <div className="flex items-center gap-3 border-b border-iidrc-gold/25 pb-5">
            <Image
              src="/images/IIDRC_logo.png"
              alt="IIDRC Logo"
              width={112}
              height={40}
              className="h-9 w-auto object-contain"
            />
            <div className="border-l border-iidrc-gold/50 pl-3">
              <span className="block font-serif text-sm font-bold tracking-[0.18em] text-iidrc-gold">
                ODR CORE
              </span>
              <span className="block text-[10px] font-semibold uppercase tracking-[0.14em] text-iidrc-ivory/70">
                Back-Office
              </span>
            </div>
          </div>

          {/* Active Staff Identity Card */}
          <div className="mt-5 rounded-xl border border-iidrc-gold/40 bg-iidrc-ivory/[0.05] p-3.5">
            <div className="flex items-center justify-between">
              <span className="rounded bg-iidrc-gold/20 px-2 py-0.5 font-mono text-xs font-bold text-iidrc-gold">
                {user.user_id}
              </span>
              <span className="text-[10px] font-bold uppercase tracking-wider text-iidrc-ivory/70">
                {user.role.replace("_", " ")}
              </span>
            </div>
            <p className="mt-2 truncate font-serif text-sm font-bold text-iidrc-ivory">
              {user.full_name}
            </p>
            <p className="truncate text-xs text-iidrc-ivory/65">{user.email}</p>
          </div>

          {/* Primary Navigation */}
          <div className="mt-6">{renderNavLinks()}</div>
        </div>

        {/* Bottom Actions */}
        <div className="space-y-2 border-t border-iidrc-gold/25 pt-4">
          <Link
            href="/"
            className="flex items-center justify-between rounded-lg border border-iidrc-gold/30 px-3.5 py-2.5 text-xs font-semibold text-iidrc-ivory/80 transition-colors hover:border-iidrc-gold hover:text-iidrc-gold"
          >
            <span>Public Website</span>
            <ArrowUpRight className="h-3.5 w-3.5 text-iidrc-gold" />
          </Link>

          <button
            type="button"
            onClick={() => logout()}
            className="flex w-full items-center gap-2.5 rounded-lg border border-iidrc-gold/45 bg-iidrc-gold/10 px-3.5 py-2.5 text-xs font-bold text-iidrc-gold transition-colors hover:bg-iidrc-gold hover:text-iidrc-navy"
          >
            <LogOut className="h-4 w-4" />
            <span>Sign Out Securely</span>
          </button>
        </div>
      </aside>

      {/* =========================================================
          MAIN WORKSPACE COLUMN
         ========================================================= */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top Utility Header */}
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-iidrc-gold/40 bg-iidrc-ivory/90 px-4 backdrop-blur-md sm:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileDrawerOpen(true)}
              aria-label="Open workspace menu"
              className="flex h-10 w-10 items-center justify-center rounded-lg border border-iidrc-gold/50 bg-iidrc-navy text-iidrc-gold lg:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>

            <div>
              <span className="block text-[10px] font-bold uppercase tracking-[0.18em] text-iidrc-gold">
                Institutional &amp; Industrial Dispute Resolution Centre
              </span>
              <span className="font-serif text-sm font-bold text-iidrc-navy sm:text-base">
                Secretariat Operations Console
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <span className="hidden rounded-full border border-iidrc-gold/50 bg-iidrc-navy px-3 py-1 font-mono text-xs font-bold text-iidrc-gold sm:inline-block">
              {user.user_id} • {user.role}
            </span>
            <button
              type="button"
              onClick={() => logout()}
              className="inline-flex items-center gap-1.5 rounded-lg border border-iidrc-navy/25 bg-iidrc-ivory px-3 py-1.5 text-xs font-bold text-iidrc-navy transition-colors hover:border-iidrc-gold hover:bg-iidrc-navy hover:text-iidrc-ivory"
            >
              <LogOut className="h-3.5 w-3.5 text-iidrc-gold" />
              <span>Logout</span>
            </button>
          </div>
        </header>

        {/* Page Canvas */}
        <main className="flex-1 p-5 sm:p-8">{children}</main>
      </div>

      {/* =========================================================
          MOBILE NAVIGATION DRAWER
         ========================================================= */}
      {mobileDrawerOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            onClick={() => setMobileDrawerOpen(false)}
            className="fixed inset-0 bg-iidrc-navy/60 backdrop-blur-sm"
          />
          <div className="surface-navy relative z-10 flex w-72 flex-col justify-between bg-iidrc-navy p-5 text-iidrc-ivory">
            <div>
              <div className="flex items-center justify-between border-b border-iidrc-gold/25 pb-4">
                <span className="font-serif text-base font-bold text-iidrc-gold">
                  IIDRC ODR Console
                </span>
                <button
                  type="button"
                  onClick={() => setMobileDrawerOpen(false)}
                  className="rounded-lg border border-iidrc-gold/40 p-1.5 text-iidrc-gold"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <div className="mt-5">
                {renderNavLinks(() => setMobileDrawerOpen(false))}
              </div>
            </div>

            <button
              type="button"
              onClick={() => logout()}
              className="flex w-full items-center justify-center gap-2 rounded-lg bg-iidrc-gold px-4 py-3 text-xs font-bold text-iidrc-navy"
            >
              <LogOut className="h-4 w-4" />
              <span>Sign Out Securely</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}