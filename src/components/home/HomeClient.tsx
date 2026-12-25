"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  Briefcase,
  Check,
  ChevronDown,
  ClipboardCheck,
  Compass,
  FileCheck2,
  GraduationCap,
  HeartHandshake,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Plane,
  Scale,
  ShieldCheck,
  Users,
} from "lucide-react";
import { useSiteSettings } from "@/components/settings/SiteSettingsProvider";
import { useLanguage } from "@/components/i18n/LanguageProvider";
import type { PublicFaqItem, PublicVisaCardItem } from "@/lib/home-data";
import { Badge } from "@/components/ui/Badge";
import { buttonClasses } from "@/components/ui/Button";
import { Reveal } from "@/components/ui/Reveal";
import { AnimatedCounter } from "@/components/ui/AnimatedCounter";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/Card";

interface HomeClientProps {
  visas: PublicVisaCardItem[];
  faqs: PublicFaqItem[];
  fromDatabase: boolean;
}

const CATEGORY_FILTERS = [
  { key: "ALL", labelEn: "All Pathways", labelBn: "সব ভিসা" },
  { key: "STUDY", labelEn: "Study", labelBn: "শিক্ষা" },
  { key: "SKILLED", labelEn: "Skilled PR", labelBn: "দক্ষ অভিবাসন" },
  { key: "EMPLOYER_SPONSORED", labelEn: "Employer", labelBn: "নিয়োগকর্তা" },
  { key: "FAMILY", labelEn: "Family", labelBn: "পারিবারিক" },
  { key: "VISIT", labelEn: "Visitor", labelBn: "ভিজিটর" },
  { key: "GRADUATE", labelEn: "Graduate", labelBn: "গ্র্যাজুয়েট" },
] as const;

function getCategoryIcon(category: string) {
  switch (category) {
    case "STUDY":
    case "GRADUATE":
      return GraduationCap;
    case "SKILLED":
      return Compass;
    case "EMPLOYER_SPONSORED":
      return Briefcase;
    case "FAMILY":
      return Users;
    default:
      return Plane;
  }
}

