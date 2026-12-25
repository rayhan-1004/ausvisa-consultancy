"use client";

import * as React from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { KeyRound } from "lucide-react";
import { useLanguage } from "@/components/i18n/LanguageProvider";
import { Button, buttonClasses } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/Card";

function ResetPasswordInner() {
  const { lang } = useLanguage();
  const searchParams = useSearchParams();
  const token = searchParams.get("token") ?? "";

  const [password, setPassword] = React.useState("");
  const [confirm, setConfirm] = React.useState("");
  const [busy, setBusy] = React.useState(false);
  const [done, setDone] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);

    if (!token) {
      setError("Reset token is missing from this link.");
      return;
    }
    if (password.length < 8) {
      setError("Password must be at least 8 characters.");
      return;
    }
    if (password !== confirm) {
      setError("Passwords do not match.");
      return;
    }

    setBusy(true);
    try {
      const res = await fetch("/api/auth/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Unable to reset password.");
        return;
      }
      setDone(true);
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <Card className="w-full max-w-md">
      <CardHeader>
        <CardTitle className="text-2xl">
          {lang === "bn" ? "নতুন পাসওয়ার্ড সেট করুন" : "Set New Password"}
        </CardTitle>
        <CardDescription>
          {lang === "bn"
            ? "কমপক্ষে ৮ অক্ষরের একটি শক্তিশালী পাসওয়ার্ড দিন।"
            : "Choose a strong password of at least 8 characters."}
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {done ? (
          <div className="space-y-4">
            <div className="rounded-md border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-sm text-emerald-900">
              {lang === "bn"
                ? "আপনার পাসওয়ার্ড সফলভাবে পরিবর্তন হয়েছে। এখন লগইন করুন।"
                : "Your password has been updated. You can now sign in with your new password."}
            </div>
            <Link
              href="/login"
              className={buttonClasses({
                variant: "primary",
                size: "lg",
                className: "w-full",
              })}
            >
              {lang === "bn" ? "লগইন করুন" : "Sign In"}
            </Link>
          </div>
        ) : (
          <>
            {error ? (
              <div
                role="alert"
                className="rounded-md border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-800"
              >
                {error}
              </div>
            ) : null}
            <form onSubmit={handleSubmit} className="space-y-4">
              <Input
                label={lang === "bn" ? "নতুন পাসওয়ার্ড" : "New Password"}
                type="password"
                required
                minLength={8}
                autoComplete="new-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
              <Input
                label={lang === "bn" ? "পাসওয়ার্ড নিশ্চিত করুন" : "Confirm Password"}
                type="password"
                required
                minLength={8}
                autoComplete="new-password"
                value={confirm}
                onChange={(e) => setConfirm(e.target.value)}
              />
              <Button
                type="submit"
                variant="primary"
                size="lg"
                className="w-full"
                disabled={busy}
              >
                <KeyRound className="h-4 w-4" aria-hidden="true" />
                {busy
                  ? lang === "bn"
                    ? "আপডেট হচ্ছে..."
                    : "Updating..."
                  : lang === "bn"
                    ? "পাসওয়ার্ড পরিবর্তন করুন"
                    : "Update Password"}
              </Button>
            </form>
          </>
        )}
      </CardContent>
    </Card>
  );
}

export default function ResetPasswordPage() {
  return (
    <section className="flex flex-1 items-center justify-center bg-ivory-50 px-4 py-14 sm:px-6">
      <React.Suspense
        fallback={
          <div className="h-64 w-full max-w-md animate-pulse rounded-lg bg-ivory-100" />
        }
      >
        <ResetPasswordInner />
      </React.Suspense>
    </section>
  );
}
