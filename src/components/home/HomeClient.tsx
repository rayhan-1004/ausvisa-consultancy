"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { ChevronRight, Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import { photos } from "@/config/photos";
import { useSiteSettings } from "@/components/settings/SiteSettingsProvider";
import { useLanguage } from "@/components/i18n/LanguageProvider";
import type { PublicFaqItem, PublicVisaCardItem } from "@/lib/home-data";
import { formatDocumentStatus } from "@/lib/status-labels";
import { VISA_PURPOSES, visaDisplayTitle } from "@/lib/visa-purposes";
import { buttonClasses } from "@/components/ui/Button";
import { FaqList } from "@/components/faq/FaqList";
import { Reveal } from "@/components/ui/Reveal";
import { Tilt3D } from "@/components/ui/Tilt3D";
import { VisaCode } from "@/components/ui/VisaCode";
import { VisaRow } from "@/components/visas/VisaRow";

interface HomeClientProps {
  visas: PublicVisaCardItem[];
  faqs: PublicFaqItem[];
  fromDatabase: boolean;
}

const copy = {
  en: {
    heroTitle: "Your Australian visa, prepared properly.",
    heroSubtitle:
      "We check your eligibility, audit every document and manage the application with you, in English or Bangla.",
    ctaEligibility: "Check eligibility",
    ctaBook: "Book a consultation",
    heroNotice:
      "Private consultancy, not part of the Australian Government. Home Affairs alone decides visas.",
    finderLabel: "I want to",
    finderUnsureTitle: "Not sure which one?",
    finderUnsureDesc: "Answer three short steps",
    visasTitle: "Ten visas we prepare",
    visasSubtitle:
      "Open any visa for its criteria, steps and document list. Government fees are confirmed against the Home Affairs schedule before anything is lodged.",
    visasAll: "Search all visas",
    processTitle: "Four checks before your file is lodged",
    processSubtitle:
      "Omissions and contradictions cause most delays. Each stage is there to catch them early.",
    processSteps: [
      {
        title: "Profile and eligibility",
        desc: "We compare your age, education, English scores, occupation and ties with current criteria.",
      },
      {
        title: "Visa and fees in writing",
        desc: "You get a written roadmap with government charges and our fee listed separately.",
      },
      {
        title: "Document audit",
        desc: "We read every transcript, employment letter and bank statement and tell you what to fix.",
      },
      {
        title: "Lodgement and follow-up",
        desc: "We lodge the file and track biometrics, health checks and requests for information.",
      },
    ],
    fileTitle: "Student visa (500)",
    fileCaption: "A sample file, as you would see it in your client portal",
    fileNote: "The sponsor bank statement covers 4 months. Please upload 6.",
    fileNoteFrom: "Note from your consultant",
    feeTitle: "Two fees, never mixed together",
    feeSubtitle:
      "The government charge goes to Home Affairs. Our fee is for our work. You see both in writing before you commit to anything.",
    feeCaption: "Example: Student visa (500)",
    feeItem: "Item",
    feePaidTo: "Paid to",
    feeAmount: "Amount",
    feeGovt: "Visa application charge",
    feeGovtTo: "Department of Home Affairs",
    feeGovtAmount: "Confirmed before lodgement",
    feeOurs: "Consultancy service",
    feeOnAssessment: "Quoted after assessment",
    whyItems: [
      {
        title: "We tell you when a case is weak",
        desc: "If your profile has gaps we explain the risk plainly and suggest realistic next steps. Nobody can guarantee an approval, and we never say we can.",
      },
      {
        title: "Bangla or English, your choice",
        desc: "Consultations, document requests and status updates all work in the language you are comfortable with.",
      },
    ],
    faqTitle: "Questions people ask first",
    faqAll: "See all questions",
    ctaTitle: "Talk it through with a consultant",
    ctaSubtitle:
      "Thirty minutes at our office or on a call. Bring your questions and any documents you already have.",
    ctaWhatsapp: "Message on WhatsApp",
  },
  bn: {
    heroTitle: "আপনার অস্ট্রেলিয়ান ভিসা, নিখুঁত প্রস্তুতিতে।",
    heroSubtitle:
      "আমরা আপনার যোগ্যতা যাচাই করি, প্রতিটি কাগজ পরীক্ষা করি এবং আবেদন শেষ হওয়া পর্যন্ত পাশে থাকি, বাংলা বা ইংরেজিতে।",
    ctaEligibility: "যোগ্যতা যাচাই করুন",
    ctaBook: "পরামর্শ বুক করুন",
    heroNotice:
      "বেসরকারি প্রতিষ্ঠান, অস্ট্রেলিয়ান সরকারের অংশ নয়। ভিসার সিদ্ধান্ত একমাত্র হোম অ্যাফেয়ার্স নেয়।",
    finderLabel: "আমি",
    finderUnsureTitle: "কোনটি আপনার জন্য?",
    finderUnsureDesc: "তিনটি ছোট ধাপে জেনে নিন",
    visasTitle: "যে দশটি ভিসায় আমরা কাজ করি",
    visasSubtitle:
      "যেকোনো ভিসা খুলে শর্ত, ধাপ ও কাগজপত্রের তালিকা দেখুন। আবেদন জমার আগে হোম অ্যাফেয়ার্সের তালিকা থেকে সরকারি ফি নিশ্চিত করা হয়।",
    visasAll: "সব ভিসা খুঁজুন",
    processTitle: "জমা দেওয়ার আগে চার ধাপে যাচাই",
    processSubtitle:
      "বেশিরভাগ বিলম্বের কারণ বাদ পড়া বা অমিল তথ্য। প্রতিটি ধাপের কাজ সেগুলো আগেই ধরা।",
    processSteps: [
      {
        title: "প্রোফাইল ও যোগ্যতা",
        desc: "বয়স, শিক্ষা, ইংরেজি স্কোর, পেশা ও পারিবারিক বন্ধন বর্তমান শর্তের সাথে মিলিয়ে দেখি।",
      },
      {
        title: "লিখিত ভিসা পরিকল্পনা ও ফি",
        desc: "সরকারি ফি ও আমাদের ফি আলাদা করে লেখা একটি রোডম্যাপ পাবেন।",
      },
      {
        title: "ডকুমেন্ট অডিট",
        desc: "প্রতিটি সনদ, চাকরির চিঠি ও ব্যাংক স্টেটমেন্ট পড়ে কী ঠিক করতে হবে জানাই।",
      },
      {
        title: "জমা ও ফলো-আপ",
        desc: "আবেদন জমা দিয়ে বায়োমেট্রিক্স, মেডিকেল ও অতিরিক্ত তথ্যের অনুরোধ অনুসরণ করি।",
      },
    ],
    fileTitle: "স্টুডেন্ট ভিসা (৫০০)",
    fileCaption: "একটি নমুনা ফাইল, ক্লায়েন্ট পোর্টালে যেমন দেখবেন",
    fileNote: "স্পন্সরের ব্যাংক স্টেটমেন্ট ৪ মাসের। অনুগ্রহ করে ৬ মাসের আপলোড করুন।",
    fileNoteFrom: "আপনার পরামর্শদাতার নোট",
    feeTitle: "দুটি ফি, কখনো একসাথে মেশানো নয়",
    feeSubtitle:
      "সরকারি ফি যায় হোম অ্যাফেয়ার্সে। আমাদের ফি আমাদের কাজের জন্য। সিদ্ধান্ত নেওয়ার আগেই দুটিই লিখিতভাবে পাবেন।",
    feeCaption: "উদাহরণ: স্টুডেন্ট ভিসা (৫০০)",
    feeItem: "খাত",
    feePaidTo: "যাকে দেবেন",
    feeAmount: "পরিমাণ",
    feeGovt: "ভিসা আবেদন ফি",
    feeGovtTo: "ডিপার্টমেন্ট অব হোম অ্যাফেয়ার্স",
    feeGovtAmount: "জমার আগে নিশ্চিত করা হয়",
    feeOurs: "কনসালট্যান্সি সেবা",
    feeOnAssessment: "মূল্যায়নের পর জানানো হয়",
    whyItems: [
      {
        title: "দুর্বলতা থাকলে সরাসরি বলি",
        desc: "প্রোফাইলে ঘাটতি থাকলে ঝুঁকি স্পষ্ট করে জানাই এবং বাস্তবসম্মত পরবর্তী পদক্ষেপ বলি। ভিসার গ্যারান্টি কেউ দিতে পারে না, আমরাও দিই না।",
      },
      {
        title: "বাংলা বা ইংরেজি, আপনার পছন্দ",
        desc: "পরামর্শ, কাগজপত্রের অনুরোধ ও আবেদনের অগ্রগতি, সবই আপনার স্বাচ্ছন্দ্যের ভাষায়।",
      },
    ],
    faqTitle: "শুরুতেই যা সবাই জানতে চান",
    faqAll: "সব প্রশ্ন দেখুন",
    ctaTitle: "একজন পরামর্শদাতার সাথে কথা বলুন",
    ctaSubtitle:
      "আমাদের অফিসে বা কলে ত্রিশ মিনিট। আপনার প্রশ্ন ও হাতে থাকা কাগজপত্র নিয়ে আসুন।",
    ctaWhatsapp: "হোয়াটসঅ্যাপে মেসেজ দিন",
  },
};

