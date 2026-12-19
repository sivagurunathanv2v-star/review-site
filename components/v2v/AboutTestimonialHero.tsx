"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight, ExternalLink } from "lucide-react";
import type { EvidenceReview } from "@/lib/testimonials";
import { getCategoryLabel } from "@/lib/testimonials";

interface AboutTestimonialHeroProps {
  highlights: EvidenceReview[];
}

export function AboutTestimonialHero({ highlights }: AboutTestimonialHeroProps) {
  const [index, setIndex] = useState(0);
  const current = highlights[index] ?? highlights[0];

  if (!current) return null;

  const categoryLabel = getCategoryLabel(current.category);

  const prev = () =>
    setIndex((i) => (i - 1 + highlights.length) % highlights.length);
  const next = () => setIndex((i) => (i + 1) % highlights.length);

  return (
    <section className="relative overflow-hidden bg-[#0B0617] text-white">
      {/* Diagonal Purple/Violet Upper Backdrop */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-[56%] sm:h-[60%] bg-gradient-to-br from-[#A855F7] via-[#7E22CE] to-[#6C20D9]"
        style={{
          clipPath: "polygon(0 0, 100% 0, 100% 82%, 0 98%)",
        }}
      >
        {/* Subtle zigzag pattern overlay */}
        <svg
          className="h-full w-full opacity-15"
          xmlns="http://www.w3.org/2000/svg"
          width="100%"
          height="100%"
        >
          <defs>
            <pattern
              id="v2v-zigzag"
              width="72"
              height="48"
              patternUnits="userSpaceOnUse"
            >
              <path
                d="M6 34 L22 14 L34 26 L54 10 L66 22"
                fill="none"
                stroke="#ffffff"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#v2v-zigzag)" />
        </svg>
      </div>

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-10 pb-14 lg:py-16">
        {/* Top Kicker + Split Headline */}
        <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-6">
          <div>
            <span className="inline-block text-xs font-extrabold uppercase tracking-[0.2em] text-white/90 -skew-x-6">
              V2V Tech • Testimonials &amp; Impact
            </span>
            <h1 className="mt-3 text-4xl sm:text-5xl lg:text-6xl font-black uppercase tracking-tight leading-[0.95] -skew-x-6 drop-shadow-sm">
              What They Say
              <span className="block text-purple-100 mt-1">About Us</span>
            </h1>
          </div>

          <p className="max-w-sm text-xs sm:text-sm text-purple-100/95 leading-relaxed lg:pt-8">
            Vision To Value Technologies bridges classroom learning, field
            innovation, and commercial supply chains—delivering measurable impact
            across student visits, farming communities, MSMEs, bulk buyers, and
            households.
          </p>
        </div>

        {/* Overlapping Photo + Quote Split */}
        <div className="mt-8 lg:mt-10 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-end">
          {/* Left: Real Category-Matched Engagement Photograph */}
          <div className="lg:col-span-6">
            <div className="relative rounded-2xl overflow-hidden border-4 border-[#0B0617] shadow-2xl bg-v2v-deep aspect-[4/3]">
              <img
                src={current.evidenceImage}
                alt={`${current.evidenceLabel} – ${current.title}`}
                className="w-full h-full object-cover transition-opacity duration-300"
              />
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#0B0617]/90 via-[#0B0617]/40 to-transparent p-4 flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-purple-200 truncate">
                  {current.evidenceLabel} • {current.evidenceSourcePath}
                </span>
                <span className="rounded-full bg-v2v-primary px-2.5 py-0.5 text-[10px] font-bold text-white shrink-0">
                  {current.id}
                </span>
              </div>
            </div>
          </div>

          {/* Right: Zigzag Accent + Controls + Quote + Stakeholder Attribution */}
          <div className="lg:col-span-6 space-y-6 pb-2">
            <div className="flex items-center justify-between gap-4">
              {/* Hand-drawn style purple zigzag */}
              <svg
                width="92"
                height="20"
                viewBox="0 0 92 20"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                aria-hidden="true"
              >
                <path
                  d="M2 14 L24 4 L34 15 L62 4 L72 13 L90 7"
                  stroke="#A855F7"
                  strokeWidth="3"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={prev}
                  aria-label="Previous stakeholder highlight"
                  className="flex h-10 w-10 items-center justify-center rounded-lg border border-white/25 bg-white/5 hover:bg-v2v-primary hover:border-v2v-primary text-white transition-colors"
                >
                  <ArrowLeft className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={next}
                  aria-label="Next stakeholder highlight"
                  className="flex h-10 w-10 items-center justify-center rounded-lg border border-white/25 bg-white/5 hover:bg-v2v-primary hover:border-v2v-primary text-white transition-colors"
                >
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>

            <blockquote className="text-lg sm:text-xl font-medium text-white/95 leading-relaxed">
              &ldquo;{current.review}&rdquo;
            </blockquote>

            <div className="pt-2 flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-t border-white/10">
              <div>
                <p className="text-2xl font-black uppercase tracking-wide text-white -skew-x-6">
                  {categoryLabel}
                </p>
                <p className="text-xs font-semibold text-purple-300 mt-0.5">
                  {current.title} • Sample Draft – Pending Approval
                </p>
              </div>

              <Link
                href={`/collections/${current.category}#reviews`}
                className="inline-flex items-center gap-1.5 rounded-full bg-v2v-primary hover:bg-v2v-accent px-4 py-2 text-xs font-bold text-white transition-colors shrink-0"
              >
                Explore {categoryLabel}
                <ExternalLink className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
