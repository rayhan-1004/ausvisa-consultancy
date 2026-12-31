"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BarChart3,
  BookOpen,
  Calendar,
  ClipboardList,
  CreditCard,
  LayoutDashboard,
  Menu,
  Settings,
  UserPlus,
  Users,
  X,
} from "lucide-react";
import type { UserRole } from "@/lib/auth";
import { Badge } from "@/components/ui/Badge";
import { LogoutButton } from "@/components/auth/LogoutButton";
import { NotificationBell } from "@/components/notifications/NotificationBell";

interface AdminShellProps {
  userName: string;
  userEmail: string;
  role: UserRole;
  children: React.ReactNode;
}

export function AdminShell({
  userName,
  userEmail,
  role,
  children,
}: AdminShellProps) {
  // SUPER_ADMIN -> "Super admin"
  const roleLabel = role.charAt(0) + role.slice(1).toLowerCase().replace("_", " ");
  const pathname = usePathname();
  const [drawerOpen, setDrawerOpen] = React.useState(false);

  const allNav = [
    {
      href: "/admin",
      label: "Dashboard",
      icon: LayoutDashboard,
      roles: ["SUPER_ADMIN", "CONSULTANT", "STAFF"],
      exact: true,
    },
    {
      href: "/admin/applications",
      label: "Applications",
      icon: ClipboardList,
      roles: ["SUPER_ADMIN", "CONSULTANT"],
      exact: false,
    },
    {
      href: "/admin/payments",
      label: "Payments",
      icon: CreditCard,
      roles: ["SUPER_ADMIN", "CONSULTANT"],
      exact: false,
    },
    {
      href: "/admin/leads",
      label: "Leads CRM",
      icon: UserPlus,
      roles: ["SUPER_ADMIN", "CONSULTANT", "STAFF"],
      exact: false,
    },
    {
      href: "/admin/appointments",
      label: "Appointments",
      icon: Calendar,
      roles: ["SUPER_ADMIN", "CONSULTANT", "STAFF"],
      exact: false,
    },
    {
      href: "/admin/content",
      label: "Content",
      icon: BookOpen,
      roles: ["SUPER_ADMIN"],
      exact: false,
    },
    {
      href: "/admin/settings",
      label: "Site Settings",
      icon: Settings,
      roles: ["SUPER_ADMIN"],
      exact: false,
    },
    {
      href: "/admin/users",
      label: "Users",
      icon: Users,
      roles: ["SUPER_ADMIN"],
      exact: false,
    },
    {
      href: "/admin/reports",
      label: "Reports",
      icon: BarChart3,
      roles: ["SUPER_ADMIN"],
      exact: false,
    },
  ];

  const navItems = allNav.filter((item) => item.roles.includes(role));

  function isActive(href: string, exact: boolean) {
    if (exact) return pathname === href;
    return pathname === href || pathname.startsWith(`${href}/`);
  }

  return (
    <div className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 pb-24 sm:px-6 lg:px-8 lg:py-8">
      {/* Mobile top bar + drawer */}
      <div className="mb-5 rounded-lg border border-border-subtle bg-navy-950 p-3.5 text-white lg:hidden">
        <div className="flex items-center justify-between gap-2">
          <div className="min-w-0 flex-1">
            <Badge variant="gold" className="text-xs">
              {roleLabel}
            </Badge>
            <p className="mt-1 truncate text-sm font-semibold">{userName}</p>
            <p className="truncate text-xs text-slate-300">{userEmail}</p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <NotificationBell dark />
            <button
              type="button"
              onClick={() => setDrawerOpen((prev) => !prev)}
              aria-expanded={drawerOpen}
              aria-label="Toggle admin menu"
              className="inline-flex h-9 items-center gap-1.5 rounded-md border border-white/25 px-2.5 text-xs font-semibold text-white hover:bg-white/10 cursor-pointer"
            >
              {drawerOpen ? (
                <X className="h-4 w-4" aria-hidden="true" />
              ) : (
                <Menu className="h-4 w-4" aria-hidden="true" />
              )}
              <span>Menu</span>
            </button>
          </div>
        </div>

        {drawerOpen ? (
          <nav
            aria-label="Mobile Admin Navigation"
            className="mt-3 flex flex-col gap-1 border-t border-white/15 pt-3"
          >
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = isActive(item.href, item.exact);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setDrawerOpen(false)}
                  className={[
                    "flex items-center gap-2.5 rounded-md px-3 py-2 text-sm font-medium",
                    active
                      ? "bg-gold-500 text-navy-950 font-semibold"
                      : "text-slate-200 hover:bg-white/10",
                  ].join(" ")}
                >
                  <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
            <div className="pt-2">
              <LogoutButton variant="outlineDark" className="w-full" />
            </div>
          </nav>
        ) : null}
      </div>

      <div className="grid gap-8 lg:grid-cols-12">
        {/* Desktop Sidebar */}
        <aside className="hidden lg:col-span-3 lg:block">
          <div className="sticky top-24 rounded-lg border border-navy-800 bg-navy-950 p-5 text-white shadow-sm">
            <div className="flex items-start justify-between gap-2 border-b border-white/10 pb-4">
              <div className="min-w-0">
                <Badge variant="gold">{roleLabel}</Badge>
                <p className="mt-2 truncate font-serif text-lg font-semibold text-white">
                  {userName}
                </p>
                <p className="truncate text-xs text-slate-300">{userEmail}</p>
              </div>
              <NotificationBell dark />
            </div>

            <nav aria-label="Admin Navigation" className="mt-4 space-y-1">
              {navItems.map((item) => {
                const Icon = item.icon;
                const active = isActive(item.href, item.exact);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={[
                      "flex items-center gap-2.5 rounded-md px-3 py-2.5 text-sm font-medium transition-colors",
                      active
                        ? "bg-gold-500 text-navy-950 font-semibold"
                        : "text-slate-200 hover:bg-white/10 hover:text-white",
                    ].join(" ")}
                  >
                    <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>{item.label}</span>
                  </Link>
                );
              })}
            </nav>

            <div className="mt-6 border-t border-white/10 pt-4">
              <LogoutButton variant="outlineDark" className="w-full" />
            </div>
          </div>
        </aside>

        {/* Main Content */}
        <div className="min-w-0 lg:col-span-9">{children}</div>
      </div>
    </div>
  );
}
