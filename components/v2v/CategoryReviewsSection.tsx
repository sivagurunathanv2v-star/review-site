"use client";

import React, { useMemo, useState } from "react";
import { ChevronLeft, ChevronRight, Search } from "lucide-react";
import type { EvidenceReview } from "@/lib/testimonials";
import { ReviewCard } from "./ReviewCard";
import { EvidencePhotoModal } from "./EvidencePhotoModal";

interface CategoryReviewsSectionProps {
  reviews: EvidenceReview[];
  title: string;
  subtitle: string;
  perPage?: number;
}

export function CategoryReviewsSection({
  reviews,
  title,
  subtitle,
  perPage = 6,
}: CategoryReviewsSectionProps) {
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const [evidenceIndex, setEvidenceIndex] = useState<number | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return reviews;
    return reviews.filter(
      (r) =>
        r.id.toLowerCase().includes(q) ||
        r.title.toLowerCase().includes(q) ||
        r.review.toLowerCase().includes(q) ||
        r.evidenceSourcePath.toLowerCase().includes(q)
    );
  }, [reviews, query]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / perPage));
  const safePage = Math.min(page, totalPages);
  const pageItems = filtered.slice((safePage - 1) * perPage, safePage * perPage);

  return (
    <section id="reviews" className="pt-8 border-t border-purple-100 space-y-6">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-v2v-text">
            {title}
          </h2>
          <p className="mt-1 text-sm text-slate-600">{subtitle}</p>
        </div>

        <div className="relative w-full md:w-72">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <input
            type="search"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setPage(1);
            }}
            placeholder="Search reviews..."
            aria-label={`Search ${title}`}
            className="w-full rounded-xl border border-purple-100 bg-white pl-10 pr-4 py-2 text-sm focus:border-v2v-primary focus:outline-none"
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
            Page {safePage} of {totalPages} ({filtered.length} reviews)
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
    </section>
  );
}
