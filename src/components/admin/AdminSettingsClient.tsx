"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2, Save } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/Card";

interface SettingsInitial {
  agencyName: string;
  tagline: string;
  phone: string;
  whatsappNumber: string;
  email: string;
  address: string;
  officeHours: string;
  facebookUrl: string;
  linkedinUrl: string;
  youtubeUrl: string;
  instagramUrl: string;
  bkashNumber: string;
  nagadNumber: string;
  bankDetails: string;
}

export function AdminSettingsClient({ initial }: { initial: SettingsInitial }) {
  const router = useRouter();
  const [form, setForm] = React.useState(initial);
  const [saving, setSaving] = React.useState(false);
  const [saved, setSaved] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSaving(true);
    setSaved(false);
    setError(null);
    try {
      const res = await fetch("/api/admin/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Unable to save settings.");
        return;
      }
      setSaved(true);
      router.refresh();
    } catch {
      setError("Network error while saving settings.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-2xl">Site Settings</CardTitle>
        <CardDescription>
          Changes saved here reflect immediately on the public header, footer,
          floating WhatsApp button, and contact page.
        </CardDescription>
      </CardHeader>
      <CardContent>
        {saved ? (
          <div className="mb-4 flex items-center gap-2 rounded-md border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-900">
            <CheckCircle2 className="h-4 w-4 text-emerald-700" />
            Site settings saved and published.
          </div>
        ) : null}
        {error ? (
          <div className="mb-4 rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
            {error}
          </div>
        ) : null}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              label="Agency Name *"
              required
              value={form.agencyName}
              onChange={(e) => setForm({ ...form, agencyName: e.target.value })}
            />
            <Input
              label="Tagline"
              value={form.tagline}
              onChange={(e) => setForm({ ...form, tagline: e.target.value })}
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              label="Phone Number *"
              required
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
            />
            <Input
              label="WhatsApp Number (digits only) *"
              required
              value={form.whatsappNumber}
              onChange={(e) =>
                setForm({ ...form, whatsappNumber: e.target.value })
              }
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              label="Email Address *"
              type="email"
              required
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
            />
            <Input
              label="Office Hours"
              value={form.officeHours}
              onChange={(e) => setForm({ ...form, officeHours: e.target.value })}
            />
          </div>

          <Input
            label="Office Address *"
            required
            value={form.address}
            onChange={(e) => setForm({ ...form, address: e.target.value })}
          />

          <div className="grid gap-4 border-t border-border-subtle pt-4 sm:grid-cols-2">
            <Input
              label="Facebook URL (Optional)"
              placeholder="https://facebook.com/..."
              value={form.facebookUrl}
              onChange={(e) => setForm({ ...form, facebookUrl: e.target.value })}
            />
            <Input
              label="LinkedIn URL (Optional)"
              placeholder="https://linkedin.com/company/..."
              value={form.linkedinUrl}
              onChange={(e) => setForm({ ...form, linkedinUrl: e.target.value })}
            />
            <Input
              label="YouTube URL (Optional)"
              placeholder="https://youtube.com/..."
              value={form.youtubeUrl}
              onChange={(e) => setForm({ ...form, youtubeUrl: e.target.value })}
            />
            <Input
              label="Instagram URL (Optional)"
              placeholder="https://instagram.com/..."
              value={form.instagramUrl}
              onChange={(e) =>
                setForm({ ...form, instagramUrl: e.target.value })
              }
            />
          </div>

          <div className="space-y-4 border-t border-border-subtle pt-4">
            <h3 className="font-serif text-base font-semibold text-navy-900">
              Manual Payment Accounts (Displayed to Clients)
            </h3>
            <div className="grid gap-4 sm:grid-cols-2">
              <Input
                label="bKash Number (mark DEMO if sample)"
                value={form.bkashNumber}
                onChange={(e) =>
                  setForm({ ...form, bkashNumber: e.target.value })
                }
              />
              <Input
                label="Nagad Number (mark DEMO if sample)"
                value={form.nagadNumber}
                onChange={(e) =>
                  setForm({ ...form, nagadNumber: e.target.value })
                }
              />
            </div>
            <Input
              label="Bank Account Details"
              value={form.bankDetails}
              onChange={(e) =>
                setForm({ ...form, bankDetails: e.target.value })
              }
            />
          </div>

          <Button type="submit" variant="primary" size="lg" disabled={saving}>
            <Save className="h-4 w-4" />
            {saving ? "Saving..." : "Save Site Settings"}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
