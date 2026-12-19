"use client";

import React, { useState } from "react";
import { ChevronLeft, ChevronRight, Star } from "lucide-react";
import type { EvidenceReview } from "@/lib/testimonials";

interface ReviewCarouselProps {
  reviews: EvidenceReview[];
  categoryLabel: string;
}

export function ReviewCarousel({ reviews, categoryLabel }: ReviewCarouselProps) {
  const [index, setIndex] = useState(0);

  if (reviews.length === 0) {
    return null;
  }

  const current = reviews[index] ?? reviews[0];
  const hasMultiple = reviews.length > 1;

  return (
    <div className="flex flex-col h-full justify-between space-y-4">
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-v2v-soft px-3 py-1 text-xs font-bold text-v2v-primary">
            {categoryLabel} • {current.id}
          </span>

          {current.rating !== null ? (
            <div className="flex items-center gap-1">
              <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
              <span className="text-xs font-bold text-v2v-text">
                {current.rating.toFixed(1)}
              </span>
            </div>
          ) : (
            <span className="rounded-full bg-amber-50 text-amber-800 border border-amber-200 px-2.5 py-0.5 text-[10px] font-semibold">
              Sample Draft – Pending Approval
            </span>
          )}
        </div>

        <h3 className="text-lg font-extrabold text-v2v-text leading-snug">
          {current.title}
        </h3>

        <p className="text-sm text-slate-700 leading-relaxed bg-v2v-bg rounded-2xl p-4 border border-purple-100">
          {current.review}
        </p>

        <div className="rounded-xl bg-v2v-soft/50 p-2.5 border border-purple-100 flex items-center gap-3">
          <img
            src={current.evidenceThumbnail}
            alt={current.evidenceLabel}
            className="h-12 w-16 rounded-lg object-cover shrink-0"
          />
          <div className="min-w-0 text-xs">
            <p className="font-bold text-v2v-text">{current.evidenceLabel}</p>
            <p className="text-slate-500 truncate">{current.evidenceSourcePath}</p>
          </div>
        </div>

        {current.reviewer && (
          <p className="text-xs font-semibold text-v2v-primary">
            — {current.reviewer}
          </p>
        )}
      </div>

      {hasMultiple && (
        <div className="pt-3 border-t border-purple-100 flex items-center justify-between gap-2">
          <span className="text-xs font-semibold text-slate-500">
            Review {index + 1} of {reviews.length}
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() =>
                setIndex((i) => (i - 1 + reviews.length) % reviews.length)
              }
              aria-label="Previous review"
              className="rounded-full border border-purple-200 hover:bg-v2v-soft p-2 text-v2v-primary transition-colors"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => setIndex((i) => (i + 1) % reviews.length)}
              aria-label="Next review"
              className="rounded-full border border-purple-200 hover:bg-v2v-soft p-2 text-v2v-primary transition-colors"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
