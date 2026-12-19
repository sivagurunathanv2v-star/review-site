"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { ArrowRight, Camera, Eye, Layers, MessageSquare, Search, Star } from "lucide-react";
import type { PhotoDTO } from "@/types";

interface HomeHeroProps {
  heroPhotos: PhotoDTO[];
  stats: {
    totalPhotos: number;
    totalReviews: number;
    totalCollections: number;
    averageRating: number;
    totalViews: number;
  };
}

export function HomeHero({ heroPhotos, stats }: HomeHeroProps) {
  const router = useRouter();
  const [query, setQuery] = useState("");

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const q = query.trim();
    router.push(q ? `/gallery?q=${encodeURIComponent(q)}` : "/gallery");
  };

  const mainPhoto = heroPhotos[0];
  const sidePhotos = heroPhotos.slice(1, 5);

  return (
    <section className="relative overflow-hidden bg-gradient-to-br from-navy via-[#0A2547] to-[#063262] text-white">
      <div className="pointer-events-none absolute -top-24 -right-24 h-96 w-96 rounded-full bg-royal/25 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-24 left-1/3 h-80 w-80 rounded-full bg-cyan/15 blur-3xl" />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-14 lg:py-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="lg:col-span-6 space-y-6"
          >
            <div className="inline-flex items-center gap-2 rounded-full bg-white/10 border border-white/15 px-3.5 py-1.5 text-xs font-medium text-cyan">
              <Camera className="h-3.5 w-3.5" />
              Photo Gallery &amp; Image Review Platform
            </div>

            <h1 className="font-display text-4xl sm:text-5xl font-extrabold tracking-tight leading-[1.12]">
              Explore Photos,{" "}
              <span className="text-cyan">Read Reviews,</span>{" "}
              Share Your Experience.
            </h1>

            <p className="text-base sm:text-lg text-white/80 max-w-xl leading-relaxed">
              A collaborative space to discover, review, and appreciate
              high-resolution original photographs across curated collections.
            </p>

            <form
              onSubmit={handleSearch}
              className="flex flex-col sm:flex-row gap-2.5 bg-white p-1.5 rounded-2xl shadow-card-hover max-w-xl"
            >
              <div className="flex items-center gap-2.5 flex-1 px-3">
                <Search className="h-5 w-5 text-slate-400 shrink-0" />
                <input
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search photos, collections, or categories..."
                  aria-label="Search photographs"
                  className="w-full py-2 text-sm text-navy-light placeholder:text-slate-400 focus:outline-none bg-transparent"
                />
              </div>
              <button
                type="submit"
                className="rounded-xl bg-royal hover:bg-royal-hover px-6 py-2.5 text-sm font-semibold text-white transition-colors shrink-0"
              >
                Search
              </button>
            </form>

            <div className="flex flex-wrap items-center gap-4 pt-1">
              <Link
                href="/gallery"
                className="inline-flex items-center gap-2 rounded-xl bg-cyan hover:bg-cyan/90 text-navy font-semibold px-5 py-2.5 text-sm transition-colors shadow-sm"
              >
                Explore Gallery
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/collections"
                className="inline-flex items-center gap-2 rounded-xl border border-white/25 hover:bg-white/10 text-white font-medium px-5 py-2.5 text-sm transition-colors"
              >
                Browse Collections
              </Link>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-4 border-t border-white/10">
              <div>
                <div className="flex items-center gap-1.5 text-cyan font-display text-xl font-bold">
                  <Camera className="h-4 w-4" />
                  {stats.totalPhotos}
                </div>
                <p className="text-xs text-white/70">Indexed Photos</p>
              </div>
              <div>
                <div className="flex items-center gap-1.5 text-cyan font-display text-xl font-bold">
                  <MessageSquare className="h-4 w-4" />
                  {stats.totalReviews}
                </div>
                <p className="text-xs text-white/70">Verified Reviews</p>
              </div>
              <div>
                <div className="flex items-center gap-1.5 text-cyan font-display text-xl font-bold">
                  <Layers className="h-4 w-4" />
                  {stats.totalCollections}
                </div>
                <p className="text-xs text-white/70">Collections</p>
              </div>
              <div>
                <div className="flex items-center gap-1.5 text-cyan font-display text-xl font-bold">
                  {stats.averageRating > 0 ? (
                    <>
                      <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
                      {stats.averageRating.toFixed(1)}/5
                    </>
                  ) : (
                    <>
                      <Eye className="h-4 w-4" />
                      {stats.totalViews}
                    </>
                  )}
                </div>
                <p className="text-xs text-white/70">
                  {stats.averageRating > 0 ? "Average Rating" : "Total Views"}
                </p>
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.55, delay: 0.1 }}
            className="lg:col-span-6"
          >
            {mainPhoto ? (
              <div className="grid grid-cols-2 gap-3.5">
                <Link
                  href={`/photo/${mainPhoto.id}`}
                  className="col-span-2 relative group rounded-2xl overflow-hidden border-2 border-white/20 shadow-2xl aspect-[16/10] bg-navy-800"
                >
                  <img
                    src={mainPhoto.thumbnailUrl}
                    alt={mainPhoto.title}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-navy/85 via-transparent to-transparent" />
                  <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between gap-2">
                    <div>
                      <p className="text-sm font-semibold text-white line-clamp-1">
                        {mainPhoto.title}
                      </p>
                      <p className="text-xs text-white/75">
                        {mainPhoto.category?.name ?? "Featured"}
                      </p>
                    </div>
                    <span className="inline-flex items-center gap-1 rounded-lg bg-white text-navy px-2.5 py-1 text-xs font-semibold shadow">
                      <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                      {mainPhoto.reviewCount > 0
                        ? `${mainPhoto.averageRating.toFixed(1)} (${mainPhoto.reviewCount})`
                        : "Review now"}
                    </span>
                  </div>
                </Link>

                {sidePhotos.map((p) => (
                  <Link
                    key={p.id}
                    href={`/photo/${p.id}`}
                    className="group relative rounded-xl overflow-hidden border border-white/15 shadow-lg aspect-[16/10] bg-navy-800"
                  >
                    <img
                      src={p.thumbnailUrl}
                      alt={p.title}
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-navy/80 via-transparent to-transparent opacity-80" />
                    <span className="absolute bottom-2 left-2.5 right-2.5 text-xs font-medium text-white line-clamp-1">
                      {p.title}
                    </span>
                  </Link>
                ))}
              </div>
            ) : (
              <div className="rounded-2xl border border-white/15 bg-white/5 p-12 text-center">
                <Camera className="h-12 w-12 text-cyan mx-auto mb-3" />
                <p className="text-sm text-white/80">
                  Index or upload photographs to showcase them here.
                </p>
              </div>
            )}
          </motion.div>
        </div>
      </div>
    </section>
  );
}
