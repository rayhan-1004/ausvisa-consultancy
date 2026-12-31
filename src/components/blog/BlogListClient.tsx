"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { photoForBlogCategory, photos } from "@/config/photos";
import { FilterPills } from "@/components/ui/FilterPills";
import { PageHero } from "@/components/ui/PageHero";
import { SearchField } from "@/components/ui/SearchField";
import { useLanguage } from "@/components/i18n/LanguageProvider";
import type { BlogListItem } from "@/lib/public-data";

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
      <PageHero
        photo={photos.libraryAisle}
        title={lang === "bn" ? "ব্লগ ও ভিসা প্রস্তুতি গাইড" : "Guides for your visa file"}
        intro={
          lang === "bn"
            ? "স্টুডেন্ট ভিসা, স্কিলড মাইগ্রেশন, ভিজিটর ভিসা এবং IELTS/PTE প্রস্তুতি বিষয়ক ব্যবহারিক নির্দেশিকা।"
            : "Practical articles on Genuine Student statements, skilled visas, visitor documents, sponsorship and English tests."
        }
      />

      <section
        data-source="database"
        className="mx-auto max-w-7xl px-4 py-10 pb-24 sm:px-6 sm:py-14 lg:px-8"
      >
        <div className="grid gap-4 lg:grid-cols-[1fr_20rem] lg:items-start">
          <FilterPills
            label={lang === "bn" ? "প্রবন্ধের বিষয়" : "Article topics"}
            options={categories.map((cat) => ({
              key: cat,
              label: cat === "ALL" ? (lang === "bn" ? "সব প্রবন্ধ" : "All articles") : cat,
            }))}
            value={selectedCategory}
            onChange={setSelectedCategory}
          />
          <SearchField
            label={lang === "bn" ? "প্রবন্ধ খুঁজুন" : "Search articles"}
            placeholder={lang === "bn" ? "প্রবন্ধ খুঁজুন" : "Search articles"}
            value={query}
            onChange={setQuery}
          />
        </div>

        {filtered.length === 0 ? (
          <p className="mt-10 text-lg text-ink-700">
            {lang === "bn"
              ? "কোনো প্রবন্ধ পাওয়া যায়নি। অন্য শব্দ দিয়ে খুঁজুন।"
              : "No article matches that search. Try a different word."}
          </p>
        ) : (
          <ul className="mt-10 grid gap-x-8 gap-y-12 md:grid-cols-2 lg:grid-cols-3">
            {filtered.map((post) => {
              const title = lang === "bn" && post.titleBn ? post.titleBn : post.title;
              const excerpt = lang === "bn" && post.excerptBn ? post.excerptBn : post.excerpt;
              const photo = photoForBlogCategory(post.category);
              const dateText = post.publishedAt
                ? new Date(post.publishedAt).toLocaleDateString(
                    lang === "bn" ? "bn-BD" : "en-AU",
                    { year: "numeric", month: "short", day: "numeric", timeZone: "Asia/Dhaka" }
                  )
                : null;

              return (
                <li key={post.id} className="group relative">
                  <div className="relative aspect-[3/2] overflow-hidden rounded-xl bg-sky">
                    <Image
                      src={photo.src}
                      alt=""
                      fill
                      sizes="(max-width: 768px) 100vw, 400px"
                      className="object-cover"
                      style={{ objectPosition: photo.position }}
                    />
                  </div>
                  <h2 className="mt-4 text-xl font-semibold leading-snug text-navy-950">
                    <Link
                      href={`/blog/${post.slug}`}
                      className="underline-offset-4 after:absolute after:inset-0 group-hover:underline"
                    >
                      {title}
                    </Link>
                  </h2>
                  <p className="mt-2 line-clamp-3 leading-relaxed text-ink-600">{excerpt}</p>
                  <p className="mt-3 flex flex-wrap gap-x-4 text-sm text-ink-600">
                    {post.category ? (
                      <span className="font-medium text-navy-800">{post.category}</span>
                    ) : null}
                    {dateText ? <span>{dateText}</span> : null}
                    <span>
                      {lang === "bn"
                        ? `${post.readTimeMins.toLocaleString("bn-BD")} মিনিট`
                        : `${post.readTimeMins} min read`}
                    </span>
                  </p>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </div>
  );
}
