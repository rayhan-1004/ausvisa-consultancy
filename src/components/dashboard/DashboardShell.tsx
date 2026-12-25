"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Calendar,
  CreditCard,
  FilePlus2,
  FileText,
  LayoutDashboard,
  Menu,
  User,
  X,
} from "lucide-react";
import { useLanguage } from "@/components/i18n/LanguageProvider";
import { LogoutButton } from "@/components/auth/LogoutButton";
import { NotificationBell } from "@/components/notifications/NotificationBell";

interface DashboardShellProps {
  userName: string;
  userEmail: string;
  children: React.ReactNode;
}

export function DashboardShell({
  userName,
  userEmail,
  children,
}: DashboardShellProps) {
  const { lang } = useLanguage();
  const pathname = usePathname();
  const [drawerOpen, setDrawerOpen] = React.useState(false);

  const navItems = [
    {
      href: "/dashboard",
      label: lang === "bn" ? "ওভারভিউ" : "Overview",
      icon: LayoutDashboard,
      active: pathname === "/dashboard",
    },
    {
      href: "/dashboard#applications",
      label: lang === "bn" ? "আমার আবেদনসমূহ" : "My Applications",
      icon: FileText,
      active: pathname.startsWith("/dashboard/applications"),
    },
    {
      href: "/apply",
      label: lang === "bn" ? "নতুন আবেদন" : "New Application",
      icon: FilePlus2,
      active: pathname.startsWith("/apply"),
    },
    {
      href: "/dashboard#appointments",
      label: lang === "bn" ? "আমার অ্যাপয়েন্টমেন্ট" : "My Appointments",
      icon: Calendar,
      active: false,
    },
    {
      href: "/dashboard/payments",
      label: lang === "bn" ? "আমার পেমেন্ট" : "My Payments",
      icon: CreditCard,
      active: pathname.startsWith("/dashboard/payments"),
    },
    {
      href: "/dashboard/profile",
      label: lang === "bn" ? "প্রোফাইল" : "Profile",
      icon: User,
      active: pathname === "/dashboard/profile",
    },
  ];

  return (
    <div className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 pb-24 sm:px-6 lg:px-8 lg:py-8">
      {/* Mobile top bar + collapsible drawer */}
      <div className="mb-5 rounded-lg border border-border-subtle bg-white p-3.5 lg:hidden">
        <div className="flex items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-navy-900">
              {userName}
            </p>
            <p className="truncate text-xs text-ink-600">{userEmail}</p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <NotificationBell />
            <button
              type="button"
              onClick={() => setDrawerOpen((prev) => !prev)}
              aria-expanded={drawerOpen}
              aria-label="Toggle dashboard menu"
              className="inline-flex h-9 items-center gap-1.5 rounded-md border border-border-subtle px-3 text-xs font-semibold text-navy-900 hover:bg-ivory-100 cursor-pointer"
            >
              {drawerOpen ? (
                <X className="h-4 w-4" aria-hidden="true" />
              ) : (
                <Menu className="h-4 w-4" aria-hidden="true" />
              )}
              <span>{lang === "bn" ? "মেনু" : "Menu"}</span>
            </button>
          </div>
        </div>

        {drawerOpen ? (
          <nav
            aria-label="Mobile Dashboard Navigation"
            className="mt-3 flex flex-col gap-1 border-t border-border-subtle pt-3"
          >
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setDrawerOpen(false)}
                  className={[
                    "flex items-center gap-2.5 rounded-md px-3 py-2 text-sm font-medium",
                    item.active
                      ? "bg-navy-900 text-white"
                      : "text-navy-900 hover:bg-ivory-100",
                  ].join(" ")}
                >
                  <Icon className="h-4 w-4 shrink-0 text-gold-500" aria-hidden="true" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
            <div className="pt-2">
              <LogoutButton variant="secondary" className="w-full" />
            </div>
          </nav>
        ) : null}
      </div>

      <div className="grid gap-8 lg:grid-cols-12">
        {/* Desktop Sidebar */}
        <aside className="hidden lg:col-span-3 lg:block">
          <div className="sticky top-24 rounded-lg border border-border-subtle bg-white p-5 shadow-xs">
            <div className="flex items-start justify-between gap-2 border-b border-border-subtle pb-4">
              <div className="min-w-0">
                <p className="text-xs font-semibold uppercase tracking-wider text-gold-600">
                  {lang === "bn" ? "ক্লায়েন্ট পোর্টাল" : "Client Portal"}
                </p>
                <p className="mt-1 truncate font-serif text-lg font-semibold text-navy-900">
                  {userName}
                </p>
                <p className="truncate text-xs text-ink-600">{userEmail}</p>
              </div>
              <NotificationBell />
            </div>

            <nav aria-label="Dashboard Navigation" className="mt-4 space-y-1">
              {navItems.map((item) => {
                const Icon = item.icon;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={[
                      "flex items-center gap-2.5 rounded-md px-3 py-2.5 text-sm font-medium transition-colors",
                      item.active
                        ? "bg-navy-900 text-white"
                        : "text-ink-700 hover:bg-ivory-100 hover:text-navy-900",
                    ].join(" ")}
                  >
                    <Icon
                      className={`h-4 w-4 shrink-0 ${
                        item.active ? "text-gold-400" : "text-gold-600"
                      }`}
                      aria-hidden="true"
                    />
                    <span>{item.label}</span>
                  </Link>
                );
              })}
            </nav>

            <div className="mt-6 border-t border-border-subtle pt-4">
              <LogoutButton variant="secondary" className="w-full" />
            </div>
          </div>
        </aside>

        {/* Main Content */}
        <div className="min-w-0 lg:col-span-9">{children}</div>
      </div>
    </div>
  );
}
