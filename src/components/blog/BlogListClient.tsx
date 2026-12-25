"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowRight, Calendar, Clock, Search } from "lucide-react";
import { useLanguage } from "@/components/i18n/LanguageProvider";
import type { BlogListItem } from "@/lib/public-data";
import { Badge } from "@/components/ui/Badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/Card";

export function BlogListClient({ posts }: { posts: BlogListItem[] }) {
  const { lang } = useLanguage();
  const [selectedCategory, setSelectedCategory] = React.useState<string>("ALL");
  const [query, setQuery] = React.useState("");

  const categories = React.useMemo(() => {
    const set = new Set<string>();
    for (const p of posts) {
      if (p.category) set.add(p.category);
    }
    return ["ALL", ...Array.from(set)];
  }, [posts]);

  const filtered = React.useMemo(() => {
    const q = query.trim().toLowerCase();
    return posts.filter((p) => {
      if (selectedCategory !== "ALL" && p.category !== selectedCategory) {
        return false;
      }
      if (!q) return true;
      return (
        p.title.toLowerCase().includes(q) ||
        (p.titleBn?.toLowerCase().includes(q) ?? false) ||
        p.excerpt.toLowerCase().includes(q) ||
        (p.excerptBn?.toLowerCase().includes(q) ?? false) ||
        (p.category?.toLowerCase().includes(q) ?? false)
      );
    });
  }, [posts, selectedCategory, query]);

  return (
    <div className="w-full overflow-x-clip">
      <section className="bg-navy-950 text-white">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
          <p className="text-xs font-semibold uppercase tracking-widest text-gold-400">
            {lang === "bn" ? "অস্ট্রেলিয়ান ভিসা গাইড ও প্রবন্ধ" : "Insights & Migration Guides"}
          </p>
          <h1 className="mt-2 font-serif text-3xl font-semibold tracking-tight sm:text-4xl">
            {lang === "bn" ? "ব্লগ ও ভিসা প্রস্তুতি গাইড" : "Australian Visa Blog"}
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-slate-300 sm:text-base">
            {lang === "bn"
              ? "স্টুডেন্ট ভিসা, স্কিলড মাইগ্রেশন, ভিজিটর ভিসা এবং IELTS/PTE প্রস্তুতি বিষয়ক ব্যবহারিক নির্দেশিকা।"
              : "Practical articles on Genuine Student statements, skilled pathways, visitor documentation, employer sponsorship, and English test planning."}
          </p>
        </div>
      </section>

      <section
        data-source="database"
        className="mx-auto max-w-7xl px-4 py-10 pb-24 sm:px-6 sm:py-14 lg:px-8"
      >
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap gap-2" role="tablist" aria-label="Blog category filter">
            {categories.map((cat) => {
              const active = selectedCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setSelectedCategory(cat)}
                  className={[
                    "rounded-md border px-3.5 py-2 text-xs font-semibold transition-colors cursor-pointer sm:text-sm",
                    active
                      ? "border-navy-900 bg-navy-900 text-white"
                      : "border-border-subtle bg-white text-ink-700 hover:border-navy-900/40 hover:text-navy-900",
                  ].join(" ")}
                >
                  {cat === "ALL" ? (lang === "bn" ? "সব প্রবন্ধ" : "All Articles") : cat}
                </button>
              );
            })}
          </div>

          <div className="relative w-full lg:w-80">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-600"
              aria-hidden="true"
            />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              aria-label={lang === "bn" ? "প্রবন্ধ খুঁজুন" : "Search articles"}
              placeholder={
                lang === "bn" ? "বিষয় বা কিওয়ার্ড লিখুন..." : "Search articles..."
              }
              className="h-11 w-full rounded-md border border-border-subtle bg-white pl-9 pr-3 text-sm text-ink-900 placeholder:text-ink-600/60 focus:border-navy-900 focus:outline-none focus:ring-2 focus:ring-navy-900/20"
            />
          </div>
        </div>

        {filtered.length === 0 ? (
          <Card className="mt-8 p-8 text-center">
            <p className="text-sm text-ink-600">
              {lang === "bn"
                ? "কোনো প্রবন্ধ পাওয়া যায়নি।"
                : "No articles matched your search."}
            </p>
          </Card>
        ) : (
          <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {filtered.map((post) => {
              const title = lang === "bn" && post.titleBn ? post.titleBn : post.title;
              const excerpt =
                lang === "bn" && post.excerptBn ? post.excerptBn : post.excerpt;
              const dateText = post.publishedAt
                ? new Date(post.publishedAt).toLocaleDateString("en-AU", {
                    year: "numeric",
                    month: "short",
                    day: "numeric",
                  })
                : null;

              return (
                <Card
                  key={post.id}
                  className="flex flex-col justify-between transition-shadow hover:shadow-md"
                >
                  <div>
                    <CardHeader>
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        {post.category ? (
                          <Badge variant="gold">{post.category}</Badge>
                        ) : null}
                        <span className="inline-flex items-center gap-1 text-xs text-ink-600">
                          <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                          {post.readTimeMins} min read
                        </span>
                      </div>
                      <CardTitle className="mt-3 text-lg leading-snug">
                        <Link
                          href={`/blog/${post.slug}`}
                          className="hover:text-gold-600 transition-colors"
                        >
                          {title}
                        </Link>
                      </CardTitle>
                      <CardDescription className="mt-2">{excerpt}</CardDescription>
                    </CardHeader>
                    <CardContent className="pt-0">
                      {dateText ? (
                        <p className="inline-flex items-center gap-1.5 text-xs text-ink-600">
                          <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                          {dateText}
                        </p>
                      ) : null}
                    </CardContent>
                  </div>

                  <CardFooter>
                    <Link
                      href={`/blog/${post.slug}`}
                      className="inline-flex items-center gap-1.5 text-sm font-semibold text-navy-900 hover:text-gold-600 transition-colors"
                    >
                      {lang === "bn" ? "সম্পূর্ণ পড়ুন" : "Read Article"}
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </Link>
                  </CardFooter>
                </Card>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
