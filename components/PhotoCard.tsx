"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Eye, Maximize2, MessageSquare, Star } from "lucide-react";
import type { PhotoDTO } from "@/types";

interface PhotoCardProps {
  photo: PhotoDTO;
  onQuickPreview?: (photo: PhotoDTO) => void;
  masonry?: boolean;
}

export function PhotoCard({ photo, onQuickPreview, masonry = false }: PhotoCardProps) {
  const [loaded, setLoaded] = useState(false);

  return (
    <article className="group relative rounded-2xl bg-white shadow-card hover:shadow-card-hover transition-all duration-300 overflow-hidden border border-slate-100">
      <div
        className={`relative overflow-hidden bg-surface-secondary ${
          masonry ? "" : "aspect-[4/3]"
        }`}
      >
        {!loaded && (
          <div className="absolute inset-0 animate-pulse bg-gradient-to-br from-slate-200 to-slate-100" />
        )}
        <Link href={`/photo/${photo.id}`} className="block w-full h-full">
          <img
            src={photo.thumbnailUrl}
            alt={photo.title}
            loading="lazy"
            decoding="async"
            onLoad={() => setLoaded(true)}
            className={`w-full ${
              masonry ? "h-auto" : "h-full object-cover"
            } transition-transform duration-500 group-hover:scale-105 ${
              loaded ? "opacity-100" : "opacity-0"
            }`}
          />
        </Link>

        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-navy/80 via-navy/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

        {photo.category && (
          <span className="absolute top-3 left-3 rounded-full bg-navy/80 backdrop-blur-md px-3 py-1 text-xs font-medium text-white border border-white/15">
            {photo.category.name}
          </span>
        )}

        {onQuickPreview && (
          <button
            type="button"
            onClick={() => onQuickPreview(photo)}
            aria-label={`Quick preview ${photo.title}`}
            className="absolute top-3 right-3 rounded-full bg-white/90 hover:bg-white text-navy p-2 shadow-md opacity-0 group-hover:opacity-100 transition-all duration-200 focus:opacity-100"
          >
            <Maximize2 className="h-4 w-4" />
          </button>
        )}

        <div className="pointer-events-none absolute bottom-3 left-3 right-3 flex items-center justify-between text-white opacity-0 group-hover:opacity-100 transition-opacity duration-300 text-xs">
          <span className="inline-flex items-center gap-1 rounded-full bg-black/50 backdrop-blur px-2.5 py-1">
            <Eye className="h-3.5 w-3.5 text-cyan" />
            {photo.viewCount}
          </span>
          <span className="inline-flex items-center gap-1 rounded-full bg-black/50 backdrop-blur px-2.5 py-1">
            <MessageSquare className="h-3.5 w-3.5 text-cyan" />
            {photo.reviewCount} {photo.reviewCount === 1 ? "review" : "reviews"}
          </span>
        </div>
      </div>

      <div className="p-4">
        <Link
          href={`/photo/${photo.id}`}
          className="block font-display font-semibold text-navy-light hover:text-royal transition-colors line-clamp-1 text-base"
        >
          {photo.title}
        </Link>

        <div className="mt-2 flex items-center justify-between text-xs text-slate-500">
          <div className="flex items-center gap-1.5">
            <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
            <span className="font-semibold text-navy-light">
              {photo.reviewCount > 0 ? photo.averageRating.toFixed(1) : "New"}
            </span>
            <span>({photo.reviewCount})</span>
          </div>
          <span>
            {photo.width}×{photo.height}
          </span>
        </div>
      </div>
    </article>
  );
}
