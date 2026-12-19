"use client";

import React, { useEffect } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight, ExternalLink, Star, X } from "lucide-react";
import type { PhotoDTO } from "@/types";

interface LightboxModalProps {
  photo: PhotoDTO | null;
  onClose: () => void;
  onPrev?: () => void;
  onNext?: () => void;
}

export function LightboxModal({ photo, onClose, onPrev, onNext }: LightboxModalProps) {
  useEffect(() => {
    if (!photo) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowLeft" && onPrev) onPrev();
      if (e.key === "ArrowRight" && onNext) onNext();
    };
    window.addEventListener("keydown", handleKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", handleKey);
      document.body.style.overflow = "";
    };
  }, [photo, onClose, onPrev, onNext]);

  if (!photo) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={photo.title}
      className="fixed inset-0 z-50 flex items-center justify-center bg-navy/95 backdrop-blur-md p-4"
      onClick={onClose}
    >
      <div
        className="relative max-w-6xl w-full max-h-[92vh] flex flex-col items-center"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="w-full flex items-center justify-between text-white pb-3">
          <div>
            <h2 className="font-display font-semibold text-lg">{photo.title}</h2>
            <p className="text-xs text-white/70">
              {photo.category?.name ?? "Uncategorized"} • {photo.width}×{photo.height}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Link
              href={`/photo/${photo.id}`}
              className="inline-flex items-center gap-1.5 rounded-lg bg-royal hover:bg-royal-hover px-3.5 py-2 text-xs font-semibold text-white transition-colors"
            >
              Full Details & Reviews
              <ExternalLink className="h-3.5 w-3.5" />
            </Link>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close viewer"
              className="rounded-lg bg-white/10 hover:bg-white/20 p-2 text-white transition-colors"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        <div className="relative w-full flex items-center justify-center">
          {onPrev && (
            <button
              type="button"
              onClick={onPrev}
              aria-label="Previous photograph"
              className="absolute left-2 z-10 rounded-full bg-black/50 hover:bg-black/75 p-2.5 text-white transition-colors"
            >
              <ChevronLeft className="h-6 w-6" />
            </button>
          )}
          <img
            src={photo.originalUrl}
            alt={photo.title}
            className="max-h-[76vh] w-auto max-w-full rounded-xl object-contain shadow-2xl"
          />
          {onNext && (
            <button
              type="button"
              onClick={onNext}
              aria-label="Next photograph"
              className="absolute right-2 z-10 rounded-full bg-black/50 hover:bg-black/75 p-2.5 text-white transition-colors"
            >
              <ChevronRight className="h-6 w-6" />
            </button>
          )}
        </div>

        <div className="mt-3 flex items-center gap-4 text-sm text-white/80">
          <span className="inline-flex items-center gap-1">
            <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
            {photo.reviewCount > 0 ? photo.averageRating.toFixed(1) : "No ratings yet"} (
            {photo.reviewCount} reviews)
          </span>
        </div>
      </div>
    </div>
  );
}
