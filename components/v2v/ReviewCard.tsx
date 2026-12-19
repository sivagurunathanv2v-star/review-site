"use client";

import { Maximize2, Star } from "lucide-react";
import type { EvidenceReview } from "@/lib/testimonials";
import { getCategoryLabel } from "@/lib/testimonials";

interface ReviewCardProps {
  review: EvidenceReview;
  onOpenEvidence?: (review: EvidenceReview) => void;
}

export function ReviewCard({ review, onOpenEvidence }: ReviewCardProps) {
  const categoryLabel = getCategoryLabel(review.category);

  return (
    <article className="grid grid-cols-1 sm:grid-cols-12 rounded-2xl bg-white overflow-hidden shadow-card hover:shadow-card-hover transition-shadow border border-purple-100">
      {/* LEFT SIDE: Photographic Evidence */}
      <div className="sm:col-span-5 bg-v2v-soft/50 flex flex-col justify-between p-3 border-b sm:border-b-0 sm:border-r border-purple-100">
        <button
          type="button"
          onClick={() => onOpenEvidence?.(review)}
          aria-label={`Open original photograph for ${review.id}`}
          className="group relative w-full aspect-[4/3] rounded-xl overflow-hidden bg-v2v-deep focus:outline-none focus:ring-2 focus:ring-v2v-primary"
        >
          <img
            src={review.evidenceThumbnail}
            alt={`${review.evidenceLabel} – ${review.title}`}
            loading="lazy"
            decoding="async"
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
          <div className="absolute inset-0 bg-v2v-deep/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white text-v2v-deep px-3 py-1.5 text-xs font-bold shadow">
              <Maximize2 className="h-3.5 w-3.5" />
              View Original
            </span>
          </div>
        </button>

        <div className="mt-2.5 flex items-center justify-between gap-2">
          <span className="text-[11px] font-semibold text-v2v-deep/80 truncate">
            {review.evidenceLabel}
          </span>
          {onOpenEvidence && (
            <button
              type="button"
              onClick={() => onOpenEvidence(review)}
              className="text-[11px] font-bold text-v2v-primary hover:underline shrink-0"
            >
              View Original Photograph
            </button>
          )}
        </div>
      </div>

      {/* RIGHT SIDE: Review Details */}
      <div className="sm:col-span-7 p-4 sm:p-5 flex flex-col justify-between">
        <div>
          <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
            <span className="inline-block rounded-full bg-v2v-soft px-2.5 py-0.5 text-[11px] font-extrabold text-v2v-primary">
              {review.id}
            </span>
            <span className="rounded-full bg-amber-50 text-amber-800 border border-amber-200 px-2.5 py-0.5 text-[10px] font-semibold">
              {review.verificationStatus === "approved"
                ? "Verified Review"
                : "Sample Draft – Pending Approval"}
            </span>
          </div>

          <h3 className="font-bold text-base text-v2v-text leading-snug">
            {review.title}
          </h3>

          <p className="mt-2 text-sm text-slate-600 leading-relaxed">
            {review.review}
          </p>
        </div>

        <div className="mt-4 pt-3 border-t border-purple-50 space-y-1 text-xs">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="font-semibold text-v2v-primary">
              Category: {categoryLabel}
            </span>
            {review.rating !== null && (
              <span className="inline-flex items-center gap-1 font-bold text-v2v-text">
                <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                {review.rating.toFixed(1)}
              </span>
            )}
          </div>
          {review.reviewer && (
            <p className="text-slate-600 font-medium">
              Reviewer: {review.reviewer}
            </p>
          )}
          <p className="text-[11px] text-slate-400 truncate">
            Evidence: {review.evidenceSourcePath}
            {review.evidenceReused ? " (Reused engagement photo)" : ""}
          </p>
        </div>
      </div>
    </article>
  );
}
