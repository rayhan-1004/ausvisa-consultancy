"use client";

import Link from "next/link";
import { ArrowRight, Quote, Scale, Star } from "lucide-react";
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

interface StoryItem {
  id: string;
  slug: string;
  title: string;
  clientLabel: string;
  summary: string;
  outcomeNote: string | null;
  timeline: string | null;
  visaType: { slug: string; subclass: string; title: string } | null;
}

interface TestimonialItem {
  id: string;
  clientName: string;
  clientRole: string | null;
  visaLabel: string | null;
  quote: string;
  rating: number;
}

export function SuccessStoriesClient({
  stories,
  testimonials,
}: {
  stories: StoryItem[];
  testimonials: TestimonialItem[];
}) {
  const { lang } = useLanguage();

  return (
    <div data-source="database" className="w-full overflow-x-clip">
      <section className="bg-navy-950 text-white">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="gold">
              {lang === "bn" ? "কেস স্টাডি ও অভিজ্ঞতা" : "Case Studies & Client Feedback"}
            </Badge>
            <Badge variant="demo">DEMO CONTENT</Badge>
          </div>
          <h1 className="mt-3 font-serif text-3xl font-semibold tracking-tight sm:text-4xl">
            {lang === "bn"
              ? "সাফল্যের গল্প ও ক্লায়েন্ট মতামত"
              : "Success Stories & Testimonials"}
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-slate-300 sm:text-base">
            {lang === "bn"
              ? "নিচের কেস স্টাডি ও মতামতগুলো প্রদর্শনী (DEMO) হিসেবে যুক্ত করা হয়েছে। প্রতিটি ভিসা আবেদন স্বতন্ত্রভাবে ডিপার্টমেন্ট অব হোম অ্যাফেয়ার্স মূল্যায়ন করে।"
              : "Illustrative demo case studies and testimonials showing how structured document preparation supports clear applications."}
          </p>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 py-10 pb-24 sm:px-6 sm:py-14 lg:px-8">
        {/* Legal reminder */}
        <div className="mb-10 flex items-start gap-3 rounded-lg border border-amber-200 bg-amber-50/70 p-4 text-xs leading-relaxed text-amber-950">
          <Scale className="mt-0.5 h-4 w-4 shrink-0 text-amber-800" aria-hidden="true" />
          <p>
            {lang === "bn"
              ? "বিজ্ঞপ্তি: এখানে প্রদর্শিত সব কেস স্টাডি ও রিভিউ নমুনা (DEMO) ডেটা। অতীতের কোনো উদাহরণ ভবিষ্যতের ভিসা অনুমোদনের গ্যারান্টি দেয় না।"
              : "Notice: All case studies and testimonials shown below are clearly marked DEMO entries for preview purposes. Past or illustrative cases never guarantee future visa outcomes, which are decided solely by the Australian Department of Home Affairs."}
          </p>
        </div>

        {/* Case Studies */}
        <h2 className="font-serif text-2xl font-semibold text-navy-900 sm:text-3xl">
          {lang === "bn" ? "নমুনা কেস স্টাডি" : "Case Studies (Demo)"}
        </h2>
        <div className="mt-6 grid gap-6 md:grid-cols-2">
          {stories.map((story) => (
            <Card key={story.id} className="flex flex-col justify-between">
              <CardHeader>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  {story.visaType ? (
                    <Badge variant="navy">{story.visaType.subclass}</Badge>
                  ) : null}
                  {story.timeline ? (
                    <span className="text-xs font-medium text-gold-600">
                      {story.timeline}
                    </span>
                  ) : null}
                </div>
                <CardTitle className="mt-3 text-lg">{story.title}</CardTitle>
                <CardDescription>{story.clientLabel}</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3 text-sm leading-relaxed text-ink-700">
                <p>{story.summary}</p>
                {story.outcomeNote ? (
                  <p className="rounded bg-ivory-50 px-3 py-2 text-xs text-ink-600">
                    {story.outcomeNote}
                  </p>
                ) : null}
                {story.visaType ? (
                  <Link
                    href={`/visas/${story.visaType.slug}`}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-navy-900 hover:text-gold-600"
                  >
                    {lang === "bn" ? "সংশ্লিষ্ট ভিসা দেখুন" : "View Visa Pathway"}
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                ) : null}
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Testimonials */}
        <h2 className="mt-14 font-serif text-2xl font-semibold text-navy-900 sm:text-3xl">
          {lang === "bn" ? "ক্লায়েন্ট মতামত (নমুনা)" : "Client Testimonials (Demo)"}
        </h2>
        <div className="mt-6 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {testimonials.map((t) => (
            <Card key={t.id} className="flex flex-col justify-between p-6">
              <div>
                <div className="flex items-center justify-between">
                  <Quote className="h-5 w-5 text-gold-500" aria-hidden="true" />
                  <div className="flex items-center gap-0.5 text-gold-500" aria-label={`${t.rating} out of 5 stars`}>
                    {Array.from({ length: t.rating }).map((_, idx) => (
                      <Star
                        key={idx}
                        className="h-3.5 w-3.5 fill-current"
                        aria-hidden="true"
                      />
                    ))}
                  </div>
                </div>
                <p className="mt-4 text-sm leading-relaxed text-ink-700">
                  &ldquo;{t.quote}&rdquo;
                </p>
              </div>
              <div className="mt-5 border-t border-border-subtle pt-4">
                <p className="text-sm font-semibold text-navy-900">{t.clientName}</p>
                {t.clientRole ? (
                  <p className="text-xs text-ink-600">{t.clientRole}</p>
                ) : null}
                {t.visaLabel ? (
                  <Badge variant="neutral" className="mt-2">
                    {t.visaLabel}
                  </Badge>
                ) : null}
              </div>
            </Card>
          ))}
        </div>

        {/* CTA */}
        <div className="mt-14 rounded-lg bg-navy-900 p-6 text-white sm:p-8">
          <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <h2 className="font-serif text-xl font-semibold sm:text-2xl">
                {lang === "bn"
                  ? "আপনার আবেদন সঠিকভাবে প্রস্তুত করতে চান?"
                  : "Ready to Prepare Your File Properly?"}
              </h2>
              <p className="mt-1 text-sm text-slate-300">
                {lang === "bn"
                  ? "প্রাথমিক পরামর্শের জন্য আজই যোগাযোগ করুন।"
                  : "Book a private consultation to review your visa options."}
              </p>
            </div>
            <Link
              href="/book-consultation"
              className={buttonClasses({ variant: "gold", size: "lg" })}
            >
              {lang === "bn" ? "পরামর্শ বুক করুন" : "Book Consultation"}
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