const copy = {
  en: {
    eyebrow: "Independent Private Australian Visa Advisory",
    heroTitle: "Structured Guidance for Your Australian Visa Pathway",
    heroSubtitle:
      "Clear eligibility assessments, disciplined document audits, and transparent case management for students, skilled professionals, employers, and families, without false promises or hidden charges.",
    ctaEligibility: "Check Eligibility",
    ctaApply: "Apply Now",
    heroNotice:
      "Private consultancy, not affiliated with the Australian Government. Visa outcomes are decided solely by the Department of Home Affairs.",
    briefTitle: "Advisory Standards at a Glance",
    briefItems: [
      "10 Australian visa subclasses structured with clear checklists",
      "Government visa fees separated & confirmed before lodgement",
      "Written private service fee schedule prior to engagement",
      "Bilingual English & Bangla client communication",
    ],
    visasEyebrow: "Australian Visa Pathways",
    visasTitle: "Ten Core Visa Subclasses We Advise On",
    visasSubtitle:
      "Explore eligibility criteria, key steps, and document requirements. Official government fees are never estimated arbitrarily and are confirmed directly against Home Affairs schedules.",
    govtFeeLabel: "Govt. Visa Fee",
    serviceFeeLabel: "Consultancy Fee",
    checklistCount: (n: number) => `${n} checklist items`,
    viewDetails: "Inspect Eligibility & Checklist",
    hideDetails: "Hide Details",
    eligibilityHeading: "Key Eligibility Criteria",
    stepsHeading: "Typical Process Stages",
    docsHeading: "Core Document Checklist",
    mandatory: "Mandatory",
    optional: "If applicable",
    processEyebrow: "Structured Workflow",
    processTitle: "How We Prepare Your Application",
    processSubtitle:
      "Every file follows a documented four-stage review so omissions and inconsistencies are caught before lodgement.",
    processSteps: [
      {
        num: "01",
        title: "Profile & Eligibility Review",
        desc: "We evaluate age, education, English test scores, occupation, and ties against current Australian visa criteria.",
      },
      {
        num: "02",
        title: "Pathway & Fee Clarity",
        desc: "You receive a written roadmap separating official government charges (confirmed before lodgement) from our private advisory fee.",
      },
      {
        num: "03",
        title: "Document Audit & Assembly",
        desc: "We provide a tailored checklist, review every transcript, employment letter, and financial statement for consistency.",
      },
      {
        num: "04",
        title: "Lodgement & Case Follow-Up",
        desc: "Your file is lodged cleanly and monitored for biometrics, health examinations, or requests for further information.",
      },
    ],
    whyEyebrow: "Why Clients Work With Us",
    whyTitle: "Measured, Ethical, Detail-First Advisory",
    whyItems: [
      {
        icon: FileCheck2,
        title: "Document-First Rigor",
        desc: "Incomplete or contradictory evidence is the most common cause of delays. We audit every supporting record before submission.",
      },
      {
        icon: Scale,
        title: "Honest Risk Assessment",
        desc: "We never promise guaranteed approvals. If your profile has gaps, we explain the risk plainly and suggest realistic next steps.",
      },
      {
        icon: ShieldCheck,
        title: "Transparent Fee Separation",
        desc: "Official Department of Home Affairs fees and our private consultancy charges are clearly itemized, no opaque bundles.",
      },
      {
        icon: HeartHandshake,
        title: "Bilingual Client Support",
        desc: "Communicate comfortably in English or Bangla throughout consultations, document gathering, and status updates.",
      },
    ],
    faqEyebrow: "Common Questions",
    faqTitle: "Straight Answers Before You Start",
    faqSubtitle:
      "Clear facts about our private consultancy status, fee structure, and assessment process.",
    ctaEyebrow: "Book a Private Assessment",
    ctaTitle: "Ready to Review Your Australian Visa Options?",
    ctaSubtitle:
      "Create your client account to start an eligibility file, or speak directly with our advisory desk via phone, email, or WhatsApp.",
    ctaButtonPrimary: "Create Client Account",
    ctaButtonWhatsapp: "Message on WhatsApp",
  },
  bn: {
    eyebrow: "স্বাধীন বেসরকারি অস্ট্রেলিয়ান ভিসা পরামর্শ সেবা",
    heroTitle: "আপনার অস্ট্রেলিয়ান ভিসা যাত্রায় সুসংগঠিত ও স্বচ্ছ পরামর্শ",
    heroSubtitle:
      "শিক্ষার্থী, দক্ষ পেশাজীবী, নিয়োগকর্তা ও পরিবারের জন্য নির্ভুল যোগ্যতা যাচাই, ডকুমেন্ট অডিট এবং স্বচ্ছ আবেদন ব্যবস্থাপনা, কোনো অবাস্তব প্রতিশ্রুতি বা গোপন চার্জ ছাড়াই।",
    ctaEligibility: "যোগ্যতা যাচাই করুন",
    ctaApply: "এখনই আবেদন করুন",
    heroNotice:
      "বেসরকারি পরামর্শ প্রতিষ্ঠান, অস্ট্রেলিয়ান সরকারের সাথে সম্পৃক্ত নয়। ভিসার চূড়ান্ত সিদ্ধান্ত একমাত্র ডিপার্টমেন্ট অব হোম অ্যাফেয়ার্স গ্রহণ করে।",
    briefTitle: "আমাদের পরামর্শ মানদণ্ড",
    briefItems: [
      "১০টি প্রধান অস্ট্রেলিয়ান ভিসা ক্যাটাগরির সুস্পষ্ট চেকলিস্ট",
      "সরকারি ভিসা ফি আলাদাভাবে ও আবেদনের আগে নিশ্চিত করা হয়",
      "কাজ শুরুর আগেই লিখিত কনসালট্যান্সি ফি কাঠামো",
      "ইংরেজি ও বাংলা উভয় ভাষায় সরাসরি পরামর্শ সহায়তা",
    ],
    visasEyebrow: "অস্ট্রেলিয়ান ভিসা ক্যাটাগরি",
    visasTitle: "যে ১০টি প্রধান অস্ট্রেলিয়ান ভিসায় আমরা সহায়তা করি",
    visasSubtitle:
      "প্রতিটি ভিসার যোগ্যতা, ধাপ এবং প্রয়োজনীয় কাগজপত্রের তালিকা দেখুন। সরকারি ফি মনগড়াভাবে দেখানো হয় না; হোম অ্যাফেয়ার্সের হালনাগাদ তালিকা অনুযায়ী নিশ্চিত করা হয়।",
    govtFeeLabel: "সরকারি ভিসা ফি",
    serviceFeeLabel: "কনসালট্যান্সি ফি",
    checklistCount: (n: number) => `${n}টি ডকুমেন্ট চেকলিস্ট`,
    viewDetails: "যোগ্যতা ও চেকলিস্ট দেখুন",
    hideDetails: "বিস্তারিত বন্ধ করুন",
    eligibilityHeading: "মূল যোগ্যতার শর্তাবলি",
    stepsHeading: "আবেদনের প্রধান ধাপ",
    docsHeading: "প্রয়োজনীয় কাগজপত্রের তালিকা",
    mandatory: "আবশ্যিক",
    optional: "প্রযোজ্য ক্ষেত্রে",
    processEyebrow: "সুসংগঠিত কর্মপদ্ধতি",
    processTitle: "আমাদের ৪ ধাপের আবেদন প্রস্তুতি",
    processSubtitle:
      "প্রতিটি আবেদন জমা দেওয়ার আগে চারটি সুনির্দিষ্ট ধাপে যাচাই করা হয় যাতে অপ্রয়োজনীয় ভুল এড়ানো যায়।",
    processSteps: [
      {
        num: "০১",
        title: "প্রোফাইল ও যোগ্যতা মূল্যায়ন",
        desc: "বয়স, শিক্ষাগত যোগ্যতা, ইংরেজি স্কোর ও কর্মঅভিজ্ঞতা বর্তমান ভিসা শর্তের সাথে মিলিয়ে যাচাই করা হয়।",
      },
      {
        num: "০২",
        title: "ভিসা পথ ও ফি স্বচ্ছতা",
        desc: "সরকারি ফি এবং আমাদের কনসালট্যান্সি ফি আলাদাভাবে উল্লেখ করে লিখিত রোডম্যাপ প্রদান করা হয়।",
      },
      {
        num: "০৩",
        title: "ডকুমেন্ট অডিট ও ফাইল প্রস্তুতি",
        desc: "কাস্টমাইজড চেকলিস্ট অনুযায়ী প্রতিটি সনদ, চাকরির প্রমাণ ও ব্যাংক স্টেটমেন্ট নিখুঁতভাবে যাচাই করা হয়।",
      },
      {
        num: "০৪",
        title: "আবেদন দাখিল ও ফলো-আপ",
        desc: "সঠিকভাবে আবেদন জমা দিয়ে বায়োমেট্রিক্স, মেডিকেল ও অতিরিক্ত তথ্যের অনুরোধ পর্যবেক্ষণ করা হয়।",
      },
    ],
    whyEyebrow: "কেন আমাদের সাথে কাজ করবেন",
    whyTitle: "বাস্তবসম্মত, নৈতিক ও নির্ভুল পরামর্শ",
    whyItems: [
      {
        icon: FileCheck2,
        title: "নিখুঁত ডকুমেন্ট যাচাই",
        desc: "অসম্পূর্ণ বা অসামঞ্জস্যপূর্ণ কাগজপত্রই বিলম্বের প্রধান কারণ। জমা দেওয়ার আগে প্রতিটি নথি আমরা যাচাই করি।",
      },
      {
        icon: Scale,
        title: "সৎ ও বাস্তবসম্মত মূল্যায়ন",
        desc: "আমরা কখনোই ভিসা অনুমোদনের গ্যারান্টি দিই না। প্রোফাইলে ঘাটতি থাকলে তা স্পষ্টভাবে জানিয়ে সঠিক দিকনির্দেশনা দিই।",
      },
      {
        icon: ShieldCheck,
        title: "স্বচ্ছ ফি কাঠামো",
        desc: "ডিপার্টমেন্ট অব হোম অ্যাফেয়ার্সের সরকারি ফি এবং আমাদের সার্ভিস চার্জ সম্পূর্ণ আলাদাভাবে উল্লেখ থাকে।",
      },
      {
        icon: HeartHandshake,
        title: "বাংলা ও ইংরেজি সহায়তা",
        desc: "প্রাথমিক পরামর্শ থেকে আবেদন দাখিল পর্যন্ত স্বাচ্ছন্দ্যে বাংলা বা ইংরেজিতে যোগাযোগ করতে পারবেন।",
      },
    ],
    faqEyebrow: "সাধারণ প্রশ্নোত্তর",
    faqTitle: "শুরু করার আগে জরুরি কিছু উত্তর",
    faqSubtitle:
      "আমাদের বেসরকারি অবস্থান, ফি কাঠামো এবং যোগ্যতা যাচাই প্রক্রিয়া সম্পর্কে স্পষ্ট ধারণা।",
    ctaEyebrow: "ব্যক্তিগত পরামর্শ বুক করুন",
    ctaTitle: "আপনার অস্ট্রেলিয়ান ভিসার সম্ভাবনা যাচাই করতে প্রস্তুত?",
    ctaSubtitle:
      "যোগ্যতা যাচাই শুরু করতে ক্লায়েন্ট অ্যাকাউন্ট তৈরি করুন অথবা ফোন, ইমেইল কিংবা হোয়াটসঅ্যাপে আমাদের ডেস্কে যোগাযোগ করুন।",
    ctaButtonPrimary: "ক্লায়েন্ট অ্যাকাউন্ট তৈরি করুন",
    ctaButtonWhatsapp: "হোয়াটসঅ্যাপে মেসেজ দিন",
  },
};

