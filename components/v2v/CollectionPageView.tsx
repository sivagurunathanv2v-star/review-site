import Link from "next/link";
import { ArrowLeft, Camera, MessageSquare } from "lucide-react";
import type { ManifestImage } from "@/types/v2v";
import type { EvidenceReview } from "@/lib/testimonials";
import { ImageGrid } from "./ImageGrid";
import { CategoryReviewsSection } from "./CategoryReviewsSection";

interface CollectionPageViewProps {
  title: string;
  description: string;
  badge: string;
  images: ManifestImage[];
  reviews: EvidenceReview[];
  reviewsSectionTitle: string;
  reviewsSectionSubtitle: string;
}

export function CollectionPageView({
  title,
  description,
  badge,
  images,
  reviews,
  reviewsSectionTitle,
  reviewsSectionSubtitle,
}: CollectionPageViewProps) {
  return (
    <div className="min-h-screen bg-v2v-bg">
      <div className="bg-gradient-to-r from-v2v-deep via-[#4B16A8] to-v2v-primary text-white py-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Link
            href="/collections"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-purple-200 hover:text-white mb-4"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            All Collections
          </Link>

          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <span className="inline-block rounded-full bg-white/15 px-3 py-1 text-xs font-bold text-purple-100 mb-2">
                {badge}
              </span>
              <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
                {title}
              </h1>
              <p className="mt-2 text-sm sm:text-base text-purple-100/90 max-w-2xl">
                {description}
              </p>
            </div>

            <div className="flex items-center gap-3 shrink-0">
              <div className="rounded-2xl bg-white/15 backdrop-blur px-4 py-2.5 text-center">
                <span className="flex items-center justify-center gap-1.5 text-lg font-extrabold">
                  <Camera className="h-4 w-4 text-purple-200" />
                  {images.length}
                </span>
                <span className="text-[11px] text-purple-100">Photographs</span>
              </div>
              <a
                href="#reviews"
                className="rounded-2xl bg-white/15 hover:bg-white/25 backdrop-blur px-4 py-2.5 text-center transition-colors"
              >
                <span className="flex items-center justify-center gap-1.5 text-lg font-extrabold">
                  <MessageSquare className="h-4 w-4 text-purple-200" />
                  {reviews.length}
                </span>
                <span className="text-[11px] text-purple-100">Unique Reviews</span>
              </a>
            </div>
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10 space-y-14">
        <ImageGrid images={images} categoryTitle={title} reviews={reviews} />

        <CategoryReviewsSection
          reviews={reviews}
          title={reviewsSectionTitle}
          subtitle={reviewsSectionSubtitle}
        />
      </div>
    </div>
  );
}
