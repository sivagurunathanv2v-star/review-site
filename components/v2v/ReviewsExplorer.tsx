"use client";

import React, { useMemo, useState } from "react";
import { ChevronLeft, ChevronRight, Search } from "lucide-react";
import type { StakeholderSlug } from "@/types/v2v";
import type { EvidenceReview } from "@/lib/testimonials";
import { ReviewCard } from "./ReviewCard";
import { EvidencePhotoModal } from "./EvidencePhotoModal";

interface ReviewsExplorerProps {
  reviewsByCategory: Record<StakeholderSlug, EvidenceReview[]>;
}

const TABS: { slug: StakeholderSlug | "all"; label: string }[] = [
  { slug: "all", label: "All Reviews" },
  { slug: "students", label: "Students" },
  { slug: "farmers", label: "Farmers" },
  { slug: "bulk-buyers", label: "Bulk Buyers" },
  { slug: "msme", label: "MSME" },
  { slug: "customers", label: "Customers" },
];

const PER_PAGE = 12;

export function ReviewsExplorer({ reviewsByCategory }: ReviewsExplorerProps) {
  const [activeTab, setActiveTab] = useState<StakeholderSlug | "all">("all");
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const [evidenceIndex, setEvidenceIndex] = useState<number | null>(null);

  const allList = useMemo(() => {
    const order: StakeholderSlug[] = [
      "students",
      "farmers",
      "bulk-buyers",
      "msme",
      "customers",
    ];
    return order.flatMap((slug) => reviewsByCategory[slug]);
  }, [reviewsByCategory]);

  const filtered = useMemo(() => {
    const base =
      activeTab === "all"
        ? allList
        : reviewsByCategory[activeTab];
    const q = query.trim().toLowerCase();
    if (!q) return base;
    return base.filter(
      (r) =>
        r.title.toLowerCase().includes(q) ||
        r.review.toLowerCase().includes(q) ||
        r.evidenceSourcePath.toLowerCase().includes(q) ||
        r.id.toLowerCase().includes(q)
    );
  }, [allList, reviewsByCategory, activeTab, query]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PER_PAGE));
  const safePage = Math.min(page, totalPages);
  const pageItems = filtered.slice(
    (safePage - 1) * PER_PAGE,
    safePage * PER_PAGE
  );

  return (
    <div className="space-y-8">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 rounded-2xl bg-white p-4 shadow-card border border-purple-100">
        <div className="flex flex-wrap gap-2">
          {TABS.map((t) => {
            const count =
              t.slug === "all"
                ? allList.length
                : reviewsByCategory[t.slug].length;
            return (
              <button
                key={t.slug}
                type="button"
                onClick={() => {
                  setActiveTab(t.slug);
                  setPage(1);
                }}
                className={`rounded-full px-4 py-2 text-xs font-bold transition-colors ${
                  activeTab === t.slug
                    ? "bg-v2v-primary text-white shadow-sm"
                    : "bg-v2v-bg text-v2v-text hover:bg-v2v-soft"
                }`}
              >
                {t.label} ({count})
              </button>
            );
          })}
        </div>

        <div className="relative w-full lg:w-72">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <input
            type="search"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setPage(1);
            }}
            placeholder="Search 95 reviews..."
            aria-label="Search stakeholder reviews"
            className="w-full rounded-xl border border-purple-100 pl-10 pr-4 py-2 text-sm focus:border-v2v-primary focus:outline-none"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {pageItems.map((rev) => {
          const fullIdx = filtered.findIndex((x) => x.id === rev.id);
          return (
            <ReviewCard
              key={rev.id}
              review={rev}
              onOpenEvidence={() => setEvidenceIndex(fullIdx >= 0 ? fullIdx : 0)}
            />
          );
        })}
      </div>

      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-3 pt-2">
          <button
            type="button"
            disabled={safePage <= 1}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            className="inline-flex items-center gap-1 rounded-full border border-purple-200 bg-white px-4 py-2 text-xs font-bold text-v2v-text disabled:opacity-40 hover:bg-v2v-soft"
          >
            <ChevronLeft className="h-4 w-4" />
            Previous
          </button>
          <span className="text-xs font-semibold text-slate-600">
            Page {safePage} of {totalPages} ({filtered.length} matching reviews)
          </span>
          <button
            type="button"
            disabled={safePage >= totalPages}
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            className="inline-flex items-center gap-1 rounded-full border border-purple-200 bg-white px-4 py-2 text-xs font-bold text-v2v-text disabled:opacity-40 hover:bg-v2v-soft"
          >
            Next
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      )}

      <EvidencePhotoModal
        reviews={filtered}
        selectedIndex={evidenceIndex}
        onSelectIndex={setEvidenceIndex}
        onClose={() => setEvidenceIndex(null)}
      />
    </div>
  );
}
