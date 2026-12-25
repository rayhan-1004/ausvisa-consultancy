"use client";

import * as React from "react";
import { trackLeadSubmit } from "@/lib/analytics";
import {
  CheckCircle2,
  Clock,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Send,
} from "lucide-react";
import { useSiteSettings } from "@/components/settings/SiteSettingsProvider";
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

interface VisaOption {
  id: string;
  subclass: string;
  title: string;
  titleBn: string | null;
}

export function ContactClient({ visaOptions }: { visaOptions: VisaOption[] }) {
  const siteSettings = useSiteSettings();
  const { lang } = useLanguage();
  const [fullName, setFullName] = React.useState("");
  const [phone, setPhone] = React.useState("");
  const [email, setEmail] = React.useState("");
  const [visaTypeId, setVisaTypeId] = React.useState("");
  const [message, setMessage] = React.useState("");
  const [companyWebsite, setCompanyWebsite] = React.useState(""); // honeypot
  const [error, setError] = React.useState<string | null>(null);
  const [success, setSuccess] = React.useState(false);
  const [isSubmitting, setIsSubmitting] = React.useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setSuccess(false);
    setIsSubmitting(true);

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName,
          phone,
          email,
          visaTypeId,
          message,
          companyWebsite,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Unable to submit your inquiry.");
        setIsSubmitting(false);
        return;
      }

      trackLeadSubmit("contact_form");
      setSuccess(true);
      setFullName("");
      setPhone("");
      setEmail("");
      setVisaTypeId("");
      setMessage("");
      setCompanyWebsite("");
    } catch {
      setError("Network error while submitting. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="w-full overflow-x-clip">
      {/* Header */}
      <section className="bg-navy-950 text-white">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
          <p className="text-xs font-semibold uppercase tracking-widest text-gold-400">
            {lang === "bn" ? "পরামর্শ ও যোগাযোগ" : "Book a Private Consultation"}
          </p>
          <h1 className="mt-2 font-serif text-3xl font-semibold tracking-tight sm:text-4xl">
            {lang === "bn"
              ? "আমাদের অস্ট্রেলিয়ান ভিসা ডেস্কে যোগাযোগ করুন"
              : "Contact Our Advisory Desk"}
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-slate-300 sm:text-base">
            {lang === "bn"
              ? "আপনার ভিসা পরিকল্পনা সম্পর্কে নিচের ফর্মটি পূরণ করুন অথবা ফোন, ইমেইল কিংবা হোয়াটসঅ্যাপের মাধ্যমে সরাসরি যোগাযোগ করুন।"
              : "Share your target Australian visa pathway and questions below. Our private advisory team responds during office hours with clear next steps."}
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-10 pb-24 sm:px-6 sm:py-14 lg:px-8">
        <div className="grid gap-8 lg:grid-cols-12">
          {/* Contact Form */}
          <div className="lg:col-span-7">
            <Card>
              <CardHeader>
                <CardTitle className="text-xl">
                  {lang === "bn" ? "পরামর্শের অনুরোধ পাঠান" : "Send an Inquiry"}
                </CardTitle>
                <CardDescription>
                  {lang === "bn"
                    ? "আপনার তথ্য গোপনীয় রাখা হবে এবং শুধুমাত্র পরামর্শের জন্য ব্যবহৃত হবে।"
                    : "Your details are kept confidential and used solely to respond to your consultation request."}
                </CardDescription>
              </CardHeader>
              <CardContent>
                {success ? (
                  <div
                    role="status"
                    className="rounded-lg border border-emerald-200 bg-emerald-50 p-5 text-sm text-emerald-950"
                  >
                    <div className="flex items-start gap-3">
                      <CheckCircle2
                        className="mt-0.5 h-5 w-5 shrink-0 text-emerald-700"
                        aria-hidden="true"
                      />
                      <div>
                        <p className="font-semibold">
                          {lang === "bn"
                            ? "আপনার বার্তা সফলভাবে জমা হয়েছে!"
                            : "Your inquiry has been received."}
                        </p>
                        <p className="mt-1 text-xs leading-relaxed text-emerald-900 sm:text-sm">
                          {lang === "bn"
                            ? "আমাদের পরামর্শদাতা অফিস সময়ে আপনার সাথে যোগাযোগ করবেন।"
                            : "Thank you for contacting us. An advisor will review your message and respond during office hours."}
                        </p>
                      </div>
                    </div>
                  </div>
                ) : null}

                <form onSubmit={handleSubmit} className="mt-4 space-y-4">
                  {error ? (
                    <div
                      role="alert"
                      className="rounded-md border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-800"
                    >
                      {error}
                    </div>
                  ) : null}

                  {/* Honeypot field hidden from human users */}
                  <div className="hidden" aria-hidden="true">
                    <label htmlFor="companyWebsite">Company Website</label>
                    <input
                      id="companyWebsite"
                      name="companyWebsite"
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
                      name="fullName"
                      required
                      placeholder={
                        lang === "bn" ? "আপনার নাম লিখুন" : "e.g. Mahmudul Hasan"
                      }
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                    />
                    <Input
                      label={lang === "bn" ? "ফোন / হোয়াটসঅ্যাপ *" : "Phone / WhatsApp *"}
                      name="phone"
                      type="tel"
                      required
                      placeholder="+880 17XX-XXXXXX"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                    />
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <Input
                      label={lang === "bn" ? "ইমেইল *" : "Email Address *"}
                      name="email"
                      type="email"
                      required
                      placeholder="you@example.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                    />

                    <div className="w-full space-y-1.5">
                      <label
                        htmlFor="visaTypeId"
                        className="block text-sm font-medium text-navy-900"
                      >
                        {lang === "bn" ? "আগ্রহী ভিসা ক্যাটাগরি" : "Visa Interest"}
                      </label>
                      <select
                        id="visaTypeId"
                        name="visaTypeId"
                        value={visaTypeId}
                        onChange={(e) => setVisaTypeId(e.target.value)}
                        className="block h-11 w-full rounded-md border border-border-subtle bg-white px-3 text-sm text-ink-900 focus:border-navy-900 focus:outline-none focus:ring-2 focus:ring-navy-900/20"
                      >
                        <option value="">
                          {lang === "bn"
                            ? "ভিসা নির্বাচন করুন (ঐচ্ছিক)"
                            : "Select a visa pathway (optional)"}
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

                  <div className="w-full space-y-1.5">
                    <label
                      htmlFor="contact-message"
                      className="block text-sm font-medium text-navy-900"
                    >
                      {lang === "bn" ? "আপনার বার্তা *" : "Your Message *"}
                    </label>
                    <textarea
                      id="contact-message"
                      name="message"
                      rows={5}
                      required
                      minLength={10}
                      placeholder={
                        lang === "bn"
                          ? "আপনার শিক্ষাগত যোগ্যতা, কাজের অভিজ্ঞতা বা ভিসা সম্পর্কিত প্রশ্ন লিখুন..."
                          : "Tell us briefly about your education, occupation, target timeline, or questions..."
                      }
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      className="block w-full rounded-md border border-border-subtle bg-white px-3.5 py-2.5 text-sm text-ink-900 placeholder:text-ink-600/60 focus:border-navy-900 focus:outline-none focus:ring-2 focus:ring-navy-900/20"
                    />
                  </div>

                  <Button
                    type="submit"
                    variant="primary"
                    size="lg"
                    className="w-full sm:w-auto"
                    disabled={isSubmitting}
                  >
                    <Send className="h-4 w-4" aria-hidden="true" />
                    {isSubmitting
                      ? lang === "bn"
                        ? "পাঠানো হচ্ছে..."
                        : "Submitting..."
                      : lang === "bn"
                        ? "বার্তা পাঠান"
                        : "Submit Inquiry"}
                  </Button>
                </form>
              </CardContent>
            </Card>
          </div>

          {/* Office Details & Map Placeholder */}
          <div className="space-y-6 lg:col-span-5">
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">
                  {lang === "bn" ? "সরাসরি যোগাযোগ" : "Office Details"}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4 text-sm text-ink-700">
                <div className="flex items-start gap-3">
                  <MapPin
                    className="mt-0.5 h-4 w-4 shrink-0 text-gold-600"
                    aria-hidden="true"
                  />
                  <div>
                    <p className="font-semibold text-navy-900">
                      {lang === "bn" ? "অফিস ঠিকানা" : "Office Address"}
                    </p>
                    <p className="mt-0.5">
                      {lang === "bn" ? siteSettings.addressBn : siteSettings.address}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Phone
                    className="mt-0.5 h-4 w-4 shrink-0 text-gold-600"
                    aria-hidden="true"
                  />
                  <div>
                    <p className="font-semibold text-navy-900">
                      {lang === "bn" ? "ফোন" : "Phone"}
                    </p>
                    <a
                      href={siteSettings.phoneHref}
                      className="mt-0.5 block hover:text-gold-600"
                    >
                      {siteSettings.phone}
                    </a>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Mail
                    className="mt-0.5 h-4 w-4 shrink-0 text-gold-600"
                    aria-hidden="true"
                  />
                  <div>
                    <p className="font-semibold text-navy-900">
                      {lang === "bn" ? "ইমেইল" : "Email"}
                    </p>
                    <a
                      href={`mailto:${siteSettings.email}`}
                      className="mt-0.5 block break-all hover:text-gold-600"
                    >
                      {siteSettings.email}
                    </a>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Clock
                    className="mt-0.5 h-4 w-4 shrink-0 text-gold-600"
                    aria-hidden="true"
                  />
                  <div>
                    <p className="font-semibold text-navy-900">
                      {lang === "bn" ? "অফিস সময়" : "Office Hours"}
                    </p>
                    <p className="mt-0.5">
                      {lang === "bn"
                        ? siteSettings.officeHoursBn
                        : siteSettings.officeHours}
                    </p>
                  </div>
                </div>

                <div className="pt-2">
                  <a
                    href={`https://wa.me/${siteSettings.whatsappNumber}?text=${encodeURIComponent(siteSettings.whatsappDefaultMessage)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={buttonClasses({
                      variant: "gold",
                      size: "md",
                      className: "w-full",
                    })}
                  >
                    <MessageCircle className="h-4 w-4" aria-hidden="true" />
                    {lang === "bn" ? "হোয়াটসঅ্যাপে চ্যাট করুন" : "Chat on WhatsApp"}
                  </a>
                </div>
              </CardContent>
            </Card>

            {/* Map Placeholder */}
            <Card className="overflow-hidden">
              <div className="flex h-48 flex-col items-center justify-center bg-navy-900/95 px-6 text-center text-white">
                <MapPin className="h-7 w-7 text-gold-400" aria-hidden="true" />
                <p className="mt-2 font-serif text-base font-semibold">
                  {lang === "bn" ? "অফিস লোকেশন ম্যাপ (প্লেসহোল্ডার)" : "Office Location Map (Placeholder)"}
                </p>
                <p className="mt-1 max-w-xs text-xs text-slate-300">
                  {lang === "bn" ? siteSettings.addressBn : siteSettings.address}
                </p>
              </div>
            </Card>
          </div>
        </div>
      </section>
    </div>
  );
}
