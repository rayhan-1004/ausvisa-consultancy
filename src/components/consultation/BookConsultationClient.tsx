"use client";

import * as React from "react";
import { trackConsultationBooked } from "@/lib/analytics";
import Link from "next/link";
import {
  Building2,
  Calendar,
  CheckCircle2,
  ClipboardList,
  Clock,
  Video,
} from "lucide-react";
import { siteSettings } from "@/config/site-settings";
import { useLanguage } from "@/components/i18n/LanguageProvider";
import {
  CONSULTATION_TIME_SLOTS,
  formatSlotLabel,
  type AvailableDateOption,
} from "@/lib/consultation-slots";
import { isValidBangladeshMobile } from "@/lib/points-calculator";
import { Badge } from "@/components/ui/Badge";
import { Button, buttonClasses } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/Card";

interface VisaOption {
  id: string;
  subclass: string;
  title: string;
  titleBn: string | null;
}

interface BookingConfirmation {
  id: string;
  bookingCode: string;
  bookingDate: string;
  timeSlot: string;
  type: "OFFICE_VISIT" | "ONLINE_CALL";
  status: string;
}

export function BookConsultationClient({
  visaOptions,
  availableDates,
  initialBookedSlots,
}: {
  visaOptions: VisaOption[];
  availableDates: AvailableDateOption[];
  initialBookedSlots: string[];
}) {
  const { lang } = useLanguage();
  const [type, setType] = React.useState<"OFFICE_VISIT" | "ONLINE_CALL">(
    "ONLINE_CALL"
  );
  const [visaTypeId, setVisaTypeId] = React.useState("");
  const [bookingDate, setBookingDate] = React.useState(
    availableDates[0]?.dateStr ?? ""
  );
  const [bookedSlots, setBookedSlots] =
    React.useState<string[]>(initialBookedSlots);
  const [loadingSlots, setLoadingSlots] = React.useState(false);
  const [timeSlot, setTimeSlot] = React.useState<string>("");
  const [fullName, setFullName] = React.useState("");
  const [phone, setPhone] = React.useState("");
  const [email, setEmail] = React.useState("");
  const [message, setMessage] = React.useState("");
  const [companyWebsite, setCompanyWebsite] = React.useState("");
  const [error, setError] = React.useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const [confirmation, setConfirmation] =
    React.useState<BookingConfirmation | null>(null);

  async function handleDateChange(nextDate: string) {
    setBookingDate(nextDate);
    setTimeSlot("");
    setError(null);
    setLoadingSlots(true);
    try {
      const res = await fetch(
        `/api/consultations?date=${encodeURIComponent(nextDate)}`
      );
      if (res.ok) {
        const data = await res.json();
        setBookedSlots(Array.isArray(data.bookedSlots) ? data.bookedSlots : []);
      }
    } catch {
      // Keep current state on network hiccup
    } finally {
      setLoadingSlots(false);
    }
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);

    if (!bookingDate) {
      setError(
        lang === "bn"
          ? "অনুগ্রহ করে একটি তারিখ নির্বাচন করুন।"
          : "Please select a consultation date."
      );
      return;
    }
    if (!timeSlot) {
      setError(
        lang === "bn"
          ? "অনুগ্রহ করে একটি সময় স্লট নির্বাচন করুন।"
          : "Please select an available time slot."
      );
      return;
    }
    if (!isValidBangladeshMobile(phone)) {
      setError(
        lang === "bn"
          ? "সঠিক বাংলাদেশি মোবাইল নম্বর দিন (যেমন 01712345678)।"
          : "Please enter a valid Bangladesh mobile number (e.g. 01712345678 or +8801712345678)."
      );
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await fetch("/api/consultations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type,
          visaTypeId,
          bookingDate,
          timeSlot,
          fullName,
          phone,
          email,
          message,
          companyWebsite,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Unable to book this slot.");
        // Refresh slots if conflict occurred
        if (res.status === 409) {
          handleDateChange(bookingDate);
        }
        setIsSubmitting(false);
        return;
      }

      trackConsultationBooked(type);
      setConfirmation(data.appointment);
    } catch {
      setError("Network error while booking. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  }

  const selectedDateObj = availableDates.find((d) => d.dateStr === bookingDate);

  return (
    <div className="w-full overflow-x-clip">
      {/* Header */}
      <section className="bg-navy-950 text-white">
        <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
          <p className="text-xs font-semibold uppercase tracking-widest text-gold-400">
            {lang === "bn" ? "অ্যাপয়েন্টমেন্ট বুকিং" : "Private Advisory Session"}
          </p>
          <h1 className="mt-2 font-serif text-3xl font-semibold tracking-tight sm:text-4xl">
            {lang === "bn"
              ? "অস্ট্রেলিয়ান ভিসা পরামর্শ বুক করুন"
              : "Book a Consultation"}
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-slate-300 sm:text-base">
            {lang === "bn"
              ? "অফিস ভিজিট অথবা অনলাইন কলের জন্য আপনার সুবিধাজনক তারিখ ও সময় (বাংলাদেশ সময়, শুক্রবার বন্ধ) নির্বাচন করুন।"
              : "Reserve a 30-minute office visit or online consultation within the next 14 days (Asia/Dhaka time; closed on Fridays)."}
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-5xl px-4 py-10 pb-24 sm:px-6 sm:py-14 lg:px-8">
        {confirmation ? (
          /* ================================================================
             CONFIRMATION SCREEN
          ================================================================= */
          <Card className="border-emerald-200" data-testid="booking-confirmation">
            <CardHeader className="border-b border-border-subtle bg-emerald-50/70">
              <div className="flex items-start gap-3">
                <CheckCircle2
                  className="mt-0.5 h-6 w-6 shrink-0 text-emerald-700"
                  aria-hidden="true"
                />
                <div>
                  <Badge variant="navy">
                    {lang === "bn" ? "বুকিং নিশ্চিত" : "Booking Confirmed"}
                  </Badge>
                  <CardTitle className="mt-2 text-2xl">
                    {lang === "bn"
                      ? "আপনার পরামর্শ স্লট সংরক্ষিত হয়েছে"
                      : "Your Consultation Is Scheduled"}
                  </CardTitle>
                  <CardDescription className="mt-1 text-emerald-950">
                    {lang === "bn"
                      ? "নিচের বুকিং কোডটি সংরক্ষণ করে রাখুন।"
                      : "Please save your booking reference code below."}
                  </CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-6 pt-6">
              <div className="grid gap-4 rounded-lg border border-border-subtle bg-ivory-50 p-4 sm:grid-cols-3">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-ink-600">
                    {lang === "bn" ? "বুকিং কোড" : "Booking Code"}
                  </p>
                  <p className="mt-1 font-mono text-base font-bold text-navy-900">
                    {confirmation.bookingCode}
                  </p>
                </div>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-ink-600">
                    {lang === "bn" ? "তারিখ ও সময় (ঢাকা)" : "Date & Time (Dhaka)"}
                  </p>
                  <p className="mt-1 text-sm font-semibold text-navy-900">
                    {confirmation.bookingDate} •{" "}
                    {formatSlotLabel(confirmation.timeSlot)} (BST)
                  </p>
                </div>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-ink-600">
                    {lang === "bn" ? "ধরন" : "Consultation Type"}
                  </p>
                  <p className="mt-1 text-sm font-semibold text-navy-900">
                    {confirmation.type === "OFFICE_VISIT"
                      ? lang === "bn"
                        ? "অফিস ভিজিট"
                        : "Office Visit"
                      : lang === "bn"
                        ? "অনলাইন কল"
                        : "Online Call"}
                  </p>
                </div>
              </div>

              <div className="rounded-lg border border-border-subtle p-5">
                <h2 className="flex items-center gap-2 font-serif text-lg font-semibold text-navy-900">
                  <ClipboardList
                    className="h-5 w-5 text-gold-600"
                    aria-hidden="true"
                  />
                  {lang === "bn"
                    ? "পরামর্শের সময় যা সাথে রাখবেন"
                    : "What to Prepare / Bring"}
                </h2>
                <ul className="mt-3 list-disc space-y-1.5 pl-5 text-sm text-ink-700">
                  <li>
                    {lang === "bn"
                      ? "পাসপোর্ট বা জাতীয় পরিচয়পত্রের কপি"
                      : "Copy of passport bio-page or National ID"}
                  </li>
                  <li>
                    {lang === "bn"
                      ? "সর্বশেষ শিক্ষাগত সনদ ও ট্রান্সক্রিপ্ট"
                      : "Recent academic transcripts and degree certificates"}
                  </li>
                  <li>
                    {lang === "bn"
                      ? "IELTS / PTE স্কোর রিপোর্ট (থাকলে)"
                      : "IELTS / PTE Academic score report (if taken)"}
                  </li>
                  <li>
                    {lang === "bn"
                      ? "হালনাগাদ সিভি ও চাকরির অভিজ্ঞতার সংক্ষিপ্ত তালিকা"
                      : "Updated CV and summary of skilled work history"}
                  </li>
                </ul>
                {confirmation.type === "OFFICE_VISIT" ? (
                  <p className="mt-4 text-xs text-ink-600">
                    <strong>{lang === "bn" ? "অফিস ঠিকানা:" : "Office:"}</strong>{" "}
                    {lang === "bn" ? siteSettings.addressBn : siteSettings.address}
                  </p>
                ) : null}
              </div>

              <div className="flex flex-col gap-3 sm:flex-row">
                <Link
                  href="/eligibility"
                  className={buttonClasses({ variant: "primary", size: "md" })}
                >
                  {lang === "bn" ? "যোগ্যতা যাচাই করুন" : "Check Eligibility"}
                </Link>
                <Link
                  href="/visas"
                  className={buttonClasses({ variant: "secondary", size: "md" })}
                >
                  {lang === "bn" ? "ভিসা ক্যাটাগরি দেখুন" : "Explore Visas"}
                </Link>
              </div>
            </CardContent>
          </Card>
        ) : (
          /* ================================================================
             BOOKING FORM
          ================================================================= */
          <form onSubmit={handleSubmit} className="grid gap-8 lg:grid-cols-12">
            <div className="space-y-6 lg:col-span-8">
              <Card>
                <CardHeader>
                  <CardTitle className="text-xl">
                    {lang === "bn"
                      ? "১. ধরন, তারিখ ও সময় নির্বাচন করুন"
                      : "1. Choose Type, Date & Time Slot"}
                  </CardTitle>
                  <CardDescription>
                    {lang === "bn"
                      ? "সকল সময় বাংলাদেশ সময় (Asia/Dhaka) অনুযায়ী। শুক্রবার অফিস বন্ধ।"
                      : "All slots are in Asia/Dhaka (BST). Fridays are closed."}
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-5">
                  {error ? (
                    <div
                      role="alert"
                      className="rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
                    >
                      {error}
                    </div>
                  ) : null}

                  {/* Consultation Type */}
                  <div className="grid grid-cols-2 gap-3">
                    <button
                      type="button"
                      onClick={() => setType("ONLINE_CALL")}
                      className={[
                        "flex items-center gap-2.5 rounded-lg border p-3.5 text-left transition-colors cursor-pointer",
                        type === "ONLINE_CALL"
                          ? "border-navy-900 bg-navy-900 text-white"
                          : "border-border-subtle bg-white text-navy-900 hover:border-gold-500",
                      ].join(" ")}
                    >
                      <Video
                        className="h-4 w-4 shrink-0 text-gold-400"
                        aria-hidden="true"
                      />
                      <span className="text-xs font-semibold sm:text-sm">
                        {lang === "bn" ? "অনলাইন কল" : "Online Call"}
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setType("OFFICE_VISIT")}
                      className={[
                        "flex items-center gap-2.5 rounded-lg border p-3.5 text-left transition-colors cursor-pointer",
                        type === "OFFICE_VISIT"
                          ? "border-navy-900 bg-navy-900 text-white"
                          : "border-border-subtle bg-white text-navy-900 hover:border-gold-500",
                      ].join(" ")}
                    >
                      <Building2
                        className="h-4 w-4 shrink-0 text-gold-400"
                        aria-hidden="true"
                      />
                      <span className="text-xs font-semibold sm:text-sm">
                        {lang === "bn" ? "অফিস ভিজিট" : "Office Visit"}
                      </span>
                    </button>
                  </div>

                  {/* Date & Visa Interest */}
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="space-y-1.5">
                      <label
                        htmlFor="bookingDate"
                        className="block text-sm font-medium text-navy-900"
                      >
                        {lang === "bn" ? "পছন্দের তারিখ *" : "Preferred Date *"}
                      </label>
                      <select
                        id="bookingDate"
                        value={bookingDate}
                        onChange={(e) => handleDateChange(e.target.value)}
                        className="block h-11 w-full rounded-md border border-border-subtle bg-white px-3 text-sm text-ink-900 focus:border-navy-900 focus:outline-none focus:ring-2 focus:ring-navy-900/20"
                      >
                        {availableDates.map((d) => (
                          <option key={d.dateStr} value={d.dateStr}>
                            {lang === "bn" ? d.displayBn : d.displayEn}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="space-y-1.5">
                      <label
                        htmlFor="consultVisaTypeId"
                        className="block text-sm font-medium text-navy-900"
                      >
                        {lang === "bn" ? "আগ্রহী ভিসা" : "Visa Interest"}
                      </label>
                      <select
                        id="consultVisaTypeId"
                        value={visaTypeId}
                        onChange={(e) => setVisaTypeId(e.target.value)}
                        className="block h-11 w-full rounded-md border border-border-subtle bg-white px-3 text-sm text-ink-900 focus:border-navy-900 focus:outline-none focus:ring-2 focus:ring-navy-900/20"
                      >
                        <option value="">
                          {lang === "bn"
                            ? "ভিসা নির্বাচন করুন (ঐচ্ছিক)"
                            : "Select visa pathway (optional)"}
                        </option>
                        {visaOptions.map((v) => (
                          <option key={v.id} value={v.id}>
                            {lang === "bn" && v.titleBn
                              ? v.titleBn
                              : `${v.title} (${v.subclass})`}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {/* Time Slots */}
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium text-navy-900">
                        {lang === "bn"
                          ? "সময় স্লট (Asia/Dhaka) *"
                          : "Available Time Slots (Asia/Dhaka) *"}
                      </span>
                      {loadingSlots ? (
                        <span className="text-xs text-ink-600">
                          {lang === "bn" ? "যাচাই হচ্ছে..." : "Checking slots..."}
                        </span>
                      ) : null}
                    </div>

                    <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
                      {CONSULTATION_TIME_SLOTS.map((slot) => {
                        const isBooked = bookedSlots.includes(slot);
                        const isSelected = timeSlot === slot;
                        return (
                          <button
                            key={slot}
                            type="button"
                            disabled={isBooked}
                            onClick={() => {
                              setTimeSlot(slot);
                              setError(null);
                            }}
                            className={[
                              "flex flex-col items-center justify-center rounded-md border px-3 py-2.5 text-xs font-semibold transition-colors sm:text-sm",
                              isBooked
                                ? "border-border-subtle bg-ivory-100 text-ink-600/60 line-through cursor-not-allowed"
                                : isSelected
                                  ? "border-navy-900 bg-navy-900 text-white cursor-pointer"
                                  : "border-border-subtle bg-white text-navy-900 hover:border-gold-500 cursor-pointer",
                            ].join(" ")}
                          >
                            <span>{formatSlotLabel(slot)}</span>
                            {isBooked ? (
                              <span className="mt-0.5 text-[10px] font-normal no-underline">
                                {lang === "bn" ? "বুকড" : "Unavailable"}
                              </span>
                            ) : null}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="text-xl">
                    {lang === "bn" ? "২. আপনার তথ্য" : "2. Your Contact Details"}
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {/* Honeypot */}
                  <div className="hidden" aria-hidden="true">
                    <label htmlFor="consult-companyWebsite">Company Website</label>
                    <input
                      id="consult-companyWebsite"
                      type="text"
                      tabIndex={-1}
                      autoComplete="off"
                      value={companyWebsite}
                      onChange={(e) => setCompanyWebsite(e.target.value)}
                    />
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <Input
                      label={lang === "bn" ? "পূর্ণ নাম *" : "Full Name *"}
                      required
                      placeholder="e.g. Mahmudul Hasan"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                    />
                    <Input
                      label={
                        lang === "bn"
                          ? "মোবাইল নম্বর (বাংলাদেশ) *"
                          : "Mobile Number (Bangladesh) *"
                      }
                      type="tel"
                      required
                      placeholder="01712345678 or +8801712345678"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                    />
                  </div>

                  <Input
                    label={lang === "bn" ? "ইমেইল *" : "Email Address *"}
                    type="email"
                    required
                    placeholder="you@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />

                  <div className="space-y-1.5">
                    <label
                      htmlFor="consultMessage"
                      className="block text-sm font-medium text-navy-900"
                    >
                      {lang === "bn"
                        ? "সংক্ষিপ্ত বার্তা (ঐচ্ছিক)"
                        : "Short Note (Optional)"}
                    </label>
                    <textarea
                      id="consultMessage"
                      rows={3}
                      placeholder={
                        lang === "bn"
                          ? "আপনার শিক্ষা, অভিজ্ঞতা বা প্রশ্ন সংক্ষেপে লিখুন..."
                          : "Briefly mention your target intake, occupation, or main question..."
                      }
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      className="block w-full rounded-md border border-border-subtle bg-white px-3.5 py-2.5 text-sm text-ink-900 placeholder:text-ink-600/60 focus:border-navy-900 focus:outline-none focus:ring-2 focus:ring-navy-900/20"
                    />
                  </div>

                  <Button
                    type="submit"
                    variant="gold"
                    size="lg"
                    disabled={isSubmitting}
                    className="w-full sm:w-auto"
                  >
                    <Calendar className="h-4 w-4" aria-hidden="true" />
                    {isSubmitting
                      ? lang === "bn"
                        ? "বুক করা হচ্ছে..."
                        : "Confirming Booking..."
                      : lang === "bn"
                        ? "বুকিং নিশ্চিত করুন"
                        : "Confirm Consultation Booking"}
                  </Button>
                </CardContent>
              </Card>
            </div>

            {/* Right Summary Card */}
            <aside className="lg:col-span-4">
              <div className="rounded-lg border border-gold-500/30 bg-navy-950 p-6 text-white shadow-sm lg:sticky lg:top-24">
                <h2 className="font-serif text-lg font-semibold text-white">
                  {lang === "bn" ? "বুকিং সারসংক্ষেপ" : "Booking Summary"}
                </h2>
                <div className="mt-4 space-y-3 text-sm text-slate-200">
                  <div className="flex items-center gap-2.5">
                    {type === "OFFICE_VISIT" ? (
                      <Building2 className="h-4 w-4 shrink-0 text-gold-400" />
                    ) : (
                      <Video className="h-4 w-4 shrink-0 text-gold-400" />
                    )}
                    <span>
                      {type === "OFFICE_VISIT"
                        ? lang === "bn"
                          ? "অফিস ভিজিট (৩০ মিনিট)"
                          : "Office Visit (30 mins)"
                        : lang === "bn"
                          ? "অনলাইন কল (৩০ মিনিট)"
                          : "Online Call (30 mins)"}
                    </span>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <Calendar className="h-4 w-4 shrink-0 text-gold-400" />
                    <span>
                      {selectedDateObj
                        ? lang === "bn"
                          ? selectedDateObj.displayBn
                          : selectedDateObj.displayEn
                        : "—"}
                    </span>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <Clock className="h-4 w-4 shrink-0 text-gold-400" />
                    <span>
                      {timeSlot
                        ? `${formatSlotLabel(timeSlot)} (Asia/Dhaka)`
                        : lang === "bn"
                          ? "সময় নির্বাচন করুন"
                          : "Select a time slot"}
                    </span>
                  </div>
                </div>
                <p className="mt-5 border-t border-white/10 pt-4 text-xs leading-relaxed text-slate-300">
                  {lang === "bn"
                    ? "অফিস ঠিকানা: " + siteSettings.addressBn
                    : "Office: " + siteSettings.address}
                </p>
              </div>
            </aside>
          </form>
        )}
      </section>
    </div>
  );
}
