"use client";

import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { photoForBlogCategory } from "@/config/photos";
import { PageHero } from "@/components/ui/PageHero";
import { useLanguage } from "@/components/i18n/LanguageProvider";
import type { BlogDetailItem, BlogListItem } from "@/lib/public-data";
import { Badge } from "@/components/ui/Badge";
import { buttonClasses } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";

function renderArticleBlocks(content: string) {
  // Authors often put the paragraph on the line right after its heading.
  const blocks = content
    .replace(/^(###\s.+)\n(?!\n)/gm, "$1\n\n")
    .split(/\n\n+/)
    .map((b) => b.trim())
    .filter(Boolean);

  return blocks.map((block, index) => {
    if (block.startsWith("### ")) {
      return (
        <h2
          key={index}
          className="mt-10 text-2xl font-semibold leading-snug text-navy-950"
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
          className="mt-3 list-disc space-y-2 pl-5 leading-relaxed text-ink-700"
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
          className="mt-8 border-t border-border-subtle pt-5 text-base leading-relaxed text-ink-600"
        >
          {block.replace(/^\*|\*$/g, "")}
        </p>
      );
    }

    return (
      <p
        key={index}
        className="mt-4 leading-relaxed text-ink-700"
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
      <PageHero
        photo={photoForBlogCategory(post.category)}
        title={title}
        intro={excerpt}
        before={
          <Link
            href="/blog"
            className="inline-flex items-center gap-1.5 text-base font-medium text-navy-900 underline-offset-4 hover:underline"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            {lang === "bn" ? "সব প্রবন্ধ" : "All articles"}
          </Link>
        }
      >
        <p className="mt-5 flex flex-wrap gap-x-5 gap-y-1 text-ink-700">
          {post.authorName ? <span className="font-medium">{post.authorName}</span> : null}
          {dateText ? <span>{dateText}</span> : null}
          <span>
            {lang === "bn"
              ? `${post.readTimeMins.toLocaleString("bn-BD")} মিনিট`
              : `${post.readTimeMins} min read`}
          </span>
        </p>
      </PageHero>

      {/* Article Body */}
      <article className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="max-w-prose text-lg">
          {lang === "bn" ? (
            <div className="mb-4 rounded-md border border-border-subtle bg-ivory-50 px-4 py-2.5 text-xs text-ink-600">
              মূল প্রবন্ধটি ইংরেজিতে প্রকাশিত; বাংলা সারসংক্ষেপ উপরে দেওয়া হয়েছে।
            </div>
          ) : null}
          <div>{renderArticleBlocks(post.content)}</div>
        </div>

        {/* Consultation CTA */}
        <div className="mt-12 max-w-3xl rounded-xl bg-navy-900 p-6 text-white sm:p-8">
          <h2 className="font-serif text-xl font-semibold text-white">
            {lang === "bn"
              ? "আপনার প্রোফাইল অনুযায়ী ব্যক্তিগত পরামর্শ চান?"
              : "Need advice on your own case?"}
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
              {lang === "bn" ? "পরামর্শ বুক করুন" : "Book a consultation"}
            </Link>
            <Link
              href="/visas"
              className={buttonClasses({ variant: "outlineDark", size: "md" })}
            >
              {lang === "bn" ? "ভিসা ক্যাটাগরি দেখুন" : "See all visas"}
            </Link>
          </div>
        </div>

        {/* Related Posts */}
        {relatedPosts.length > 0 ? (
          <section className="mt-12">
            <h2 className="font-serif text-2xl font-semibold text-navy-900">
              {lang === "bn" ? "আরও পড়ুন" : "Read next"}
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
                        className="hover:underline transition-colors"
                      >
                        {lang === "bn" && rel.titleBn ? rel.titleBn : rel.title}
                      </Link>
                    </h3>
                  </div>
                  <Link
                    href={`/blog/${rel.slug}`}
                    className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-ink-600 hover:text-navy-900"
                  >
                    {lang === "bn" ? "পড়ুন" : "Read more"}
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
