"use client";

import React, { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, X, ZoomIn, ZoomOut } from "lucide-react";
import type { EvidenceReview } from "@/lib/testimonials";
import { getCategoryLabel } from "@/lib/testimonials";

interface EvidencePhotoModalProps {
  reviews: EvidenceReview[];
  selectedIndex: number | null;
  onSelectIndex: (index: number) => void;
  onClose: () => void;
}

export function EvidencePhotoModal({
  reviews,
  selectedIndex,
  onSelectIndex,
  onClose,
}: EvidencePhotoModalProps) {
  const [zoomed, setZoomed] = useState(false);

  useEffect(() => {
    if (selectedIndex === null) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowLeft") {
        onSelectIndex((selectedIndex - 1 + reviews.length) % reviews.length);
      }
      if (e.key === "ArrowRight") {
        onSelectIndex((selectedIndex + 1) % reviews.length);
      }
    };
    window.addEventListener("keydown", handleKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", handleKey);
      document.body.style.overflow = "";
    };
  }, [selectedIndex, reviews.length, onSelectIndex, onClose]);

  useEffect(() => {
    setZoomed(false);
  }, [selectedIndex]);

  if (selectedIndex === null || !reviews[selectedIndex]) return null;
  const item = reviews[selectedIndex];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Original photographic evidence for ${item.id}`}
      className="fixed inset-0 z-50 flex items-center justify-center bg-v2v-deep/95 backdrop-blur-md p-3 sm:p-6"
      onClick={onClose}
    >
      <div
        className="relative max-w-6xl w-full max-h-[94vh] flex flex-col rounded-3xl bg-v2v-deep text-white overflow-hidden border border-white/15 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-white/10">
          <div className="min-w-0">
            <span className="text-xs font-bold uppercase tracking-wider text-purple-200">
              {item.id} • {getCategoryLabel(item.category)} • {item.evidenceLabel}
            </span>
            <h2 className="text-base sm:text-lg font-extrabold truncate">
              {item.title}
            </h2>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setZoomed((z) => !z)}
              aria-label={zoomed ? "Zoom out" : "Zoom in"}
              className="rounded-xl bg-white/10 hover:bg-white/20 p-2 text-white transition-colors"
            >
              {zoomed ? <ZoomOut className="h-4 w-4" /> : <ZoomIn className="h-4 w-4" />}
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close evidence viewer"
              className="rounded-xl bg-v2v-primary hover:bg-v2v-primary-hover p-2 text-white transition-colors"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="relative flex-1 flex items-center justify-center p-4 bg-black/30 overflow-auto">
          {reviews.length > 1 && (
            <button
              type="button"
              onClick={() =>
                onSelectIndex((selectedIndex - 1 + reviews.length) % reviews.length)
              }
              aria-label="Previous evidence photograph"
              className="absolute left-3 z-10 rounded-full bg-white/90 hover:bg-white p-2.5 text-v2v-deep shadow-lg"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
          )}

          <img
            src={item.evidenceImage}
            alt={`${item.evidenceLabel} for ${item.id}`}
            onClick={() => setZoomed((z) => !z)}
            className={`rounded-xl object-contain transition-transform duration-300 ${
              zoomed ? "scale-150 cursor-zoom-out" : "max-h-[70vh] w-auto cursor-zoom-in"
            }`}
          />

          {reviews.length > 1 && (
            <button
              type="button"
              onClick={() => onSelectIndex((selectedIndex + 1) % reviews.length)}
              aria-label="Next evidence photograph"
              className="absolute right-3 z-10 rounded-full bg-white/90 hover:bg-white p-2.5 text-v2v-deep shadow-lg"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
          )}
        </div>

        <div className="px-5 py-3 border-t border-white/10 flex flex-wrap items-center justify-between gap-2 text-xs text-purple-200">
          <span>Source: {item.evidenceSourcePath}</span>
          <span>
            {item.evidenceReused
              ? "Reused category engagement photograph"
              : "Unique category engagement photograph"}
          </span>
        </div>
      </div>
    </div>
  );
}
