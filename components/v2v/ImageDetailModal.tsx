"use client";

import React, { useEffect, useState } from "react";
import {
  ChevronLeft,
  ChevronRight,
  Maximize2,
  Minimize2,
  X,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import type { ManifestImage } from "@/types/v2v";
import type { EvidenceReview } from "@/lib/testimonials";
import { ReviewCarousel } from "./ReviewCarousel";

interface ImageDetailModalProps {
  images: ManifestImage[];
  selectedIndex: number | null;
  categoryTitle: string;
  reviews: EvidenceReview[];
  onSelectIndex: (index: number) => void;
  onClose: () => void;
}

export function ImageDetailModal({
  images,
  selectedIndex,
  categoryTitle,
  reviews,
  onSelectIndex,
  onClose,
}: ImageDetailModalProps) {
  const [zoomed, setZoomed] = useState(false);
  const [fullscreen, setFullscreen] = useState(false);

  useEffect(() => {
    if (selectedIndex === null) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowLeft") {
        onSelectIndex((selectedIndex - 1 + images.length) % images.length);
      }
      if (e.key === "ArrowRight") {
        onSelectIndex((selectedIndex + 1) % images.length);
      }
    };
    window.addEventListener("keydown", handleKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", handleKey);
      document.body.style.overflow = "";
    };
  }, [selectedIndex, images.length, onSelectIndex, onClose]);

  useEffect(() => {
    setZoomed(false);
  }, [selectedIndex]);

  if (selectedIndex === null || !images[selectedIndex]) return null;

  const current = images[selectedIndex];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`${current.title} detail view`}
      className="fixed inset-0 z-50 flex items-center justify-center bg-v2v-deep/90 backdrop-blur-md p-2 sm:p-6"
      onClick={onClose}
    >
      <div
        className={`relative w-full ${
          fullscreen ? "max-w-7xl h-[94vh]" : "max-w-6xl max-h-[92vh]"
        } rounded-3xl bg-white shadow-2xl overflow-hidden flex flex-col`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Bar */}
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-purple-100 bg-v2v-bg">
          <div className="min-w-0">
            <span className="text-xs font-bold uppercase tracking-wider text-v2v-primary">
              {categoryTitle}
            </span>
            <h2 className="text-base sm:text-lg font-extrabold text-v2v-text truncate">
              {current.title}
            </h2>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setZoomed((z) => !z)}
              aria-label={zoomed ? "Zoom out" : "Zoom in"}
              className="rounded-xl border border-purple-200 bg-white hover:bg-v2v-soft p-2 text-v2v-text transition-colors"
            >
              {zoomed ? <ZoomOut className="h-4 w-4" /> : <ZoomIn className="h-4 w-4" />}
            </button>
            <button
              type="button"
              onClick={() => setFullscreen((f) => !f)}
              aria-label={fullscreen ? "Exit full screen" : "Full screen"}
              className="rounded-xl border border-purple-200 bg-white hover:bg-v2v-soft p-2 text-v2v-text transition-colors"
            >
              {fullscreen ? (
                <Minimize2 className="h-4 w-4" />
              ) : (
                <Maximize2 className="h-4 w-4" />
              )}
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close detail modal"
              className="rounded-xl bg-v2v-primary hover:bg-v2v-primary-hover p-2 text-white transition-colors"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Body: Left Photo + Right Reviews */}
        <div className="flex-1 overflow-y-auto grid grid-cols-1 lg:grid-cols-12">
          {/* Left: Large Photo + Prev/Next + Thumbnails */}
          <div className="lg:col-span-7 bg-v2v-deep flex flex-col justify-between p-4">
            <div className="relative flex-1 flex items-center justify-center min-h-[280px] sm:min-h-[380px] overflow-hidden rounded-2xl bg-black/30">
              <button
                type="button"
                onClick={() =>
                  onSelectIndex((selectedIndex - 1 + images.length) % images.length)
                }
                aria-label="Previous photograph"
                className="absolute left-3 z-10 rounded-full bg-white/90 hover:bg-white p-2.5 text-v2v-deep shadow-lg transition-colors"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>

              <div className="overflow-auto max-h-[54vh] w-full flex items-center justify-center">
                <img
                  src={current.originalUrl}
                  alt={current.title}
                  className={`rounded-xl object-contain transition-transform duration-300 ${
                    zoomed ? "scale-150 cursor-zoom-out" : "max-h-[52vh] w-auto cursor-zoom-in"
                  }`}
                  onClick={() => setZoomed((z) => !z)}
                />
              </div>

              <button
                type="button"
                onClick={() => onSelectIndex((selectedIndex + 1) % images.length)}
                aria-label="Next photograph"
                className="absolute right-3 z-10 rounded-full bg-white/90 hover:bg-white p-2.5 text-v2v-deep shadow-lg transition-colors"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
            </div>

            {/* Thumbnail Strip */}
            <div className="mt-3 flex items-center gap-2 overflow-x-auto pb-1">
              {images.map((img, idx) => (
                <button
                  key={img.id}
                  type="button"
                  onClick={() => onSelectIndex(idx)}
                  aria-label={`View ${img.title}`}
                  className={`relative h-14 w-20 rounded-lg overflow-hidden shrink-0 border-2 transition-all ${
                    idx === selectedIndex
                      ? "border-v2v-accent scale-105"
                      : "border-transparent opacity-60 hover:opacity-100"
                  }`}
                >
                  <img
                    src={img.thumbnailUrl}
                    alt={img.title}
                    className="h-full w-full object-cover"
                  />
                </button>
              ))}
            </div>
          </div>

          {/* Right: Category-Consistent Review Section */}
          <div className="lg:col-span-5 p-6 flex flex-col justify-between bg-white">
            <div className="space-y-4 h-full flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between text-xs text-slate-500 mb-3">
                  <span>
                    Photo {selectedIndex + 1} of {images.length}
                  </span>
                  <span>
                    {current.width} × {current.height}
                  </span>
                </div>

                <ReviewCarousel
                  key={current.category}
                  reviews={reviews}
                  categoryLabel={categoryTitle}
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