const SAMPLE_STATUSES = ["APPROVED", "APPROVED", "PENDING", "APPROVED", "PENDING", "REJECTED"];

const statusStyles: Record<string, string> = {
  APPROVED: "bg-emerald-100 text-emerald-900",
  PENDING: "bg-gold-100 text-gold-600",
  REJECTED: "bg-red-100 text-red-800",
};

export function HomeClient({ visas, faqs, fromDatabase }: HomeClientProps) {
  const siteSettings = useSiteSettings();
  const { lang } = useLanguage();
  const t = copy[lang];

  const [purposeKey, setPurposeKey] = React.useState(VISA_PURPOSES[0].key);
  const [heroParallax, setHeroParallax] = React.useState({ x: 0, y: 0 });

  function handleHeroMove(e: React.MouseEvent<HTMLElement>) {
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    setHeroParallax({ x: Math.round(-nx * 18), y: Math.round(-ny * 10) });
  }

  function handleHeroLeave() {
    setHeroParallax({ x: 0, y: 0 });
  }

  const purpose = VISA_PURPOSES.find((p) => p.key === purposeKey) ?? VISA_PURPOSES[0];
  const matches = visas.filter((v) => purpose.categories.includes(v.category));
  const studentVisa = visas.find((v) => v.slug === "student-visa-500") ?? visas[0];

  return (
    <div className="w-full overflow-x-clip">
      {/* Hero: the headline sits in the open sky above Sydney Harbour */}
      <section
        onMouseMove={handleHeroMove}
        onMouseLeave={handleHeroLeave}
        className="relative bg-sky"
      >
        <div
          aria-hidden="true"
          className="absolute inset-x-0 bottom-0 top-[44rem] bg-(--harbour) sm:hidden"
        />
        <div
          aria-hidden="true"
          className="hero-sky-mask absolute inset-x-0 top-[21rem] h-[26rem] overflow-hidden sm:bottom-0 sm:top-[10rem] sm:h-auto lg:top-20"
        >
          <div
            className="h-full w-full transition-transform duration-300 ease-out will-change-transform"
            style={{
              transform: `translate3d(${heroParallax.x}px, ${heroParallax.y}px, 0) scale(1.04)`,
            }}
          >
            <Image
              src={photos.harbourFerry.src}
              alt=""
              fill
              priority
              sizes="(max-width: 640px) 624px, 100vw"
              className="hero-photo object-cover object-[4%_0%] sm:object-top"
            />
          </div>
        </div>

        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl pt-10 sm:pt-12">
            <h1
              className={`animate-fade-up text-[2.75rem] font-semibold leading-[0.98] tracking-tight text-navy-950 ${lang === "bn" ? "sm:text-[3.5rem]" : "sm:text-6xl lg:text-7xl"}`}
            >
              {t.heroTitle}
            </h1>
            <p className="animate-fade-up anim-delay-1 mt-4 max-w-xl text-lg leading-snug text-navy-950 sm:text-xl">
              {t.heroSubtitle}
            </p>
            <div className="animate-fade-up anim-delay-2 mt-6 flex flex-wrap gap-3">
              <Link
                href="/eligibility"
                className={buttonClasses({
                  variant: "gold",
                  size: "lg",
                  className: "animate-wattle-pulse btn-shimmer",
                })}
              >
                {t.ctaEligibility}
              </Link>
              <Link
                href="/book-consultation"
                className={buttonClasses({ variant: "secondary", size: "lg" })}
              >
                {t.ctaBook}
              </Link>
            </div>
          </div>

          {/* Visa finder */}
          <div className="animate-fade-up anim-delay-3 pb-8 pt-64 sm:pt-72">
            <Tilt3D maxTilt={3.5} scale={1.008} className="rounded-xl">
            <div className="rounded-xl bg-white p-5 shadow-[0_24px_60px_-20px_rgba(6,38,47,0.55)] sm:p-6">
              <div
                role="group"
                aria-label={lang === "bn" ? "আপনার লক্ষ্য" : "What you want to do"}
                className="flex flex-wrap items-center gap-2"
              >
                <span className="mr-1 w-full text-lg font-semibold text-navy-950 sm:w-auto">
                  {t.finderLabel}
                </span>
                {VISA_PURPOSES.map((p) => {
                  const active = p.key === purpose.key;
                  return (
                    <button
                      key={p.key}
                      type="button"
                      aria-pressed={active}
                      onClick={() => setPurposeKey(p.key)}
                      className={[
                        "h-11 cursor-pointer rounded-full px-4 text-base font-medium transition-all duration-200 active:scale-[0.97]",
                        "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy-900",
                        active
                          ? "bg-navy-900 text-white shadow-sm"
                          : "bg-ivory-100 text-navy-900 hover:bg-navy-900/15",
                      ].join(" ")}
                    >
                      {p.goal[lang]}
                    </button>
                  );
                })}
              </div>

              <ul
                key={purpose.key}
                className="animate-tab-in mt-4 grid gap-x-6 border-t border-border-subtle pt-2 sm:grid-cols-2 lg:grid-cols-4 lg:pt-4"
              >
                {matches.map((visa) => (
                  <li key={visa.id}>
                    <Link
                      href={`/visas/${visa.slug}`}
                      className="group flex h-full min-h-16 items-center gap-3 rounded-md py-2 text-navy-900 transition-transform duration-200 hover:translate-x-1 focus-visible:outline-2 focus-visible:outline-navy-900"
                    >
                      <VisaCode subclass={visa.subclass} />
                      <span className="text-base font-medium leading-tight group-hover:underline">
                        {visaDisplayTitle(visa, lang)}
                      </span>
                    </Link>
                  </li>
                ))}
                <li>
                  <Link
                    href="/eligibility"
                    className="group flex h-full min-h-16 items-center justify-between gap-2 rounded-md py-2 transition-transform duration-200 hover:translate-x-1 focus-visible:outline-2 focus-visible:outline-navy-900"
                  >
                    <span className="leading-tight">
                      <span className="block font-medium text-navy-900 group-hover:underline">
                        {t.finderUnsureTitle}
                      </span>
                      <span className="text-sm text-ink-600">{t.finderUnsureDesc}</span>
                    </span>
                    <ChevronRight
                      className="h-5 w-5 shrink-0 text-navy-700 transition-transform duration-200 group-hover:translate-x-1"
                      aria-hidden="true"
                    />
                  </Link>
                </li>
              </ul>
            </div>
            </Tilt3D>
            <p className="mx-auto mt-4 w-fit rounded-full bg-navy-950/75 px-4 py-1.5 text-center text-sm text-white">
              {t.heroNotice}
            </p>
          </div>
        </div>
      </section>

      {/* Every visa, grouped by purpose */}
      <section
        id="visas"
        data-source={fromDatabase ? "database" : "fallback"}
        className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-24 lg:px-8"
      >
        <Reveal>
          <div className="flex flex-wrap items-end justify-between gap-6">
            <div className="max-w-2xl">
              <h2 className="text-3xl font-semibold tracking-tight text-navy-950 sm:text-5xl">
                {t.visasTitle}
              </h2>
              <p className="mt-4 text-base leading-relaxed text-ink-600 sm:text-lg">
                {t.visasSubtitle}
              </p>
            </div>
            <Link href="/visas" className={buttonClasses({ variant: "secondary", size: "md" })}>
              {t.visasAll}
            </Link>
          </div>
        </Reveal>

        <div className="mt-12 space-y-14 sm:mt-16 sm:space-y-20">
          {VISA_PURPOSES.map((group) => {
            const groupVisas = visas.filter((v) => group.categories.includes(v.category));
            if (groupVisas.length === 0) return null;
            return (
              <Reveal key={group.key}>
                <div className="grid gap-x-12 gap-y-4 lg:grid-cols-12">
                  <div className="lg:col-span-4">
                    <div className="lg:sticky lg:top-24">
                      <Tilt3D maxTilt={8} scale={1.02} className="rounded-xl shadow-lg">
                        <div className="group relative aspect-[16/9] overflow-hidden rounded-xl bg-sky lg:aspect-[4/3]">
                          <Image
                            src={group.photo.src}
                            alt={group.photo.alt}
                            fill
                            sizes="(max-width: 1024px) 100vw, 400px"
                            className="img-zoom object-cover"
                            style={{ objectPosition: group.photo.position }}
                          />
                        </div>
                      </Tilt3D>
                      <h3 className="mt-4 text-2xl font-semibold leading-tight text-navy-950">
                        {group.heading[lang]}
                      </h3>
                      <p className="mt-1 text-ink-600">{group.note[lang]}</p>
                    </div>
                  </div>
                  <ul className="lg:col-span-8 lg:-mt-6">
                    {groupVisas.map((visa) => (
                      <VisaRow key={visa.id} visa={visa} />
                    ))}
                  </ul>
                </div>
              </Reveal>
            );
          })}
        </div>
      </section>

      {/* Process, shown next to the client's own view of a file */}
      <section id="process" className="bg-navy-900 text-white">
        <div className="mx-auto grid max-w-7xl gap-12 px-4 py-16 sm:px-6 sm:py-24 lg:grid-cols-12 lg:px-8">
          <div className="lg:col-span-6">
            <h2 className="text-3xl font-semibold tracking-tight sm:text-5xl">{t.processTitle}</h2>
            <p className="mt-4 max-w-lg text-base leading-relaxed text-slate-200 sm:text-lg">
              {t.processSubtitle}
            </p>
            <ol className="mt-10">
              {t.processSteps.map((step, idx) => (
                <Reveal key={step.title} delayMs={idx * 90}>
                  <li className="relative grid grid-cols-[2.75rem_1fr] gap-4 pb-8 last:pb-0">
                    {idx < t.processSteps.length - 1 ? (
                      <span
                        aria-hidden="true"
                        className="absolute bottom-0 left-[1.3125rem] top-11 w-0.5 bg-white/20"
                      />
                    ) : null}
                    <span
                      aria-hidden="true"
                      className="flex h-11 w-11 items-center justify-center rounded-full bg-gold-500 text-xl font-bold text-navy-950 shadow-md transition-transform duration-300 hover:scale-110"
                    >
                      {(idx + 1).toLocaleString(lang === "bn" ? "bn-BD" : "en")}
                    </span>
                    <div className="pt-1.5">
                      <h3 className="text-xl font-semibold leading-snug">{step.title}</h3>
                      <p className="mt-1 max-w-md leading-relaxed text-slate-200">{step.desc}</p>
                    </div>
                  </li>
                </Reveal>
              ))}
            </ol>
          </div>

          <Reveal direction="scale" delayMs={160} className="self-center lg:col-span-6 lg:pl-6">
            <figure>
              <Tilt3D maxTilt={8} scale={1.02} className="rounded-xl">
              <div className="preserve-3d rounded-xl bg-white p-5 text-ink-900 shadow-2xl sm:p-7 lg:animate-float-subtle">
                <p className="depth-3d-sm text-xl font-semibold text-navy-950">{t.fileTitle}</p>
                <ul className="mt-3 divide-y divide-border-subtle">
                  {studentVisa?.documents.slice(0, SAMPLE_STATUSES.length).map((doc, idx) => {
                    const status = SAMPLE_STATUSES[idx];
                    return (
                      <li key={doc.name} className="py-3">
                        <div className="flex items-start justify-between gap-4">
                          <span className="font-medium leading-snug text-navy-950">{doc.name}</span>
                          <span
                            className={`depth-3d-sm shrink-0 rounded px-2 py-0.5 text-sm font-medium shadow-xs ${statusStyles[status]}`}
                          >
                            {formatDocumentStatus(status, lang)}
                          </span>
                        </div>
                        {status === "REJECTED" ? (
                          <p className="depth-3d-md mt-2 rounded-md border border-gold-500/30 bg-ivory-100 px-3 py-2 text-sm leading-relaxed text-ink-700 shadow-md">
                            <span className="font-semibold text-navy-950">{t.fileNoteFrom}:</span>{" "}
                            {t.fileNote}
                          </p>
                        ) : null}
                      </li>
                    );
                  })}
                </ul>
              </div>
              </Tilt3D>
              <figcaption className="mt-3 text-sm text-slate-200">{t.fileCaption}</figcaption>
            </figure>
          </Reveal>
        </div>
      </section>

      {/* Fees and how we work */}
      <section id="why-us" className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-24 lg:px-8">
        <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-14">
          <Reveal direction="left" className="lg:col-span-7">
            <h2 className="text-3xl font-semibold tracking-tight text-navy-950 sm:text-5xl">
              {t.feeTitle}
            </h2>
            <p className="mt-4 max-w-xl text-base leading-relaxed text-ink-600 sm:text-lg">
              {t.feeSubtitle}
            </p>
            <table className="mt-8 w-full text-left">
              <caption className="pb-3 text-left font-semibold text-navy-950">
                {t.feeCaption}
              </caption>
              <thead className="text-sm text-ink-600">
                <tr className="border-b-2 border-navy-900">
                  <th scope="col" className="py-2 pr-4 font-medium">{t.feeItem}</th>
                  <th scope="col" className="hidden py-2 pr-4 font-medium sm:table-cell">
                    {t.feePaidTo}
                  </th>
                  <th scope="col" className="py-2 text-right font-medium">{t.feeAmount}</th>
                </tr>
              </thead>
              <tbody className="align-top text-navy-950">
                <tr className="border-b border-border-subtle">
                  <th scope="row" className="py-4 pr-4 font-medium">
                    {t.feeGovt}
                    <span className="block text-sm font-normal text-ink-600 sm:hidden">
                      {t.feeGovtTo}
                    </span>
                  </th>
                  <td className="hidden py-4 pr-4 text-ink-700 sm:table-cell">{t.feeGovtTo}</td>
                  <td className="py-4 text-right font-semibold">{t.feeGovtAmount}</td>
                </tr>
                <tr className="border-b border-border-subtle">
                  <th scope="row" className="py-4 pr-4 font-medium">
                    {t.feeOurs}
                    <span className="block text-sm font-normal text-ink-600 sm:hidden">
                      {lang === "bn" ? siteSettings.agencyNameBn : siteSettings.agencyName}
                    </span>
                  </th>
                  <td className="hidden py-4 pr-4 text-ink-700 sm:table-cell">
                    {lang === "bn" ? siteSettings.agencyNameBn : siteSettings.agencyName}
                  </td>
                  <td className="py-4 text-right font-semibold">
                    {studentVisa?.serviceChargeLabel || t.feeOnAssessment}
                  </td>
                </tr>
              </tbody>
            </table>
          </Reveal>
          <Reveal direction="right" delayMs={140} className="lg:col-span-5">
            <Tilt3D maxTilt={7} scale={1.02} className="rounded-xl shadow-xl">
              <div className="group relative aspect-[4/3] overflow-hidden rounded-xl bg-sky lg:aspect-[4/5]">
                <Image
                  src={photos.consultation.src}
                  alt={photos.consultation.alt}
                  fill
                  sizes="(max-width: 1024px) 100vw, 500px"
                  className="img-zoom object-cover"
                  style={{ objectPosition: photos.consultation.position }}
                />
              </div>
            </Tilt3D>
          </Reveal>
        </div>

        <div className="mt-14 grid gap-10 sm:grid-cols-2 lg:gap-14">
          {t.whyItems.map((item, idx) => (
            <Reveal key={item.title} delayMs={idx * 100}>
              <div>
                <h3 className="text-2xl font-semibold leading-tight text-navy-950">{item.title}</h3>
                <p className="mt-2 max-w-prose leading-relaxed text-ink-600">{item.desc}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="border-t border-border-subtle bg-white">
        <div className="mx-auto grid max-w-7xl gap-8 px-4 py-16 sm:px-6 sm:py-24 lg:grid-cols-12 lg:px-8">
          <div className="lg:col-span-4">
            <h2 className="text-3xl font-semibold tracking-tight text-navy-950 sm:text-4xl">
              {t.faqTitle}
            </h2>
            <Link
              href="/faq"
              className={buttonClasses({ variant: "secondary", size: "md", className: "mt-6" })}
            >
              {t.faqAll}
            </Link>
          </div>
          <div className="lg:col-span-8 lg:-mt-4">
            <FaqList faqs={faqs} />
          </div>
        </div>
      </section>

      {/* Consultation */}
      <section id="consultation" className="relative overflow-hidden bg-navy-950 text-white">
        <Image
          src={photos.operaDusk.src}
          alt=""
          fill
          sizes="100vw"
          className="hero-photo object-cover"
          style={{ objectPosition: photos.operaDusk.position }}
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-navy-950/70 lg:bg-transparent lg:bg-linear-to-r lg:from-navy-950/85 lg:from-30% lg:to-navy-950/10"
        />
        <div className="relative mx-auto max-w-7xl px-4 py-20 sm:px-6 sm:py-28 lg:px-8">
          <Reveal>
          <div className="max-w-xl">
            <h2 className="text-3xl font-semibold tracking-tight sm:text-5xl">{t.ctaTitle}</h2>
            <p className="mt-4 text-lg leading-relaxed text-slate-100">{t.ctaSubtitle}</p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link
                href="/book-consultation"
                className={buttonClasses({
                  variant: "gold",
                  size: "lg",
                  className: "animate-wattle-pulse btn-shimmer",
                })}
              >
                {t.ctaBook}
              </Link>
              <a
                href={`https://wa.me/${siteSettings.whatsappNumber}?text=${encodeURIComponent(siteSettings.whatsappDefaultMessage)}`}
                target="_blank"
                rel="noopener noreferrer"
                className={buttonClasses({ variant: "outlineDark", size: "lg" })}
              >
                <MessageCircle className="h-4 w-4" aria-hidden="true" />
                {t.ctaWhatsapp}
              </a>
            </div>
            <ul className="mt-10 space-y-3">
              <li className="flex items-center gap-3">
                <Phone className="h-4 w-4 shrink-0 text-gold-400" aria-hidden="true" />
                <a href={siteSettings.phoneHref} className="hover:underline">
                  {siteSettings.phone}
                </a>
              </li>
              <li className="flex items-center gap-3">
                <Mail className="h-4 w-4 shrink-0 text-gold-400" aria-hidden="true" />
                <a href={`mailto:${siteSettings.email}`} className="break-all hover:underline">
                  {siteSettings.email}
                </a>
              </li>
              <li className="flex items-start gap-3">
                <MapPin className="mt-1 h-4 w-4 shrink-0 text-gold-400" aria-hidden="true" />
                {lang === "bn" ? siteSettings.addressBn : siteSettings.address}
              </li>
            </ul>
          </div>
          </Reveal>
        </div>
      </section>
    </div>
  );
}
