"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { KeyRound, UserPlus } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/Card";

interface AdminUserRow {
  id: string;
  fullName: string;
  email: string;
  phone: string | null;
  role: string;
  isActive: boolean;
  createdAt: string;
}

export function AdminUsersClient({ users }: { users: AdminUserRow[] }) {
  const router = useRouter();
  const [fullName, setFullName] = React.useState("");
  const [email, setEmail] = React.useState("");
  const [phone, setPhone] = React.useState("");
  const [role, setRole] = React.useState<"CONSULTANT" | "STAFF">("CONSULTANT");
  const [password, setPassword] = React.useState("");
  const [resetUserId, setResetUserId] = React.useState<string | null>(null);
  const [resetPasswordVal, setResetPasswordVal] = React.useState("");
  const [busy, setBusy] = React.useState(false);
  const [msg, setMsg] = React.useState<string | null>(null);
  const [err, setErr] = React.useState<string | null>(null);

  async function handleCreate(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    setMsg(null);
    setErr(null);
    try {
      const res = await fetch("/api/admin/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ fullName, email, phone, role, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErr(data.error || "Unable to create user.");
        return;
      }
      setMsg(`Created ${role} account for ${email}.`);
      setFullName("");
      setEmail("");
      setPhone("");
      setPassword("");
      router.refresh();
    } finally {
      setBusy(false);
    }
  }

  async function toggleActive(user: AdminUserRow) {
    setBusy(true);
    setMsg(null);
    setErr(null);
    try {
      const res = await fetch(`/api/admin/users/${user.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isActive: !user.isActive }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErr(data.error || "Unable to update user.");
        return;
      }
      setMsg(
        `${user.fullName} is now ${!user.isActive ? "Active" : "Deactivated"}.`
      );
      router.refresh();
    } finally {
      setBusy(false);
    }
  }

  async function handleAdminResetPassword(user: AdminUserRow) {
    if (resetPasswordVal.length < 8) {
      setErr("New password must be at least 8 characters.");
      return;
    }
    setBusy(true);
    setMsg(null);
    setErr(null);
    try {
      const res = await fetch(`/api/admin/users/${user.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ newPassword: resetPasswordVal }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErr(data.error || "Unable to reset password.");
        return;
      }
      setMsg(`Password reset successfully for ${user.email}.`);
      setResetUserId(null);
      setResetPasswordVal("");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-2xl font-semibold text-navy-900 sm:text-3xl">
          User Management
        </h1>
        <p className="mt-1 text-sm text-ink-600">
          Create Consultant and Staff accounts, or activate/deactivate access.
        </p>
      </div>

      {msg ? (
        <div className="rounded-md border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-sm text-emerald-900">
          {msg}
        </div>
      ) : null}
      {err ? (
        <div
          role="alert"
          className="rounded-md border border-red-200 bg-red-50 px-4 py-2.5 text-sm text-red-800"
        >
          {err}
        </div>
      ) : null}

      {/* Create Form */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Create Consultant / Staff Account</CardTitle>
          <CardDescription>
            Deactivated accounts are immediately blocked from signing in.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleCreate} className="grid gap-4 sm:grid-cols-2">
            <Input
              label="Full Name *"
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
            />
            <Input
              label="Email *"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
            <Input
              label="Phone (Optional)"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
            />
            <div className="space-y-1.5">
              <label
                htmlFor="new-user-role"
                className="block text-sm font-medium text-navy-900"
              >
                Role *
              </label>
              <select
                id="new-user-role"
                value={role}
                onChange={(e) =>
                  setRole(e.target.value as "CONSULTANT" | "STAFF")
                }
                className="block h-11 w-full rounded-md border border-border-subtle bg-white px-3 text-sm"
              >
                <option value="CONSULTANT">CONSULTANT</option>
                <option value="STAFF">STAFF</option>
              </select>
            </div>
            <Input
              label="Temporary Password (min 8 chars) *"
              type="password"
              required
              minLength={8}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
            <div className="flex items-end">
              <Button
                type="submit"
                variant="primary"
                size="lg"
                disabled={busy}
                className="w-full sm:w-auto"
              >
                <UserPlus className="h-4 w-4" /> Create Account
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      {/* Users List */}
      <div className="space-y-3">
        {users.map((u) => (
          <Card
            key={u.id}
            className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between"
          >
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <p className="text-sm font-semibold text-navy-900">
                  {u.fullName}
                </p>
                <Badge variant={u.role === "SUPER_ADMIN" ? "navy" : "gold"}>
                  {u.role}
                </Badge>
                <Badge variant={u.isActive ? "neutral" : "demo"}>
                  {u.isActive ? "Active" : "Deactivated"}
                </Badge>
              </div>
              <p className="mt-0.5 text-xs text-ink-600 break-all">
                {u.email} {u.phone ? `• ${u.phone}` : ""}
              </p>
            </div>

            <div className="flex flex-col gap-2 sm:items-end">
              <div className="flex flex-wrap gap-2">
                <Button
                  variant="secondary"
                  size="sm"
                  disabled={busy}
                  onClick={() => {
                    setResetUserId(resetUserId === u.id ? null : u.id);
                    setResetPasswordVal("");
                  }}
                >
                  <KeyRound className="h-3.5 w-3.5" /> Reset Password
                </Button>
                <Button
                  variant="secondary"
                  size="sm"
                  disabled={busy}
                  onClick={() => toggleActive(u)}
                >
                  {u.isActive ? "Deactivate" : "Activate"}
                </Button>
              </div>
              {resetUserId === u.id ? (
                <div className="flex flex-wrap items-center gap-2 pt-1">
                  <input
                    type="password"
                    minLength={8}
                    placeholder="New password (min 8)"
                    aria-label={`New password for ${u.fullName}`}
                    value={resetPasswordVal}
                    onChange={(e) => setResetPasswordVal(e.target.value)}
                    className="h-9 rounded-md border border-border-subtle bg-white px-2.5 text-xs"
                  />
                  <Button
                    variant="primary"
                    size="sm"
                    disabled={busy}
                    onClick={() => handleAdminResetPassword(u)}
                  >
                    Save
                  </Button>
                </div>
              ) : null}
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
