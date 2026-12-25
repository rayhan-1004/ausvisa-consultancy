"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Bell, CheckCheck } from "lucide-react";
import { useLanguage } from "@/components/i18n/LanguageProvider";

interface NotifItem {
  id: string;
  type: string;
  title: string;
  titleBn: string | null;
  message: string;
  messageBn: string | null;
  linkUrl: string | null;
  isRead: boolean;
  createdAt: string;
}

export function NotificationBell({
  dark = false,
}: {
  dark?: boolean;
}) {
  const { lang } = useLanguage();
  const router = useRouter();
  const [open, setOpen] = React.useState(false);
  const [unreadCount, setUnreadCount] = React.useState(0);
  const [items, setItems] = React.useState<NotifItem[]>([]);
  const [loading, setLoading] = React.useState(false);
  const panelRef = React.useRef<HTMLDivElement | null>(null);

  const fetchNotifications = React.useCallback(async () => {
    try {
      const res = await fetch("/api/notifications", { cache: "no-store" });
      if (!res.ok) return;
      const data = await res.json();
      setUnreadCount(data.unreadCount ?? 0);
      setItems(Array.isArray(data.notifications) ? data.notifications : []);
    } catch {
      // Ignore transient poll errors
    }
  }, []);

  React.useEffect(() => {
    const initial = setTimeout(() => {
      void fetchNotifications();
    }, 0);
    const timer = setInterval(() => {
      void fetchNotifications();
    }, 30000);
    return () => {
      clearTimeout(initial);
      clearInterval(timer);
    };
  }, [fetchNotifications]);

  React.useEffect(() => {
    function handleOutside(e: MouseEvent) {
      if (panelRef.current && !panelRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    if (open) document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, [open]);

  async function markAllRead() {
    setLoading(true);
    try {
      const res = await fetch("/api/notifications", { method: "PATCH" });
      if (res.ok) {
        setUnreadCount(0);
        setItems((prev) => prev.map((n) => ({ ...n, isRead: true })));
      }
    } finally {
      setLoading(false);
    }
  }

  async function handleClickItem(item: NotifItem) {
    if (!item.isRead) {
      await fetch(`/api/notifications/${item.id}`, { method: "PATCH" }).catch(
        () => {}
      );
      setItems((prev) =>
        prev.map((n) => (n.id === item.id ? { ...n, isRead: true } : n))
      );
      setUnreadCount((c) => Math.max(0, c - 1));
    }
    setOpen(false);
    if (item.linkUrl) {
      router.push(item.linkUrl);
    }
  }

  return (
    <div ref={panelRef} className="relative">
      <button
        type="button"
        onClick={() => {
          setOpen((prev) => !prev);
          if (!open) fetchNotifications();
        }}
        aria-label="Notifications"
        aria-expanded={open}
        className={[
          "relative inline-flex h-9 w-9 items-center justify-center rounded-md border transition-colors cursor-pointer",
          dark
            ? "border-white/25 text-white hover:bg-white/10"
            : "border-border-subtle bg-white text-navy-900 hover:bg-ivory-100",
        ].join(" ")}
      >
        <Bell className="h-4 w-4" aria-hidden="true" />
        {unreadCount > 0 ? (
          <span
            data-testid="unread-badge"
            className="absolute -right-1.5 -top-1.5 z-10 flex h-5 min-w-5 items-center justify-center rounded-full bg-gold-500 px-1 text-[10px] font-bold leading-none text-navy-950 shadow-sm ring-2 ring-white"
          >
            {unreadCount > 99 ? "99+" : unreadCount}
          </span>
        ) : null}
      </button>

      {open ? (
        <div className="fixed inset-x-3 top-20 z-50 max-h-[75vh] overflow-hidden rounded-lg border border-border-subtle bg-white text-ink-900 shadow-xl sm:absolute sm:inset-x-auto sm:right-0 sm:top-11 sm:w-96">
          <div className="flex items-center justify-between border-b border-border-subtle px-4 py-3">
            <span className="text-sm font-semibold text-navy-900">
              {lang === "bn" ? "বিজ্ঞপ্তি" : "Notifications"}{" "}
              {unreadCount > 0 ? `(${unreadCount})` : ""}
            </span>
            {unreadCount > 0 ? (
              <button
                type="button"
                disabled={loading}
                onClick={markAllRead}
                className="inline-flex items-center gap-1 text-xs font-semibold text-gold-600 hover:text-navy-900 cursor-pointer"
              >
                <CheckCheck className="h-3.5 w-3.5" />
                {lang === "bn" ? "সব পঠিত করুন" : "Mark all read"}
              </button>
            ) : null}
          </div>

          <div className="max-h-80 overflow-y-auto divide-y divide-border-subtle">
            {items.length === 0 ? (
              <p className="p-6 text-center text-xs text-ink-600">
                {lang === "bn"
                  ? "কোনো নতুন বিজ্ঞপ্তি নেই।"
                  : "No notifications yet."}
              </p>
            ) : (
              items.map((n) => (
                <button
                  key={n.id}
                  type="button"
                  onClick={() => handleClickItem(n)}
                  className={[
                    "block w-full px-4 py-3 text-left transition-colors hover:bg-ivory-50 cursor-pointer",
                    !n.isRead ? "bg-gold-100/40" : "bg-white",
                  ].join(" ")}
                >
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-xs font-semibold text-navy-900">
                      {lang === "bn" && n.titleBn ? n.titleBn : n.title}
                    </p>
                    {!n.isRead ? (
                      <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-gold-500" />
                    ) : null}
                  </div>
                  <p className="mt-0.5 text-xs leading-relaxed text-ink-600">
                    {lang === "bn" && n.messageBn ? n.messageBn : n.message}
                  </p>
                  <p className="mt-1 text-[10px] text-ink-600/80">
                    {new Date(n.createdAt).toLocaleString("en-AU", {
                      month: "short",
                      day: "numeric",
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </p>
                </button>
              ))
            )}
          </div>
        </div>
      ) : null}
    </div>
  );
}
