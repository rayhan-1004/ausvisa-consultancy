"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowLeft, Mail } from "lucide-react";
import { useLanguage } from "@/components/i18n/LanguageProvider";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/Card";

export default function ForgotPasswordPage() {
  const { lang } = useLanguage();
  const [email, setEmail] = React.useState("");
  const [busy, setBusy] = React.useState(false);
  const [message, setMessage] = React.useState<string | null>(null);
  const [error, setError] = React.useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    setMessage(null);
    try {
      const res = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Unable to submit request.");
        return;
      }
      setMessage(
        lang === "bn"
          ? "আপনার ইমেইলটি সক্রিয় অ্যাকাউন্টের সাথে মিলে গেলে পাসওয়ার্ড রিসেট লিংক পাঠানো হয়েছে।"
          : data.message
      );
      setEmail("");
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="flex flex-1 items-center justify-center bg-ivory-50 px-4 py-14 sm:px-6">
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle className="text-2xl">
            {lang === "bn" ? "পাসওয়ার্ড ভুলে গেছেন?" : "Forgot Password"}
          </CardTitle>
          <CardDescription>
            {lang === "bn"
              ? "আপনার নিবন্ধিত ইমেইল লিখুন। আমরা এককালীন রিসেট লিংক তৈরি করব।"
              : "Enter your account email to request a single-use password reset link."}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {message ? (
            <div className="rounded-md border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-sm text-emerald-900">
              {message}
            </div>
          ) : null}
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
              label={lang === "bn" ? "ইমেইল ঠিকানা" : "Email Address"}
              type="email"
              required
              autoComplete="email"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
            <Button
              type="submit"
              variant="primary"
              size="lg"
              className="w-full"
              disabled={busy}
            >
              <Mail className="h-4 w-4" aria-hidden="true" />
              {busy
                ? lang === "bn"
                  ? "পাঠানো হচ্ছে..."
                  : "Sending..."
                : lang === "bn"
                  ? "রিসেট লিংক অনুরোধ করুন"
                  : "Request Reset Link"}
            </Button>
          </form>

          <div className="pt-2 text-center">
            <Link
              href="/login"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-navy-900 hover:text-gold-600"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              {lang === "bn" ? "লগইন পেজে ফিরে যান" : "Back to Sign In"}
            </Link>
          </div>
        </CardContent>
      </Card>
    </section>
  );
}
