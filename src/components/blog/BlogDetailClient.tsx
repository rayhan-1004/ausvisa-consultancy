"use client";

import Link from "next/link";
import { ArrowLeft, ArrowRight, Calendar, Clock, User } from "lucide-react";
import { useLanguage } from "@/components/i18n/LanguageProvider";
import type { BlogDetailItem, BlogListItem } from "@/lib/public-data";
import { Badge } from "@/components/ui/Badge";
import { buttonClasses } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";

function renderArticleBlocks(content: string) {
  const blocks = content
    .split(/\n\n+/)
    .map((b) => b.trim())
    .filter(Boolean);

  return blocks.map((block, index) => {
    if (block.startsWith("### ")) {
      return (
        <h2
          key={index}
          className="mt-7 font-serif text-xl font-semibold text-navy-900"
        >
          {block.replace(/^###\s+/, "")}
        </h2>
      );
    }

    if (block.startsWith("- ") || block.startsWith("1. ")) {
      const lines = block.split("\n").map((l) => l.trim());
      return (
        <ul
          key={index}
          className="mt-3 list-disc space-y-2 pl-5 text-sm leading-relaxed text-ink-700 sm:text-base"
        >
          {lines.map((line, i) => (
            <li key={i}>{line.replace(/^(-|\d+\.)\s+/, "").replace(/\*\*/g, "")}</li>
          ))}
        </ul>
      );
    }

    if (block.startsWith("*") && block.endsWith("*")) {
      return (
        <p
          key={index}
          className="mt-6 rounded-md border border-border-subtle bg-ivory-50 p-4 text-xs italic leading-relaxed text-ink-600"
        >
          {block.replace(/^\*|\*$/g, "")}
        </p>
      );
    }

    return (
      <p
        key={index}
        className="mt-4 text-sm leading-relaxed text-ink-700 sm:text-base"
      >
        {block}
      </p>
    );
  });
}

export function BlogDetailClient({
  post,
  relatedPosts,
}: {
  post: BlogDetailItem;
  relatedPosts: BlogListItem[];
}) {
  const { lang } = useLanguage();
  const title = lang === "bn" && post.titleBn ? post.titleBn : post.title;
  const excerpt = lang === "bn" && post.excerptBn ? post.excerptBn : post.excerpt;
  const dateText = post.publishedAt
    ? new Date(post.publishedAt).toLocaleDateString("en-AU", {
        year: "numeric",
        month: "long",
        day: "numeric",
      })
    : null;

  return (
    <div data-source="database" className="w-full overflow-x-clip pb-20">
      {/* Header */}
      <section className="bg-navy-950 text-white">
        <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
          <Link
            href="/blog"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-gold-400 hover:text-gold-300 transition-colors"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            {lang === "bn" ? "সব ব্লগ প্রবন্ধে ফিরে যান" : "Back to Blog"}
          </Link>

          <div className="mt-4 flex flex-wrap items-center gap-3 text-xs text-slate-300">
            {post.category ? <Badge variant="gold">{post.category}</Badge> : null}
            {dateText ? (
              <span className="inline-flex items-center gap-1">
                <Calendar className="h-3.5 w-3.5 text-gold-400" aria-hidden="true" />
                {dateText}
              </span>
            ) : null}
            <span className="inline-flex items-center gap-1">
              <Clock className="h-3.5 w-3.5 text-gold-400" aria-hidden="true" />
              {post.readTimeMins} min read
            </span>
            {post.authorName ? (
              <span className="inline-flex items-center gap-1">
                <User className="h-3.5 w-3.5 text-gold-400" aria-hidden="true" />
                {post.authorName}
              </span>
            ) : null}
          </div>

          <h1 className="mt-3 font-serif text-2xl font-semibold leading-tight tracking-tight sm:text-4xl">
            {title}
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-slate-300 sm:text-base">
            {excerpt}
          </p>
        </div>
      </section>

      {/* Article Body */}
      <article className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
        <Card className="p-6 sm:p-10">
          {lang === "bn" ? (
            <div className="mb-4 rounded-md border border-border-subtle bg-ivory-50 px-4 py-2.5 text-xs text-ink-600">
              মূল প্রবন্ধটি ইংরেজিতে প্রকাশিত; বাংলা সারসংক্ষেপ উপরে দেওয়া হয়েছে।
            </div>
          ) : null}
          <div>{renderArticleBlocks(post.content)}</div>
        </Card>

        {/* Consultation CTA */}
        <div className="mt-8 rounded-lg border border-gold-500/30 bg-navy-950 p-6 text-white shadow-sm sm:p-8">
          <h2 className="font-serif text-xl font-semibold text-white">
            {lang === "bn"
              ? "আপনার প্রোফাইল অনুযায়ী ব্যক্তিগত পরামর্শ চান?"
              : "Need Case-Specific Guidance?"}
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-slate-300">
            {lang === "bn"
              ? "আমাদের পরামর্শদাতার সাথে কথা বলে আপনার উপযুক্ত অস্ট্রেলিয়ান ভিসা পথ জেনে নিন।"
              : "Speak with our private advisory desk to assess your eligibility and prepare a complete document checklist."}
          </p>
          <div className="mt-5 flex flex-col gap-3 sm:flex-row">
            <Link
              href="/book-consultation"
              className={buttonClasses({ variant: "gold", size: "md" })}
            >
              {lang === "bn" ? "পরামর্শ বুক করুন" : "Book Consultation"}
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <Link
              href="/visas"
              className={buttonClasses({ variant: "outlineDark", size: "md" })}
            >
              {lang === "bn" ? "ভিসা ক্যাটাগরি দেখুন" : "Explore Visa Pathways"}
            </Link>
          </div>
        </div>

        {/* Related Posts */}
        {relatedPosts.length > 0 ? (
          <section className="mt-12">
            <h2 className="font-serif text-2xl font-semibold text-navy-900">
              {lang === "bn" ? "আরও পড়ুন" : "Related Articles"}
            </h2>
            <div className="mt-5 grid gap-5 sm:grid-cols-3">
              {relatedPosts.map((rel) => (
                <Card key={rel.id} className="flex flex-col justify-between p-5">
                  <div>
                    {rel.category ? (
                      <Badge variant="neutral" className="mb-2">
                        {rel.category}
                      </Badge>
                    ) : null}
                    <h3 className="font-serif text-base font-semibold text-navy-900">
                      <Link
                        href={`/blog/${rel.slug}`}
                        className="hover:text-gold-600 transition-colors"
                      >
                        {lang === "bn" && rel.titleBn ? rel.titleBn : rel.title}
                      </Link>
                    </h3>
                  </div>
                  <Link
                    href={`/blog/${rel.slug}`}
                    className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-gold-600 hover:text-navy-900"
                  >
                    {lang === "bn" ? "পড়ুন" : "Read more"}
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                </Card>
              ))}
            </div>
          </section>
        ) : null}
      </article>
    </div>
  );
}