export function HomeClient({ visas, faqs, fromDatabase }: HomeClientProps) {
  const siteSettings = useSiteSettings();
  const { lang } = useLanguage();
  const t = copy[lang];

  const [selectedCategory, setSelectedCategory] = React.useState<string>("ALL");
  const [expandedSlug, setExpandedSlug] = React.useState<string | null>(null);
  const [openFaqId, setOpenFaqId] = React.useState<string | null>(
    faqs[0]?.id ?? null
  );

  const filteredVisas = React.useMemo(() => {
    if (selectedCategory === "ALL") return visas;
    return visas.filter((v) => v.category === selectedCategory);
  }, [selectedCategory, visas]);

  return (
    <div className="w-full overflow-x-clip">
      {/* =====================================================================
          HERO SECTION (FULL-BLEED AUSTRALIA PHOTOGRAPHY + MOTION)
      ====================================================================== */}
      <section className="relative overflow-hidden bg-navy-950 text-white">
        {/* Iconic Sydney Harbour & Opera House golden-hour background */}
        <div aria-hidden="true" className="absolute inset-0 overflow-hidden">
          <Image
            src="/images/australia-hero.jpg"
            alt="Sydney Harbour, Opera House, and Australian skyline at golden hour"
            fill
            priority
            sizes="100vw"
            quality={85}
            className="object-cover object-center animate-ken-burns"
          />
          {/* Directional editorial scrim for crisp text legibility while showing Australia */}
          <div className="absolute inset-0 bg-gradient-to-r from-navy-950/92 via-navy-950/75 to-navy-950/40" />
          <div className="absolute inset-0 bg-gradient-to-t from-navy-950/90 via-transparent to-navy-950/30" />
        </div>

        <div className="relative mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-24 lg:px-8 lg:py-28">
          <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-12">
            {/* Left content */}
            <div className="lg:col-span-7 space-y-6">
              <div className="animate-hero-up inline-flex items-center gap-2 rounded-sm border border-gold-400/45 bg-navy-950/70 px-3.5 py-1.5 text-xs font-medium tracking-wide text-gold-400 backdrop-blur-sm">
                <span className="h-1.5 w-1.5 rounded-full bg-gold-400 animate-pulse" />
                {t.eyebrow}
              </div>

              <div className="space-y-4">
                <h1 className="animate-hero-up animate-hero-delay-1 font-serif text-3xl font-semibold leading-[1.15] tracking-tight text-white drop-shadow-sm sm:text-5xl lg:text-[3.4rem]">
                  {t.heroTitle}
                </h1>
                <div
                  aria-hidden="true"
                  className="animate-line-expand h-0.5 w-24 bg-gold-400"
                />
              </div>

              <p className="animate-hero-up animate-hero-delay-2 max-w-2xl text-base leading-relaxed text-slate-200 sm:text-lg">
                {t.heroSubtitle}
              </p>

              <div className="animate-hero-up animate-hero-delay-3 flex flex-col gap-3 pt-2 sm:flex-row sm:items-center">
                <Link
                  href="/eligibility"
                  className={buttonClasses({
                    variant: "gold",
                    size: "lg",
                    className:
                      "group w-full sm:w-auto animate-gold-pulse shadow-lg",
                  })}
                >
                  {t.ctaEligibility}
                  <ArrowRight
                    className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1"
                    aria-hidden="true"
                  />
                </Link>
                <Link
                  href="/apply"
                  className={buttonClasses({
                    variant: "outlineDark",
                    size: "lg",
                    className:
                      "w-full sm:w-auto bg-navy-950/50 backdrop-blur-sm hover:bg-white/15",
                  })}
                >
                  {t.ctaApply}
                </Link>
              </div>

              <p className="animate-hero-up animate-hero-delay-4 max-w-xl border-l-2 border-gold-400/80 pl-3.5 text-xs leading-relaxed text-slate-200/95">
                {t.heroNotice}
              </p>
            </div>

            {/* Right advisory summary panel */}
            <div className="animate-hero-up animate-hero-delay-3 lg:col-span-5">
              <div className="rounded-xl border border-white/20 bg-navy-950/75 p-6 shadow-2xl backdrop-blur-md sm:p-7 lg:animate-float-gentle">
                <div className="flex items-center justify-between border-b border-white/15 pb-4">
                  <h2 className="font-serif text-lg font-semibold text-white">
                    {t.briefTitle}
                  </h2>
                  <ClipboardCheck
                    className="h-5 w-5 shrink-0 text-gold-400"
                    aria-hidden="true"
                  />
                </div>
                <ul className="mt-5 space-y-3.5">
                  {t.briefItems.map((item) => (
                    <li
                      key={item}
                      className="flex items-start gap-3 text-sm leading-relaxed text-slate-100"
                    >
                      <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-gold-500/25 text-gold-400">
                        <Check className="h-3.5 w-3.5" aria-hidden="true" />
                      </span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
                <div className="mt-6 grid grid-cols-2 gap-3 border-t border-white/15 pt-5 text-center">
                  <div className="rounded-lg border border-white/10 bg-navy-900/75 p-3">
                    <p className="font-serif text-2xl font-semibold text-gold-400">
                      <AnimatedCounter target={visas.length} />
                    </p>
                    <p className="mt-0.5 text-xs text-slate-200">
                      {lang === "bn" ? "ভিসা সাবক্লাস" : "Visa Subclasses"}
                    </p>
                  </div>
                  <div className="rounded-lg border border-white/10 bg-navy-900/75 p-3">
                    <p className="font-serif text-2xl font-semibold text-gold-400">
                      EN / বাংলা
                    </p>
                    <p className="mt-0.5 text-xs text-slate-200">
                      {lang === "bn" ? "দ্বিভাষিক পরামর্শ" : "Bilingual Desk"}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          VISA CATEGORIES SECTION (LOADED FROM DATABASE)
      ====================================================================== */}
      <section
        id="visas"
        data-source={fromDatabase ? "database" : "fallback"}
        className="mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-20 lg:px-8"
      >
        <div className="max-w-3xl">
          <p className="text-xs font-semibold uppercase tracking-widest text-gold-600">
            {t.visasEyebrow}
          </p>
          <h2 className="mt-2 font-serif text-2xl font-semibold tracking-tight text-navy-900 sm:text-3xl lg:text-4xl">
            {t.visasTitle}
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-ink-600 sm:text-base">
            {t.visasSubtitle}
          </p>
        </div>

        {/* Category Filter Pills */}
        <div
          role="tablist"
          aria-label="Filter visa subclasses by category"
          className="mt-7 flex flex-wrap gap-2"
        >
          {CATEGORY_FILTERS.map((cat) => {
            const active = selectedCategory === cat.key;
            return (
              <button
                key={cat.key}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setSelectedCategory(cat.key)}
                className={[
                  "rounded-md border px-3.5 py-2 text-xs font-semibold transition-colors cursor-pointer sm:text-sm",
                  active
                    ? "border-navy-900 bg-navy-900 text-white"
                    : "border-border-subtle bg-white text-ink-700 hover:border-navy-900/40 hover:text-navy-900",
                ].join(" ")}
              >
                {lang === "bn" ? cat.labelBn : cat.labelEn}
              </button>
            );
          })}
        </div>

        {/* Visa Cards Grid */}
        <div className="mt-8 grid gap-6 md:grid-cols-2">
          {filteredVisas.map((visa, idx) => {
            const Icon = getCategoryIcon(visa.category);
            const isExpanded = expandedSlug === visa.slug;
            const title =
              lang === "bn" && visa.titleBn ? visa.titleBn : visa.title;
            const desc =
              lang === "bn" && visa.shortDescriptionBn
                ? visa.shortDescriptionBn
                : visa.shortDescription;

            return (
              <Reveal key={visa.id} delayMs={(idx % 4) * 70}>
              <Card
                className="card-interactive flex h-full flex-col justify-between"
              >
                <div>
                  <CardHeader>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <Badge variant="navy">{visa.subclass}</Badge>
                      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-ink-600">
                        <Icon
                          className="h-3.5 w-3.5 text-gold-600"
                          aria-hidden="true"
                        />
                        {t.checklistCount(visa.documents.length)}
                      </span>
                    </div>
                    <CardTitle className="mt-3 text-xl">{title}</CardTitle>
                    <CardDescription className="mt-1.5">{desc}</CardDescription>
                  </CardHeader>

                  <CardContent className="space-y-4">
                    {/* Fee transparency row */}
                    <div className="grid grid-cols-1 gap-2.5 rounded-md border border-border-subtle bg-ivory-50 p-3.5 text-xs sm:grid-cols-2">
                      <div>
                        <p className="font-semibold uppercase tracking-wider text-ink-600">
                          {t.govtFeeLabel}
                        </p>
                        <p className="mt-1 font-medium text-navy-900">
                          {visa.governmentFeeNote}
                        </p>
                      </div>
                      <div className="sm:border-l sm:border-border-subtle sm:pl-3">
                        <div className="flex items-center gap-1.5">
                          <p className="font-semibold uppercase tracking-wider text-ink-600">
                            {t.serviceFeeLabel}
                          </p>
                          {visa.isServiceChargeDemo ? (
                            <Badge variant="demo" className="px-1.5 py-0 text-[10px]">
                              DEMO
                            </Badge>
                          ) : null}
                        </div>
                        <p className="mt-1 font-semibold text-navy-900">
                          {visa.serviceChargeLabel || "Upon assessment"}
                        </p>
                      </div>
                    </div>

                    {/* Expandable details panel (eligibility, steps, checklist) */}
                    {isExpanded ? (
                      <div className="space-y-4 border-t border-border-subtle pt-4 text-sm">
                        <div>
                          <h4 className="font-semibold text-navy-900">
                            {t.eligibilityHeading}
                          </h4>
                          <ul className="mt-2 space-y-1.5 text-xs leading-relaxed text-ink-700">
                            {visa.eligibility.map((item, idx) => (
                              <li key={idx} className="flex items-start gap-2">
                                <Check
                                  className="mt-0.5 h-3.5 w-3.5 shrink-0 text-gold-600"
                                  aria-hidden="true"
                                />
                                <span>{item}</span>
                              </li>
                            ))}
                          </ul>
                        </div>

                        <div>
                          <h4 className="font-semibold text-navy-900">
                            {t.stepsHeading}
                          </h4>
                          <ol className="mt-2 space-y-1.5 text-xs leading-relaxed text-ink-700">
                            {visa.processSteps.map((st) => (
                              <li key={st.step} className="flex items-start gap-2">
                                <span className="font-semibold text-gold-600">
                                  {st.step}.
                                </span>
                                <span>
                                  <strong className="text-navy-900">
                                    {st.title}:
                                  </strong>{" "}
                                  {st.description}
                                </span>
                              </li>
                            ))}
                          </ol>
                        </div>

                        <div>
                          <h4 className="font-semibold text-navy-900">
                            {t.docsHeading}
                          </h4>
                          <ul className="mt-2 space-y-1.5 text-xs leading-relaxed text-ink-700">
                            {visa.documents.map((doc, idx) => (
                              <li
                                key={idx}
                                className="flex items-start justify-between gap-2 rounded border border-border-subtle/70 bg-ivory-50/70 px-2.5 py-1.5"
                              >
                                <span>
                                  <strong className="text-navy-900">
                                    {doc.name}
                                  </strong>
                                  {doc.description ? `, ${doc.description}` : ""}
                                </span>
                                <span className="shrink-0 text-[10px] font-semibold uppercase tracking-wide text-gold-600">
                                  {doc.isMandatory ? t.mandatory : t.optional}
                                </span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      </div>
                    ) : null}
                  </CardContent>
                </div>

                <CardFooter className="flex-wrap">
                  <Link
                    href={`/visas/${visa.slug}`}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-navy-900 hover:text-gold-600 transition-colors sm:text-sm"
                  >
                    {lang === "bn" ? "বিস্তারিত দেখুন" : "View Visa Details"}
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        setExpandedSlug(isExpanded ? null : visa.slug)
                      }
                      aria-expanded={isExpanded}
                      className="inline-flex items-center gap-1 text-xs font-medium text-ink-600 hover:text-navy-900 transition-colors cursor-pointer"
                    >
                      {isExpanded ? t.hideDetails : lang === "bn" ? "চেকলিস্ট" : "Quick Preview"}
                      <ChevronDown
                        className={`h-3.5 w-3.5 transition-transform ${
                          isExpanded ? "rotate-180" : ""
                        }`}
                        aria-hidden="true"
                      />
                    </button>
                    <Link
                      href={`/apply?visa=${visa.slug}`}
                      className={buttonClasses({ variant: "secondary", size: "sm" })}
                    >
                      {t.ctaApply}
                    </Link>
                  </div>
                </CardFooter>
              </Card>
              </Reveal>
            );
          })}
        </div>

        <div className="mt-8 text-center">
          <Link
            href="/visas"
            className={buttonClasses({ variant: "primary", size: "md" })}
          >
            {lang === "bn" ? "সব ভিসা খুঁজুন ও ফিল্টার করুন" : "Explore & Filter All Visa Pathways"}
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      </section>

      {/* =====================================================================
          PROCESS STEPS SECTION
      ====================================================================== */}
      <section
        id="process"
        className="border-y border-border-subtle bg-white py-14 sm:py-20"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-widest text-gold-600">
              {t.processEyebrow}
            </p>
            <h2 className="mt-2 font-serif text-2xl font-semibold tracking-tight text-navy-900 sm:text-3xl lg:text-4xl">
              {t.processTitle}
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-ink-600 sm:text-base">
              {t.processSubtitle}
            </p>
          </div>

          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {t.processSteps.map((step, idx) => (
              <Reveal key={step.num} delayMs={idx * 90}>
                <div className="card-interactive relative h-full rounded-lg border border-border-subtle bg-ivory-50 p-6">
                  <span className="font-serif text-3xl font-semibold text-gold-500">
                    {step.num}
                  </span>
                  <h3 className="mt-3 font-serif text-lg font-semibold text-navy-900">
                    {step.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-ink-600">
                    {step.desc}
                  </p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* =====================================================================
          WHY CHOOSE US + MELBOURNE EDITORIAL BANNER
      ====================================================================== */}
      <section
        id="why-us"
        className="mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-20 lg:px-8"
      >
        <Reveal>
          <div className="relative mb-12 overflow-hidden rounded-xl border border-border-subtle bg-navy-950 shadow-md">
            <div className="grid items-center lg:grid-cols-12">
              <div className="relative h-56 w-full overflow-hidden sm:h-72 lg:col-span-6 lg:h-80">
                <Image
                  src="/images/melbourne-city.jpg"
                  alt="Melbourne city skyline and Yarra River waterfront in Australia"
                  fill
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  className="object-cover transition-transform duration-700 hover:scale-105"
                />
              </div>
              <div className="space-y-4 p-6 text-white sm:p-10 lg:col-span-6">
                <p className="text-xs font-semibold uppercase tracking-widest text-gold-400">
                  {t.whyEyebrow}
                </p>
                <h2 className="font-serif text-2xl font-semibold tracking-tight sm:text-3xl">
                  {t.whyTitle}
                </h2>
                <p className="text-sm leading-relaxed text-slate-300">
                  {lang === "bn"
                    ? "সিডনি, মেলবোর্ন, ব্রিসবেন কিংবা পার্থ, অস্ট্রেলিয়ার যেকোনো শহরে পড়াশোনা, দক্ষ ক্যারিয়ার বা পারিবারিক পুনর্মিলনের পরিকল্পনায় আমরা প্রতিটি কাগজপত্র নিখুঁতভাবে যাচাই করি।"
                    : "Whether you are planning university study, skilled migration, employer sponsorship, or family reunification in Sydney, Melbourne, Brisbane, or regional Australia, every file receives methodical pre-lodgement review."}
                </p>
                <div className="grid grid-cols-3 gap-3 border-t border-white/15 pt-4 text-center">
                  <div>
                    <p className="font-serif text-2xl font-semibold text-gold-400">
                      <AnimatedCounter target={10} />
                    </p>
                    <p className="text-[11px] text-slate-300">
                      {lang === "bn" ? "ভিসা পথ" : "Visa Pathways"}
                    </p>
                  </div>
                  <div>
                    <p className="font-serif text-2xl font-semibold text-gold-400">
                      <AnimatedCounter target={4} />
                    </p>
                    <p className="text-[11px] text-slate-300">
                      {lang === "bn" ? "ধাপে অডিট" : "Stage Audit"}
                    </p>
                  </div>
                  <div>
                    <p className="font-serif text-2xl font-semibold text-gold-400">
                      <AnimatedCounter target={100} suffix="%" />
                    </p>
                    <p className="text-[11px] text-slate-300">
                      {lang === "bn" ? "স্বচ্ছ ফি" : "Fee Clarity"}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </Reveal>

        <div className="grid gap-6 sm:grid-cols-2">
          {t.whyItems.map((item, idx) => {
            const Icon = item.icon;
            return (
              <Reveal key={item.title} delayMs={idx * 85}>
                <Card className="card-interactive h-full">
                  <CardHeader className="pb-2">
                    <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-md bg-navy-900 text-gold-400">
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </div>
                    <CardTitle>{item.title}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm leading-relaxed text-ink-600">
                      {item.desc}
                    </p>
                  </CardContent>
                </Card>
              </Reveal>
            );
          })}
        </div>
      </section>

      {/* =====================================================================
          FAQ PREVIEW SECTION
      ====================================================================== */}
      <section
        id="faq"
        className="border-t border-border-subtle bg-ivory-100/70 py-14 sm:py-20"
      >
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <p className="text-xs font-semibold uppercase tracking-widest text-gold-600">
              {t.faqEyebrow}
            </p>
            <h2 className="mt-2 font-serif text-2xl font-semibold tracking-tight text-navy-900 sm:text-3xl lg:text-4xl">
              {t.faqTitle}
            </h2>
            <p className="mx-auto mt-3 max-w-2xl text-sm leading-relaxed text-ink-600 sm:text-base">
              {t.faqSubtitle}
            </p>
          </div>

          <div className="mt-9 space-y-3">
            {faqs.map((faq, idx) => {
              const isOpen = openFaqId === faq.id;
              const q =
                lang === "bn" && faq.questionBn ? faq.questionBn : faq.question;
              const a =
                lang === "bn" && faq.answerBn ? faq.answerBn : faq.answer;

              return (
                <Reveal key={faq.id} delayMs={idx * 65}>
                  <div className="card-interactive rounded-lg border border-border-subtle bg-white">
                    <button
                      type="button"
                      onClick={() => setOpenFaqId(isOpen ? null : faq.id)}
                      aria-expanded={isOpen}
                      className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left cursor-pointer"
                    >
                      <span className="font-medium text-navy-900 text-sm sm:text-base">
                        {q}
                      </span>
                      <ChevronDown
                        className={`h-4 w-4 shrink-0 text-gold-600 transition-transform duration-300 ${
                          isOpen ? "rotate-180" : ""
                        }`}
                        aria-hidden="true"
                      />
                    </button>
                    {isOpen ? (
                      <div className="border-t border-border-subtle/70 px-5 py-4 text-sm leading-relaxed text-ink-600">
                        {a}
                      </div>
                    ) : null}
                  </div>
                </Reveal>
              );
            })}
          </div>

          <div className="mt-8 text-center">
            <Link
              href="/faq"
              className={buttonClasses({ variant: "secondary", size: "md" })}
            >
              {lang === "bn" ? "সব প্রশ্নোত্তর দেখুন" : "View All FAQs"}
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>

      {/* =====================================================================
          CONSULTATION CTA SECTION
      ====================================================================== */}
      <section id="consultation" className="bg-navy-900 text-white">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-20 lg:px-8">
          <Reveal>
          <div className="grid items-center gap-8 rounded-xl border border-gold-500/30 bg-navy-950/75 p-6 shadow-xl sm:p-10 lg:grid-cols-12">
            <div className="lg:col-span-7 space-y-4">
              <p className="text-xs font-semibold uppercase tracking-widest text-gold-400">
                {t.ctaEyebrow}
              </p>
              <h2 className="font-serif text-2xl font-semibold tracking-tight text-white sm:text-3xl">
                {t.ctaTitle}
              </h2>
              <p className="text-sm leading-relaxed text-slate-300 sm:text-base">
                {t.ctaSubtitle}
              </p>
              <div className="flex flex-col gap-3 pt-2 sm:flex-row">
                <Link
                  href="/book-consultation"
                  className={buttonClasses({
                    variant: "gold",
                    size: "lg",
                    className: "w-full sm:w-auto",
                  })}
                >
                  {lang === "bn" ? "পরামর্শ বুক করুন" : "Book Consultation"}
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
                <Link
                  href="/eligibility"
                  className={buttonClasses({
                    variant: "outlineDark",
                    size: "lg",
                    className: "w-full sm:w-auto",
                  })}
                >
                  {t.ctaEligibility}
                </Link>
                <a
                  href={`https://wa.me/${siteSettings.whatsappNumber}?text=${encodeURIComponent(siteSettings.whatsappDefaultMessage)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={buttonClasses({
                    variant: "outlineDark",
                    size: "lg",
                    className: "w-full sm:w-auto",
                  })}
                >
                  <MessageCircle className="h-4 w-4 text-gold-400" aria-hidden="true" />
                  {t.ctaButtonWhatsapp}
                </a>
              </div>
            </div>

            <div className="lg:col-span-5 space-y-3 rounded-lg border border-white/10 bg-navy-900/80 p-5 text-sm">
              <div className="flex items-center gap-3">
                <Phone className="h-4 w-4 shrink-0 text-gold-400" aria-hidden="true" />
                <a
                  href={siteSettings.phoneHref}
                  className="text-slate-100 hover:text-gold-400 transition-colors"
                >
                  {siteSettings.phone}
                </a>
              </div>
              <div className="flex items-center gap-3">
                <Mail className="h-4 w-4 shrink-0 text-gold-400" aria-hidden="true" />
                <a
                  href={`mailto:${siteSettings.email}`}
                  className="break-all text-slate-100 hover:text-gold-400 transition-colors"
                >
                  {siteSettings.email}
                </a>
              </div>
              <div className="flex items-start gap-3">
                <MapPin
                  className="mt-0.5 h-4 w-4 shrink-0 text-gold-400"
                  aria-hidden="true"
                />
                <span className="text-slate-200">
                  {lang === "bn" ? siteSettings.addressBn : siteSettings.address}
                </span>
              </div>
            </div>
          </div>
          </Reveal>
        </div>
      </section>
    </div>
  );
}
