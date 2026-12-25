"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, UserPlus } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";

export function RegisterForm() {
  const router = useRouter();
  const [fullName, setFullName] = React.useState("");
  const [email, setEmail] = React.useState("");
  const [phone, setPhone] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [error, setError] = React.useState<string | null>(null);
  const [isLoading, setIsLoading] = React.useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setIsLoading(true);

    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ fullName, email, phone, password }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Unable to create account.");
        setIsLoading(false);
        return;
      }

      router.push(data.redirectTo || "/dashboard");
      router.refresh();
    } catch {
      setError("Network error while creating account. Please try again.");
      setIsLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {error ? (
        <div
          role="alert"
          className="rounded-md border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-800"
        >
          {error}
        </div>
      ) : null}

      <Input
        label="Full Name"
        type="text"
        name="fullName"
        autoComplete="name"
        placeholder="e.g. Mahmudul Hasan"
        required
        value={fullName}
        onChange={(e) => setFullName(e.target.value)}
      />

      <Input
        label="Email Address"
        type="email"
        name="email"
        autoComplete="email"
        placeholder="you@example.com"
        required
        value={email}
        onChange={(e) => setEmail(e.target.value)}
      />

      <Input
        label="Phone / WhatsApp Number (Optional)"
        type="tel"
        name="phone"
        autoComplete="tel"
        placeholder="+880 17XX-XXXXXX"
        value={phone}
        onChange={(e) => setPhone(e.target.value)}
      />

      <Input
        label="Password"
        type="password"
        name="password"
        autoComplete="new-password"
        placeholder="Minimum 8 characters"
        helperText="Use at least 8 characters with letters and numbers."
        required
        minLength={8}
        value={password}
        onChange={(e) => setPassword(e.target.value)}
      />

      <Button
        type="submit"
        variant="primary"
        size="lg"
        className="w-full"
        disabled={isLoading}
      >
        <UserPlus className="h-4 w-4" aria-hidden="true" />
        {isLoading ? "Creating account..." : "Create Client Account"}
        {!isLoading ? <ArrowRight className="h-4 w-4" aria-hidden="true" /> : null}
      </Button>

      <p className="pt-2 text-center text-sm text-ink-600">
        Already have an account?{" "}
        <Link
          href="/login"
          className="font-semibold text-navy-900 underline decoration-gold-500 underline-offset-4 hover:text-gold-600"
        >
          Sign in
        </Link>
      </p>
    </form>
  );
}
