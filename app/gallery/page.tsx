"use client";

import React, { Suspense, useCallback, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  Grid,
  ImageOff,
  LayoutGrid,
  Search,
  SlidersHorizontal,
  X,
} from "lucide-react";
import { PhotoCard } from "@/components/PhotoCard";
import { LightboxModal } from "@/components/LightboxModal";
import type { CategoryDTO, CollectionDTO, PhotoDTO } from "@/types";

function GalleryContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [photos, setPhotos] = useState<PhotoDTO[]>([]);
  const [categories, setCategories] = useState<CategoryDTO[]>([]);
  const [collections, setCollections] = useState<CollectionDTO[]>([]);
  const [loading, setLoading] = useState(true);
  const [layout, setLayout] = useState<"grid" | "masonry">("grid");
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  const [q, setQ] = useState(searchParams.get("q") ?? "");
  const [category, setCategory] = useState(searchParams.get("category") ?? "all");
  const [collection, setCollection] = useState(searchParams.get("collection") ?? "all");
  const [minRating, setMinRating] = useState(searchParams.get("minRating") ?? "0");
  const [sort, setSort] = useState(searchParams.get("sort") ?? "newest");
  const [page, setPage] = useState(Number(searchParams.get("page") ?? "1") || 1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCount, setTotalCount] = useState(0);

  useEffect(() => {
    Promise.all([
      fetch("/api/categories").then((r) => r.json()),
      fetch("/api/collections").then((r) => r.json()),
    ])
      .then(([catRes, colRes]) => {
        setCategories(catRes.categories ?? []);
        setCollections(colRes.collections ?? []);
      })
      .catch(() => {});
  }, []);

  const fetchPhotos = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (q.trim()) params.set("q", q.trim());
      if (category !== "all") params.set("category", category);
      if (collection !== "all") params.set("collection", collection);
      if (minRating !== "0") params.set("minRating", minRating);
      params.set("sort", sort);
      params.set("page", String(page));
      params.set("limit", "24");

      const res = await fetch(`/api/photos?${params.toString()}`);
      const data = await res.json();
      setPhotos(data.photos ?? []);
      setTotalPages(data.pagination?.totalPages ?? 1);
      setTotalCount(data.pagination?.total ?? 0);
    } catch {
      setPhotos([]);
    } finally {
      setLoading(false);
    }
  }, [q, category, collection, minRating, sort, page]);

  useEffect(() => {
    fetchPhotos();
  }, [fetchPhotos]);

  const resetFilters = () => {
    setQ("");
    setCategory("all");
    setCollection("all");
    setMinRating("0");
    setSort("newest");
    setPage(1);
    router.replace("/gallery");
  };

  return (
    <div className="min-h-screen bg-surface-secondary">
      <div className="bg-navy text-white py-10 border-b border-white/10">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <h1 className="font-display text-3xl sm:text-4xl font-bold">
            Photo Gallery
          </h1>
          <p className="mt-2 text-sm text-white/75 max-w-2xl">
            Browse all {totalCount} indexed photographs. Filter by category,
            collection, rating, or search by title.
          </p>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8">
        {/* Filter Bar */}
        <div className="rounded-2xl bg-white p-4 sm:p-5 shadow-card border border-slate-100 mb-8 space-y-4">
          <div className="flex flex-col lg:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
              <input
                type="search"
                value={q}
                onChange={(e) => {
                  setQ(e.target.value);
                  setPage(1);
                }}
                placeholder="Search by photo title, folder, or keyword..."
                aria-label="Search gallery"
                className="w-full rounded-xl border border-slate-200 pl-10 pr-4 py-2.5 text-sm focus:border-royal focus:outline-none focus:ring-2 focus:ring-royal/20"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <select
                value={category}
                onChange={(e) => {
                  setCategory(e.target.value);
                  setPage(1);
                }}
                aria-label="Filter by category"
                className="rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm bg-white focus:border-royal focus:outline-none"
              >
                <option value="all">All Categories</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.slug}>
                    {c.name} ({c.photoCount ?? 0})
                  </option>
                ))}
              </select>

              <select
                value={collection}
                onChange={(e) => {
                  setCollection(e.target.value);
                  setPage(1);
                }}
                aria-label="Filter by collection"
                className="rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm bg-white focus:border-royal focus:outline-none"
              >
                <option value="all">All Collections</option>
                {collections.map((c) => (
                  <option key={c.id} value={c.slug}>
                    {c.name} ({c.photoCount ?? 0})
                  </option>
                ))}
              </select>

              <select
                value={minRating}
                onChange={(e) => {
                  setMinRating(e.target.value);
                  setPage(1);
                }}
                aria-label="Minimum rating"
                className="rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm bg-white focus:border-royal focus:outline-none"
              >
                <option value="0">Any Rating</option>
                <option value="4">4+ Stars</option>
                <option value="3">3+ Stars</option>
                <option value="2">2+ Stars</option>
              </select>

              <select
                value={sort}
                onChange={(e) => {
                  setSort(e.target.value);
                  setPage(1);
                }}
                aria-label="Sort photographs"
                className="rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm bg-white focus:border-royal focus:outline-none"
              >
                <option value="newest">Newest First</option>
                <option value="oldest">Oldest First</option>
                <option value="highest">Highest Rated</option>
                <option value="most_reviewed">Most Reviewed</option>
                <option value="most_viewed">Most Viewed</option>
              </select>

              <div className="inline-flex rounded-xl border border-slate-200 p-1 bg-surface-secondary">
                <button
                  type="button"
                  onClick={() => setLayout("grid")}
                  aria-label="Grid layout"
                  className={`rounded-lg p-1.5 transition-colors ${
                    layout === "grid"
                      ? "bg-white text-royal shadow-sm"
                      : "text-slate-500 hover:text-navy"
                  }`}
                >
                  <Grid className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setLayout("masonry")}
                  aria-label="Masonry layout"
                  className={`rounded-lg p-1.5 transition-colors ${
                    layout === "masonry"
                      ? "bg-white text-royal shadow-sm"
                      : "text-slate-500 hover:text-navy"
                  }`}
                >
                  <LayoutGrid className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>

          {(q || category !== "all" || collection !== "all" || minRating !== "0") && (
            <div className="flex items-center justify-between pt-2 border-t border-slate-100 text-xs text-slate-600">
              <span className="inline-flex items-center gap-1.5">
                <SlidersHorizontal className="h-3.5 w-3.5 text-royal" />
                Showing {photos.length} of {totalCount} matching photographs
              </span>
              <button
                type="button"
                onClick={resetFilters}
                className="inline-flex items-center gap-1 text-royal hover:underline font-medium"
              >
                <X className="h-3.5 w-3.5" />
                Clear filters
              </button>
            </div>
          )}
        </div>

        {/* Gallery Content */}
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {Array.from({ length: 8 }, (_, idx) => (
              <div
                key={idx}
                className="rounded-2xl bg-white p-3 shadow-card border border-slate-100 animate-pulse"
              >
                <div className="aspect-[4/3] rounded-xl bg-slate-200" />
                <div className="mt-3 h-4 w-3/4 rounded bg-slate-200" />
                <div className="mt-2 h-3 w-1/2 rounded bg-slate-100" />
              </div>
            ))}
          </div>
        ) : photos.length === 0 ? (
          <div className="rounded-2xl bg-white p-14 text-center shadow-card border border-slate-100">
            <ImageOff className="h-12 w-12 text-slate-300 mx-auto mb-3" />
            <h2 className="font-display text-lg font-semibold text-navy">
              No photographs match your filters
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Try adjusting your search query or clearing active category filters.
            </p>
            <button
              type="button"
              onClick={resetFilters}
              className="mt-5 rounded-xl bg-royal hover:bg-royal-hover px-5 py-2.5 text-sm font-semibold text-white transition-colors"
            >
              Reset Filters
            </button>
          </div>
        ) : layout === "masonry" ? (
          <div className="masonry-grid">
            {photos.map((photo, index) => (
              <div key={photo.id} className="masonry-item">
                <PhotoCard
                  photo={photo}
                  masonry
                  onQuickPreview={() => setLightboxIndex(index)}
                />
              </div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {photos.map((photo, index) => (
              <PhotoCard
                key={photo.id}
                photo={photo}
                onQuickPreview={() => setLightboxIndex(index)}
              />
            ))}
          </div>
        )}

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="mt-10 flex items-center justify-center gap-2">
            <button
              type="button"
              disabled={page <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-navy disabled:opacity-40 hover:bg-slate-50"
            >
              Previous
            </button>
            <span className="px-4 py-2 text-sm text-slate-600">
              Page {page} of {totalPages}
            </span>
            <button
              type="button"
              disabled={page >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-navy disabled:opacity-40 hover:bg-slate-50"
            >
              Next
            </button>
          </div>
        )}
      </div>

      <LightboxModal
        photo={lightboxIndex !== null ? photos[lightboxIndex] ?? null : null}
        onClose={() => setLightboxIndex(null)}
        onPrev={
          lightboxIndex !== null && lightboxIndex > 0
            ? () => setLightboxIndex(lightboxIndex - 1)
            : undefined
        }
        onNext={
          lightboxIndex !== null && lightboxIndex < photos.length - 1
            ? () => setLightboxIndex(lightboxIndex + 1)
            : undefined
        }
      />
    </div>
  );
}

export default function GalleryPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-surface-secondary flex items-center justify-center">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-royal border-t-transparent" />
        </div>
      }
    >
      <GalleryContent />
    </Suspense>
  );
}
