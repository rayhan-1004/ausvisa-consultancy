"use client";

import * as React from "react";
import { CheckCircle2, Save } from "lucide-react";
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

interface ProfileInitialData {
  fullName: string;
  email: string;
  phone: string;
  address: string;
  dateOfBirth: string;
  passportNumber: string;
}

export function ProfileClient({ initial }: { initial: ProfileInitialData }) {
  const { lang } = useLanguage();
  const [fullName, setFullName] = React.useState(initial.fullName);
  const [phone, setPhone] = React.useState(initial.phone);
  const [address, setAddress] = React.useState(initial.address);
  const [dateOfBirth, setDateOfBirth] = React.useState(initial.dateOfBirth);
  const [passportNumber, setPassportNumber] = React.useState(
    initial.passportNumber
  );
  const [saving, setSaving] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [saved, setSaved] = React.useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setSaved(false);
    setSaving(true);

    try {
      const res = await fetch("/api/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName,
          phone,
          address,
          dateOfBirth,
          passportNumber,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Unable to update profile.");
        setSaving(false);
        return;
      }
      setSaved(true);
    } catch {
      setError("Network error while saving profile.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-2xl">
          {lang === "bn" ? "আমার প্রোফাইল" : "My Applicant Profile"}
        </CardTitle>
        <CardDescription>
          {lang === "bn"
            ? "আপনার ব্যক্তিগত ও পাসপোর্ট তথ্য হালনাগাদ রাখুন। ইমেইল পরিবর্তনযোগ্য নয়।"
            : "Keep your personal and passport details up to date. Your login email is read-only."}
        </CardDescription>
      </CardHeader>
      <CardContent>
        {saved ? (
          <div
            role="status"
            className="mb-4 flex items-center gap-2 rounded-md border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-900"
          >
            <CheckCircle2 className="h-4 w-4 text-emerald-700" />
            {lang === "bn"
              ? "প্রোফাইল সফলভাবে সংরক্ষিত হয়েছে।"
              : "Profile updated successfully."}
          </div>
        ) : null}

        {error ? (
          <div
            role="alert"
            className="mb-4 rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
          >
            {error}
          </div>
        ) : null}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              label={lang === "bn" ? "পূর্ণ নাম *" : "Full Name *"}
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
            />
            <Input
              label={lang === "bn" ? "ইমেইল (পরিবর্তনযোগ্য নয়)" : "Email (Read-Only)"}
              value={initial.email}
              disabled
              readOnly
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              label={lang === "bn" ? "মোবাইল নম্বর" : "Mobile Number"}
              type="tel"
              placeholder="01712345678"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
            />
            <Input
              label={lang === "bn" ? "জন্ম তারিখ" : "Date of Birth"}
              type="date"
              value={dateOfBirth}
              onChange={(e) => setDateOfBirth(e.target.value)}
            />
          </div>

          <Input
            label={lang === "bn" ? "পাসপোর্ট নম্বর" : "Passport Number"}
            placeholder="e.g. A12345678"
            value={passportNumber}
            onChange={(e) => setPassportNumber(e.target.value)}
          />

          <Input
            label={lang === "bn" ? "বর্তমান ঠিকানা" : "Address"}
            placeholder="House, Road, Area, City"
            value={address}
            onChange={(e) => setAddress(e.target.value)}
          />

          <Button type="submit" variant="primary" size="lg" disabled={saving}>
            <Save className="h-4 w-4" aria-hidden="true" />
            {saving
              ? lang === "bn"
                ? "সংরক্ষণ হচ্ছে..."
                : "Saving..."
              : lang === "bn"
                ? "প্রোফাইল সংরক্ষণ করুন"
                : "Save Profile"}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
