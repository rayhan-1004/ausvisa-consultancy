"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Plus, Save, Trash2 } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";

interface VisaDocReq {
  id?: string;
  name: string;
  description: string | null;
  isMandatory: boolean;
}

interface AdminVisaItem {
  id: string;
  slug: string;
  subclass: string;
  title: string;
  titleBn: string | null;
  shortDescription: string;
  shortDescriptionBn: string | null;
  governmentFeeNote: string;
  serviceChargeLabel: string | null;
  isServiceChargeDemo: boolean;
  isActive: boolean;
  documentRequirements: VisaDocReq[];
}

interface AdminBlogItem {
  id: string;
  slug: string;
  title: string;
  titleBn: string | null;
  excerpt: string;
  category: string | null;
  isPublished: boolean;
}

interface AdminFaqItem {
  id: string;
  question: string;
  questionBn: string | null;
  answer: string;
  answerBn: string | null;
  category: string;
  isPublished: boolean;
}

interface AdminTestimonialItem {
  id: string;
  clientName: string;
  visaLabel: string | null;
  quote: string;
  isPublished: boolean;
}

interface AdminStoryItem {
  id: string;
  slug: string;
  title: string;
  clientLabel: string;
  summary: string;
  isPublished: boolean;
}

type TabKey = "visas" | "blog" | "faqs" | "testimonials" | "stories";

