"use client";

import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  FileCheck2,
  HeartHandshake,
  Scale,
  ShieldCheck,
  UserCheck,
} from "lucide-react";
import { siteSettings } from "@/config/site-settings";
import { useLanguage } from "@/components/i18n/LanguageProvider";
import { Badge } from "@/components/ui/Badge";
import { buttonClasses } from "@/components/ui/Button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/Card";

export function AboutClient({ visaCount }: { visaCount: number }) {
  const { lang } = useLanguage();

  const teamPlaceholders = [
    {
      name: "Tariqul Islam (DEMO)",
      role: lang === "bn" ? "ম্যানেজিং ডিরেক্টর ও প্রধান উপদেষ্টা" : "Managing Director & Principal Advisor",
      bio:
        lang === "bn"
          ? "স্কিলড মাইগ্রেশন ও এমপ্লয়ার স্পন্সরড কেস ডকুমেন্টেশন তদারকি করেন।"
          : "Oversees case audit standards across skilled migration and employer-sponsored pathways.",
    },
    {
      name: "Nadia Rahman (DEMO)",
      role: lang === "bn" ? "সিনিয়র ভিসা কনসালট্যান্ট" : "Senior Visa Consultant",
      bio:
        lang === "bn"
          ? "স্টুডেন্ট ভিসা (৫০০), গ্র্যাজুয়েট (৪৮৫) ও জেনুইন স্টুডেন্ট ফাইল রিভিউ বিশেষজ্ঞ।"
          : "Focuses on Student (500), Temporary Graduate (485), and Genuine Student file reviews.",
    },
    {
      name: "Farhan Kabir (DEMO)",
      role: lang === "bn" ? "ক্লায়েন্ট ডকুমেন্টেশন কো-অর্ডিনেটর" : "Client Documentation Coordinator",
      bio:
        lang === "bn"
          ? "ফ্যামিলি, পার্টনার ও ভিজিটর ভিসার কাগজপত্র এবং ক্লায়েন্ট ফলো-আপ সমন্বয় করেন।"
          : "Coordinates checklists, translations, and evidence timelines for family and visitor files.",
    },
  ];

  return (
    <div className="w-full overflow-x-clip">
      {/* Header with Melbourne Australia backdrop */}
      <section className="relative overflow-hidden bg-navy-950 text-white">
        <div aria-hidden="true" className="absolute inset-0">
          <Image
            src="/images/melbourne-city.jpg"
            alt="Melbourne city skyline in Australia"
            fill
            sizes="100vw"
            className="object-cover object-center animate-ken-burns"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-navy-950/92 via-navy-950/80 to-navy-950/55" />
        </div>
        <div className="relative mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-20 lg:px-8">
          <p className="animate-hero-up text-xs font-semibold uppercase tracking-widest text-gold-400">
            {lang === "bn" ? "আমাদের সম্পর্কে" : "About Our Practice"}
          </p>
          <h1 className="animate-hero-up animate-hero-delay-1 mt-2 font-serif text-3xl font-semibold tracking-tight sm:text-4xl">
            {lang === "bn"
              ? `${siteSettings.agencyNameBn}, স্বচ্ছ ও সুসংগঠিত ভিসা পরামর্শ`
              : `${siteSettings.agencyName}, Disciplined, Private Australian Visa Advisory`}
          </h1>
          <p className="animate-hero-up animate-hero-delay-2 mt-3 max-w-2xl text-sm leading-relaxed text-slate-200 sm:text-base">
            {lang === "bn"
              ? "আমরা একটি স্বাধীন বেসরকারি পরামর্শ প্রতিষ্ঠান, যারা প্রতিটি আবেদনকারীর ফাইল নিখুঁতভাবে যাচাই ও প্রস্তুত করতে প্রতিশ্রুতিবদ্ধ।"
              : "We are an independent private consultancy focused on clear eligibility assessments, accurate document preparation, and honest communication at every stage."}
          </p>
        </div>
      </section>

      {/* Story + Practice Stats */}
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-7">
            <h2 className="font-serif text-2xl font-semibold text-navy-900 sm:text-3xl">
              {lang === "bn" ? "আমাদের লক্ষ্য ও দৃষ্টিভঙ্গি" : "Our Story & Advisory Philosophy"}
            </h2>
            <p className="text-sm leading-relaxed text-ink-700 sm:text-base">
              {lang === "bn"
                ? "অস্ট্রেলিয়ান ভিসা আবেদনকারীদের সবচেয়ে বড় চ্যালেঞ্জ হলো অস্পষ্ট তথ্য, অবাস্তব প্রতিশ্রুতি এবং ডকুমেন্টের সূক্ষ্ম ত্রুটি। এই সমস্যা সমাধানের লক্ষ্যেই আমাদের প্রতিষ্ঠানের যাত্রা, যেখানে প্রতিটি ক্লায়েন্ট শুরুতেই জানেন তাঁর প্রকৃত যোগ্যতা, সরকারি ও বেসরকারি ফির পার্থক্য এবং প্রতিটি ধাপের প্রয়োজনীয় কাগজপত্র।"
                : "Many Australian visa applicants struggle with fragmented advice, unrealistic approval promises, and avoidable documentation inconsistencies. We built this practice around a simpler standard: honest eligibility feedback before you commit, written separation of official government charges from our private service fee, and structured pre-lodgement audits."}
            </p>
            <p className="text-sm leading-relaxed text-ink-700 sm:text-base">
              {lang === "bn"
                ? "আমরা অস্ট্রেলিয়ান সরকার বা ডিপার্টমেন্ট অব হোম অ্যাফেয়ার্স-এর কোনো অংশ নই এবং কোনো ভিসা অনুমোদনের গ্যারান্টি দিই না; তবে আমরা নিশ্চিত করি আপনার আবেদন যেন সবচেয়ে সুসংগঠিতভাবে উপস্থাপিত হয়।"
                : "We operate strictly as an independent private consultancy, never affiliated with the Australian Government or the Department of Home Affairs. While only Home Affairs makes visa decisions, disciplined preparation gives every legitimate case its clearest presentation."}
            </p>
          </div>

          <div className="grid grid-cols-2 gap-4 lg:col-span-5">
            <Card className="p-5">
              <p className="font-serif text-3xl font-semibold text-navy-900">
                {visaCount}
              </p>
              <p className="mt-1 text-xs text-ink-600">
                {lang === "bn" ? "প্রধান অস্ট্রেলিয়ান ভিসা পথ" : "Core Australian Visa Pathways"}
              </p>
            </Card>
            <Card className="p-5">
              <p className="font-serif text-3xl font-semibold text-navy-900">4</p>
              <p className="mt-1 text-xs text-ink-600">
                {lang === "bn" ? "ধাপের ফাইল অডিট প্রক্রিয়া" : "Stage Document Audit Workflow"}
              </p>
            </Card>
            <Card className="p-5">
              <p className="font-serif text-3xl font-semibold text-navy-900">
                EN / BN
              </p>
              <p className="mt-1 text-xs text-ink-600">
                {lang === "bn" ? "দ্বিভাষিক ক্লায়েন্ট সাপোর্ট" : "Bilingual Client Advisory"}
              </p>
            </Card>
            <Card className="p-5">
              <p className="font-serif text-3xl font-semibold text-gold-600">
                100%
              </p>
              <p className="mt-1 text-xs text-ink-600">
                {lang === "bn" ? "স্বাধীন ও স্বচ্ছ ফি নীতি" : "Independent Private Fee Clarity"}
              </p>
            </Card>
          </div>
        </div>
      </section>

      {/* Why Choose Us */}
      <section className="border-y border-border-subtle bg-white py-12 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <h2 className="font-serif text-2xl font-semibold text-navy-900 sm:text-3xl">
            {lang === "bn" ? "কেন আমাদের বেছে নেবেন" : "Why Clients Choose Us"}
          </h2>
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {[
              {
                icon: FileCheck2,
                title: lang === "bn" ? "নিখুঁত ডকুমেন্ট অডিট" : "Pre-Lodgement Audits",
                desc:
                  lang === "bn"
                    ? "প্রতিটি সনদ, চাকরির প্রমাণ ও ব্যাংক স্টেটমেন্ট জমা দেওয়ার আগে যাচাই করা হয়।"
                    : "Every transcript, reference letter, and bank record is cross-checked for consistency.",
              },
              {
                icon: Scale,
                title: lang === "bn" ? "সৎ ও বাস্তব পরামর্শ" : "No False Guarantees",
                desc:
                  lang === "bn"
                    ? "ভিসার ঝুঁকি ও সম্ভাবনা স্পষ্টভাবে ব্যাখ্যা করা হয়।"
                    : "Plain-spoken risk assessments grounded in current Australian criteria.",
              },
              {
                icon: ShieldCheck,
                title: lang === "bn" ? "স্বচ্ছ ফি কাঠামো" : "Separated Fees",
                desc:
                  lang === "bn"
                    ? "সরকারি ফি ও কনসালট্যান্সি চার্জ সম্পূর্ণ আলাদাভাবে উল্লেখ থাকে।"
                    : "Official Home Affairs fees are never hidden inside bundled charges.",
              },
              {
                icon: HeartHandshake,
                title: lang === "bn" ? "দ্বিভাষিক সহায়তা" : "Bilingual Guidance",
                desc:
                  lang === "bn"
                    ? "ইংরেজি ও বাংলা, উভয় ভাষায় সহজ যোগাযোগ।"
                    : "Consult comfortably in English or Bangla from first inquiry to lodgement.",
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <Card key={item.title} className="bg-ivory-50">
                  <CardHeader className="pb-2">
                    <div className="mb-2 flex h-9 w-9 items-center justify-center rounded-md bg-navy-900 text-gold-400">
                      <Icon className="h-4 w-4" aria-hidden="true" />
                    </div>
                    <CardTitle className="text-base">{item.title}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-xs leading-relaxed text-ink-600 sm:text-sm">
                      {item.desc}
                    </p>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>
      </section>

      {/* Team Placeholder Section */}
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-serif text-2xl font-semibold text-navy-900 sm:text-3xl">
              {lang === "bn" ? "আমাদের পরামর্শদাতা দল" : "Advisory Team"}
            </h2>
            <p className="mt-1 text-sm text-ink-600">
              {lang === "bn"
                ? "প্লেসহোল্ডার টিম প্রোফাইল, পরবর্তীতে আসল টিম সদস্যদের তথ্য যুক্ত করা হবে।"
                : "Placeholder team profiles ready to be replaced with your real consultants."}
            </p>
          </div>
          <Badge variant="demo">DEMO PROFILES</Badge>
        </div>

        <div className="mt-8 grid gap-6 md:grid-cols-3">
          {teamPlaceholders.map((member) => (
            <Card key={member.name}>
              <CardHeader>
                <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-navy-900 text-gold-400">
                  <UserCheck className="h-5 w-5" aria-hidden="true" />
                </div>
                <CardTitle className="text-lg">{member.name}</CardTitle>
                <CardDescription className="font-medium text-gold-600">
                  {member.role}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-sm leading-relaxed text-ink-600">{member.bio}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="bg-navy-900 py-12 text-white sm:py-16">
        <div className="mx-auto flex max-w-5xl flex-col items-start justify-between gap-6 px-4 sm:px-6 md:flex-row md:items-center lg:px-8">
          <div>
            <h2 className="font-serif text-2xl font-semibold sm:text-3xl">
              {lang === "bn"
                ? "আপনার অস্ট্রেলিয়ান ভিসা পরিকল্পনা নিয়ে আলোচনা করুন"
                : "Discuss Your Australian Visa Plan"}
            </h2>
            <p className="mt-2 text-sm text-slate-300">
              {lang === "bn"
                ? "প্রাথমিক যোগ্যতা যাচাইয়ের জন্য পরামর্শ বুক করুন।"
                : "Book a private consultation or create your client portal account."}
            </p>
          </div>
          <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
            <Link
              href="/book-consultation"
              className={buttonClasses({ variant: "gold", size: "lg" })}
            >
              {lang === "bn" ? "পরামর্শ বুক করুন" : "Book Consultation"}
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <Link
              href="/visas"
              className={buttonClasses({ variant: "outlineDark", size: "lg" })}
            >
              {lang === "bn" ? "ভিসা ক্যাটাগরি দেখুন" : "Explore Visas"}
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
