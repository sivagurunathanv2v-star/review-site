"use client";

import React, { useMemo, useState } from "react";
import { Grid, ImageOff, LayoutGrid, Search, ZoomIn } from "lucide-react";
import type { ManifestImage } from "@/types/v2v";
import type { EvidenceReview } from "@/lib/testimonials";
import { ImageDetailModal } from "./ImageDetailModal";

interface ImageGridProps {
  images: ManifestImage[];
  categoryTitle: string;
  reviews: EvidenceReview[];
}

export function ImageGrid({ images, categoryTitle, reviews }: ImageGridProps) {
  const [query, setQuery] = useState("");
  const [layout, setLayout] = useState<"grid" | "masonry">("grid");
  const [pageSize, setPageSize] = useState(12);
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return images;
    return images.filter(
      (img) =>
        img.title.toLowerCase().includes(q) ||
        img.filename.toLowerCase().includes(q)
    );
  }, [images, query]);

  const visible = filtered.slice(0, pageSize);

  return (
    <div className="space-y-6">
      {/* Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-2xl bg-white p-4 shadow-card border border-purple-100">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <input
            type="search"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setPageSize(12);
            }}
            placeholder={`Search ${categoryTitle.toLowerCase()} photos...`}
            aria-label={`Search ${categoryTitle} photos`}
            className="w-full rounded-xl border border-purple-100 pl-10 pr-4 py-2 text-sm focus:border-v2v-primary focus:outline-none focus:ring-2 focus:ring-v2v-primary/20"
          />
        </div>

        <div className="flex items-center gap-3">
          <span className="text-xs font-semibold text-slate-500">
            Showing {visible.length} of {filtered.length} photos
          </span>
          <div className="inline-flex rounded-xl border border-purple-100 p-1 bg-v2v-bg">
            <button
              type="button"
              onClick={() => setLayout("grid")}
              aria-label="Grid view"
              className={`rounded-lg p-1.5 transition-colors ${
                layout === "grid"
                  ? "bg-white text-v2v-primary shadow-sm"
                  : "text-slate-500"
              }`}
            >
              <Grid className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => setLayout("masonry")}
              aria-label="Masonry view"
              className={`rounded-lg p-1.5 transition-colors ${
                layout === "masonry"
                  ? "bg-white text-v2v-primary shadow-sm"
                  : "text-slate-500"
              }`}
            >
              <LayoutGrid className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Photos */}
      {filtered.length === 0 ? (
        <div className="rounded-2xl bg-white p-12 text-center shadow-card border border-purple-100">
          <ImageOff className="h-10 w-10 text-purple-300 mx-auto mb-2" />
          <p className="font-bold text-v2v-text">No photographs match your search</p>
          <p className="text-sm text-slate-500 mt-1">
            Try clearing the search query to view all {images.length} photographs.
          </p>
        </div>
      ) : layout === "masonry" ? (
        <div className="v2v-masonry">
          {visible.map((img, idx) => (
            <div key={img.id} className="v2v-masonry-item">
              <PhotoTile
                image={img}
                masonry
                onClick={() => setSelectedIndex(idx)}
              />
            </div>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {visible.map((img, idx) => (
            <PhotoTile
              key={img.id}
              image={img}
              onClick={() => setSelectedIndex(idx)}
            />
          ))}
        </div>
      )}

      {visible.length < filtered.length && (
        <div className="flex justify-center pt-2">
          <button
            type="button"
            onClick={() => setPageSize((s) => s + 12)}
            className="rounded-full bg-v2v-primary hover:bg-v2v-primary-hover px-6 py-2.5 text-sm font-bold text-white shadow-sm transition-colors"
          >
            Load More Photographs ({filtered.length - visible.length} remaining)
          </button>
        </div>
      )}

      <ImageDetailModal
        images={filtered}
        selectedIndex={selectedIndex}
        categoryTitle={categoryTitle}
        reviews={reviews}
        onSelectIndex={setSelectedIndex}
        onClose={() => setSelectedIndex(null)}
      />
    </div>
  );
}

function PhotoTile({
  image,
  masonry = false,
  onClick,
}: {
  image: ManifestImage;
  masonry?: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="group w-full text-left rounded-2xl bg-white overflow-hidden shadow-card hover:shadow-card-hover transition-all duration-300 border border-purple-100 focus:outline-none focus:ring-2 focus:ring-v2v-primary"
    >
      <div
        className={`relative overflow-hidden bg-v2v-soft ${
          masonry ? "" : "aspect-[4/3]"
        }`}
      >
        <img
          src={image.thumbnailUrl}
          alt={image.title}
          loading="lazy"
          decoding="async"
          className={`w-full ${
            masonry ? "h-auto" : "h-full object-cover"
          } transition-transform duration-500 group-hover:scale-105`}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-v2v-deep/75 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end justify-between p-4">
          <span className="text-xs font-bold text-white line-clamp-1">
            {image.title}
          </span>
          <span className="rounded-full bg-white/90 text-v2v-deep p-1.5 shadow">
            <ZoomIn className="h-4 w-4" />
          </span>
        </div>
      </div>
      <div className="p-3.5 flex items-center justify-between gap-2">
        <span className="text-sm font-bold text-v2v-text truncate">
          {image.title}
        </span>
        <span className="text-[11px] font-medium text-slate-400 shrink-0">
          {image.width}×{image.height}
        </span>
      </div>
    </button>
  );
}