export function AdminContentClient({
  visas: initialVisas,
  blogs,
  faqs: initialFaqs,
  testimonials,
  stories,
}: {
  visas: AdminVisaItem[];
  blogs: AdminBlogItem[];
  faqs: AdminFaqItem[];
  testimonials: AdminTestimonialItem[];
  stories: AdminStoryItem[];
}) {
  const router = useRouter();
  const [tab, setTab] = React.useState<TabKey>("visas");
  const [visas, setVisas] = React.useState(initialVisas);
  const [faqs, setFaqs] = React.useState(initialFaqs);
  const [busy, setBusy] = React.useState(false);
  const [msg, setMsg] = React.useState<string | null>(null);
  const [err, setErr] = React.useState<string | null>(null);

  // Quick-add form states
  const [newFaqQ, setNewFaqQ] = React.useState("");
  const [newFaqA, setNewFaqA] = React.useState("");
  const [newFaqCat, setNewFaqCat] = React.useState("General");

  const [newBlogTitle, setNewBlogTitle] = React.useState("");
  const [newBlogTitleBn, setNewBlogTitleBn] = React.useState("");
  const [newBlogSlug, setNewBlogSlug] = React.useState("");
  const [newBlogCat, setNewBlogCat] = React.useState("Student Visa");
  const [newBlogExcerpt, setNewBlogExcerpt] = React.useState("");
  const [newBlogContent, setNewBlogContent] = React.useState("");

  const [newTestName, setNewTestName] = React.useState("");
  const [newTestQuote, setNewTestQuote] = React.useState("");
  const [newStoryTitle, setNewStoryTitle] = React.useState("");
  const [newStorySlug, setNewStorySlug] = React.useState("");
  const [newStoryClient, setNewStoryClient] = React.useState("");
  const [newStorySummary, setNewStorySummary] = React.useState("");

  async function apiCall(
    url: string,
    method: string,
    body?: Record<string, unknown>,
    successMsg?: string
  ) {
    setBusy(true);
    setMsg(null);
    setErr(null);
    try {
      const res = await fetch(url, {
        method,
        headers: body ? { "Content-Type": "application/json" } : undefined,
        body: body ? JSON.stringify(body) : undefined,
      });
      const data = await res.json();
      if (!res.ok) {
        setErr(data.error || "Action failed.");
        return false;
      }
      if (successMsg) setMsg(successMsg);
      router.refresh();
      return true;
    } catch {
      setErr("Network error.");
      return false;
    } finally {
      setBusy(false);
    }
  }

  function updateVisaLocal(id: string, patch: Partial<AdminVisaItem>) {
    setVisas((prev) => prev.map((v) => (v.id === id ? { ...v, ...patch } : v)));
  }

  function updateFaqLocal(id: string, patch: Partial<AdminFaqItem>) {
    setFaqs((prev) => prev.map((f) => (f.id === id ? { ...f, ...patch } : f)));
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-2xl font-semibold text-navy-900 sm:text-3xl">
          Content Management
        </h1>
        <p className="mt-1 text-sm text-ink-600">
          Edit visas, document checklists, blog posts, FAQs, testimonials, and
          success stories live without code changes.
        </p>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2">
        {(
          [
            ["visas", `Visa Types (${visas.length})`],
            ["blog", `Blog (${blogs.length})`],
            ["faqs", `FAQs (${faqs.length})`],
            ["testimonials", `Testimonials (${testimonials.length})`],
            ["stories", `Success Stories (${stories.length})`],
          ] as [TabKey, string][]
        ).map(([k, label]) => (
          <button
            key={k}
            type="button"
            onClick={() => {
              setTab(k);
              setMsg(null);
              setErr(null);
            }}
            className={[
              "rounded-md border px-3.5 py-2 text-xs font-semibold cursor-pointer sm:text-sm",
              tab === k
                ? "border-navy-900 bg-navy-900 text-white"
                : "border-border-subtle bg-white text-ink-700 hover:border-navy-900/40",
            ].join(" ")}
          >
            {label}
          </button>
        ))}
      </div>

      {msg ? (
        <div className="rounded-md border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-sm text-emerald-900">
          {msg}
        </div>
      ) : null}
      {err ? (
        <div className="rounded-md border border-red-200 bg-red-50 px-4 py-2.5 text-sm text-red-800">
          {err}
        </div>
      ) : null}

      {/* VISAS TAB */}
      {tab === "visas" ? (
        <div className="space-y-4">
          {visas.map((v) => (
            <Card key={v.id} className="p-4 sm:p-5 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Badge variant="navy">{v.subclass}</Badge>
                  <span className="font-serif text-base font-semibold text-navy-900">
                    {v.title}
                  </span>
                </div>
                <label className="inline-flex items-center gap-2 text-xs font-semibold text-navy-900 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={v.isActive}
                    onChange={(e) =>
                      updateVisaLocal(v.id, { isActive: e.target.checked })
                    }
                  />
                  Active
                </label>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <input
                  value={v.title}
                  onChange={(e) => updateVisaLocal(v.id, { title: e.target.value })}
                  placeholder="Title (EN)"
                  className="h-9 rounded-md border border-border-subtle bg-white px-3 text-xs"
                />
                <input
                  value={v.titleBn ?? ""}
                  onChange={(e) =>
                    updateVisaLocal(v.id, { titleBn: e.target.value })
                  }
                  placeholder="Title (BN)"
                  className="h-9 rounded-md border border-border-subtle bg-white px-3 text-xs"
                />
                <input
                  value={v.serviceChargeLabel ?? ""}
                  onChange={(e) =>
                    updateVisaLocal(v.id, { serviceChargeLabel: e.target.value })
                  }
                  placeholder="Service Charge (e.g. AUD 650 (DEMO))"
                  className="h-9 rounded-md border border-border-subtle bg-white px-3 text-xs"
                />
                <input
                  value={v.governmentFeeNote}
                  onChange={(e) =>
                    updateVisaLocal(v.id, { governmentFeeNote: e.target.value })
                  }
                  placeholder="Government Fee Note"
                  className="h-9 rounded-md border border-border-subtle bg-white px-3 text-xs"
                />
              </div>

              {/* Document requirements editor */}
              <div className="rounded-md border border-border-subtle bg-ivory-50 p-3 space-y-2">
                <div className="flex items-center justify-between">
                  <p className="text-xs font-semibold text-navy-900">
                    Document Checklist ({v.documentRequirements.length})
                  </p>
                  <button
                    type="button"
                    onClick={() =>
                      updateVisaLocal(v.id, {
                        documentRequirements: [
                          ...v.documentRequirements,
                          { name: "", description: "", isMandatory: true },
                        ],
                      })
                    }
                    className="inline-flex items-center gap-1 text-xs font-semibold text-gold-600 hover:text-navy-900 cursor-pointer"
                  >
                    <Plus className="h-3.5 w-3.5" /> Add Requirement
                  </button>
                </div>
                {v.documentRequirements.map((req, idx) => (
                  <div
                    key={req.id || idx}
                    className="flex flex-col gap-2 sm:flex-row sm:items-center"
                  >
                    <input
                      value={req.name}
                      onChange={(e) => {
                        const copy = [...v.documentRequirements];
                        copy[idx] = { ...copy[idx], name: e.target.value };
                        updateVisaLocal(v.id, { documentRequirements: copy });
                      }}
                      placeholder="Document name"
                      className="h-8 flex-1 rounded border border-border-subtle bg-white px-2.5 text-xs"
                    />
                    <label className="inline-flex items-center gap-1 text-xs">
                      <input
                        type="checkbox"
                        checked={req.isMandatory}
                        onChange={(e) => {
                          const copy = [...v.documentRequirements];
                          copy[idx] = {
                            ...copy[idx],
                            isMandatory: e.target.checked,
                          };
                          updateVisaLocal(v.id, { documentRequirements: copy });
                        }}
                      />
                      Required
                    </label>
                    <button
                      type="button"
                      onClick={() => {
                        const copy = v.documentRequirements.filter(
                          (_, i) => i !== idx
                        );
                        updateVisaLocal(v.id, { documentRequirements: copy });
                      }}
                      className="text-xs text-red-700 hover:underline cursor-pointer"
                    >
                      Remove
                    </button>
                  </div>
                ))}
              </div>

              <Button
                variant="primary"
                size="sm"
                disabled={busy}
                onClick={() =>
                  apiCall(
                    `/api/admin/content/visas/${v.id}`,
                    "PATCH",
                    {
                      title: v.title,
                      titleBn: v.titleBn,
                      serviceChargeLabel: v.serviceChargeLabel,
                      governmentFeeNote: v.governmentFeeNote,
                      isActive: v.isActive,
                      documentRequirements: v.documentRequirements.filter(
                        (r) => r.name.trim().length >= 2
                      ),
                    },
                    `Saved ${v.title}.`
                  )
                }
              >
                <Save className="h-3.5 w-3.5" /> Save Visa
              </Button>
            </Card>
          ))}
        </div>
      ) : null}

      {/* BLOG TAB */}
      {tab === "blog" ? (
        <div className="space-y-4">
          <Card className="p-4 sm:p-5 space-y-3">
            <h2 className="font-serif text-base font-semibold text-navy-900">
              Create New Blog Post
            </h2>
            <div className="grid gap-3 sm:grid-cols-2">
              <input
                value={newBlogTitle}
                onChange={(e) => setNewBlogTitle(e.target.value)}
                placeholder="Title (EN) *"
                className="h-9 rounded-md border border-border-subtle px-3 text-xs"
              />
              <input
                value={newBlogTitleBn}
                onChange={(e) => setNewBlogTitleBn(e.target.value)}
                placeholder="Title (BN)"
                className="h-9 rounded-md border border-border-subtle px-3 text-xs"
              />
              <input
                value={newBlogSlug}
                onChange={(e) => setNewBlogSlug(e.target.value)}
                placeholder="slug-like-this *"
                className="h-9 rounded-md border border-border-subtle px-3 text-xs"
              />
              <input
                value={newBlogCat}
                onChange={(e) => setNewBlogCat(e.target.value)}
                placeholder="Category"
                className="h-9 rounded-md border border-border-subtle px-3 text-xs"
              />
            </div>
            <input
              value={newBlogExcerpt}
              onChange={(e) => setNewBlogExcerpt(e.target.value)}
              placeholder="Short excerpt *"
              className="h-9 w-full rounded-md border border-border-subtle px-3 text-xs"
            />
            <textarea
              rows={3}
              value={newBlogContent}
              onChange={(e) => setNewBlogContent(e.target.value)}
              placeholder="Article body *"
              className="w-full rounded-md border border-border-subtle p-3 text-xs"
            />
            <Button
              variant="primary"
              size="sm"
              disabled={busy}
              onClick={async () => {
                const ok = await apiCall(
                  "/api/admin/content/blog",
                  "POST",
                  {
                    title: newBlogTitle,
                    titleBn: newBlogTitleBn || null,
                    slug: newBlogSlug,
                    category: newBlogCat,
                    excerpt: newBlogExcerpt,
                    content: newBlogContent,
                    isPublished: true,
                  },
                  "Blog post created."
                );
                if (ok) {
                  setNewBlogTitle("");
                  setNewBlogTitleBn("");
                  setNewBlogSlug("");
                  setNewBlogExcerpt("");
                  setNewBlogContent("");
                }
              }}
            >
              <Plus className="h-3.5 w-3.5" /> Publish Post
            </Button>
          </Card>

          {blogs.map((b) => (
            <Card key={b.id} className="p-4 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
              <div className="min-w-0">
                <p className="text-sm font-semibold text-navy-900">{b.title}</p>
                <p className="text-xs text-ink-600">
                  /{b.slug} • {b.category || "General"}
                </p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <Button
                  variant="secondary"
                  size="sm"
                  disabled={busy}
                  onClick={() =>
                    apiCall(
                      `/api/admin/content/blog/${b.id}`,
                      "PATCH",
                      { isPublished: !b.isPublished },
                      "Updated publish state."
                    )
                  }
                >
                  {b.isPublished ? "Unpublish" : "Publish"}
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  disabled={busy}
                  onClick={() =>
                    apiCall(
                      `/api/admin/content/blog/${b.id}`,
                      "DELETE",
                      undefined,
                      "Blog post deleted."
                    )
                  }
                  className="text-red-700"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </Button>
              </div>
            </Card>
          ))}
        </div>
      ) : null}

      {/* FAQS TAB */}
      {tab === "faqs" ? (
        <div className="space-y-4">
          <Card className="p-4 space-y-3">
            <h2 className="font-serif text-base font-semibold text-navy-900">
              Add New FAQ
            </h2>
            <div className="grid gap-2 sm:grid-cols-3">
              <input
                value={newFaqQ}
                onChange={(e) => setNewFaqQ(e.target.value)}
                placeholder="Question (EN) *"
                className="h-9 rounded-md border border-border-subtle px-3 text-xs sm:col-span-2"
              />
              <input
                value={newFaqCat}
                onChange={(e) => setNewFaqCat(e.target.value)}
                placeholder="Category"
                className="h-9 rounded-md border border-border-subtle px-3 text-xs"
              />
            </div>
            <textarea
              rows={2}
              value={newFaqA}
              onChange={(e) => setNewFaqA(e.target.value)}
              placeholder="Answer (EN) *"
              className="w-full rounded-md border border-border-subtle p-2.5 text-xs"
            />
            <Button
              variant="primary"
              size="sm"
              disabled={busy}
              onClick={async () => {
                const ok = await apiCall(
                  "/api/admin/content/faqs",
                  "POST",
                  { question: newFaqQ, answer: newFaqA, category: newFaqCat },
                  "FAQ added."
                );
                if (ok) {
                  setNewFaqQ("");
                  setNewFaqA("");
                }
              }}
            >
              <Plus className="h-3.5 w-3.5" /> Add FAQ
            </Button>
          </Card>

          {faqs.map((f) => (
            <Card key={f.id} className="p-4 space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <Badge variant="neutral">{f.category}</Badge>
                <div className="flex items-center gap-2">
                  <label className="inline-flex items-center gap-1 text-xs">
                    <input
                      type="checkbox"
                      checked={f.isPublished}
                      onChange={(e) =>
                        updateFaqLocal(f.id, { isPublished: e.target.checked })
                      }
                    />
                    Active
                  </label>
                  <Button
                    variant="ghost"
                    size="sm"
                    disabled={busy}
                    onClick={() =>
                      apiCall(
                        `/api/admin/content/faqs/${f.id}`,
                        "DELETE",
                        undefined,
                        "FAQ deleted."
                      )
                    }
                    className="text-red-700"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                </div>
              </div>
              <input
                value={f.question}
                onChange={(e) =>
                  updateFaqLocal(f.id, { question: e.target.value })
                }
                className="h-9 w-full rounded-md border border-border-subtle bg-white px-3 text-xs font-medium"
              />
              <textarea
                rows={2}
                value={f.answer}
                onChange={(e) => updateFaqLocal(f.id, { answer: e.target.value })}
                className="w-full rounded-md border border-border-subtle bg-white p-2.5 text-xs"
              />
              <Button
                variant="secondary"
                size="sm"
                disabled={busy}
                onClick={() =>
                  apiCall(
                    `/api/admin/content/faqs/${f.id}`,
                    "PATCH",
                    {
                      question: f.question,
                      answer: f.answer,
                      isPublished: f.isPublished,
                    },
                    "FAQ updated."
                  )
                }
              >
                <Save className="h-3.5 w-3.5" /> Save FAQ
              </Button>
            </Card>
          ))}
        </div>
      ) : null}

      {/* TESTIMONIALS TAB */}
      {tab === "testimonials" ? (
        <div className="space-y-4">
          <Card className="p-4 space-y-2.5">
            <h2 className="font-serif text-base font-semibold text-navy-900">
              Add Testimonial (mark DEMO if sample)
            </h2>
            <input
              value={newTestName}
              onChange={(e) => setNewTestName(e.target.value)}
              placeholder="Client Name (e.g. Name (DEMO))"
              className="h-9 w-full rounded-md border border-border-subtle px-3 text-xs"
            />
            <textarea
              rows={2}
              value={newTestQuote}
              onChange={(e) => setNewTestQuote(e.target.value)}
              placeholder="Quote..."
              className="w-full rounded-md border border-border-subtle p-2.5 text-xs"
            />
            <Button
              variant="primary"
              size="sm"
              disabled={busy}
              onClick={async () => {
                const ok = await apiCall(
                  "/api/admin/content/testimonials",
                  "POST",
                  { clientName: newTestName, quote: newTestQuote },
                  "Testimonial added."
                );
                if (ok) {
                  setNewTestName("");
                  setNewTestQuote("");
                }
              }}
            >
              <Plus className="h-3.5 w-3.5" /> Add Testimonial
            </Button>
          </Card>

          {testimonials.map((t) => (
            <Card key={t.id} className="p-4 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-sm font-semibold text-navy-900">{t.clientName}</p>
                <p className="text-xs text-ink-600">{t.quote}</p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <Button
                  variant="secondary"
                  size="sm"
                  disabled={busy}
                  onClick={() =>
                    apiCall(
                      `/api/admin/content/testimonials/${t.id}`,
                      "PATCH",
                      { isPublished: !t.isPublished },
                      "Testimonial updated."
                    )
                  }
                >
                  {t.isPublished ? "Hide" : "Show"}
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  disabled={busy}
                  onClick={() =>
                    apiCall(
                      `/api/admin/content/testimonials/${t.id}`,
                      "DELETE",
                      undefined,
                      "Testimonial deleted."
                    )
                  }
                  className="text-red-700"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </Button>
              </div>
            </Card>
          ))}
        </div>
      ) : null}

      {/* SUCCESS STORIES TAB */}
      {tab === "stories" ? (
        <div className="space-y-4">
          <Card className="p-4 space-y-2.5">
            <h2 className="font-serif text-base font-semibold text-navy-900">
              Add Success Story (mark DEMO if sample)
            </h2>
            <div className="grid gap-2 sm:grid-cols-3">
              <input
                value={newStoryTitle}
                onChange={(e) => setNewStoryTitle(e.target.value)}
                placeholder="Title *"
                className="h-9 rounded-md border border-border-subtle px-3 text-xs"
              />
              <input
                value={newStorySlug}
                onChange={(e) => setNewStorySlug(e.target.value)}
                placeholder="slug-like-this *"
                className="h-9 rounded-md border border-border-subtle px-3 text-xs"
              />
              <input
                value={newStoryClient}
                onChange={(e) => setNewStoryClient(e.target.value)}
                placeholder="Client label *"
                className="h-9 rounded-md border border-border-subtle px-3 text-xs"
              />
            </div>
            <textarea
              rows={2}
              value={newStorySummary}
              onChange={(e) => setNewStorySummary(e.target.value)}
              placeholder="Summary *"
              className="w-full rounded-md border border-border-subtle p-2.5 text-xs"
            />
            <Button
              variant="primary"
              size="sm"
              disabled={busy}
              onClick={async () => {
                const ok = await apiCall(
                  "/api/admin/content/stories",
                  "POST",
                  {
                    title: newStoryTitle,
                    slug: newStorySlug,
                    clientLabel: newStoryClient,
                    summary: newStorySummary,
                  },
                  "Success story added."
                );
                if (ok) {
                  setNewStoryTitle("");
                  setNewStorySlug("");
                  setNewStoryClient("");
                  setNewStorySummary("");
                }
              }}
            >
              <Plus className="h-3.5 w-3.5" /> Add Story
            </Button>
          </Card>

          {stories.map((s) => (
            <Card key={s.id} className="p-4 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-sm font-semibold text-navy-900">{s.title}</p>
                <p className="text-xs text-ink-600">{s.clientLabel}</p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <Button
                  variant="secondary"
                  size="sm"
                  disabled={busy}
                  onClick={() =>
                    apiCall(
                      `/api/admin/content/stories/${s.id}`,
                      "PATCH",
                      { isPublished: !s.isPublished },
                      "Story updated."
                    )
                  }
                >
                  {s.isPublished ? "Hide" : "Show"}
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  disabled={busy}
                  onClick={() =>
                    apiCall(
                      `/api/admin/content/stories/${s.id}`,
                      "DELETE",
                      undefined,
                      "Story deleted."
                    )
                  }
                  className="text-red-700"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </Button>
              </div>
            </Card>
          ))}
        </div>
      ) : null}
    </div>
  );
}
