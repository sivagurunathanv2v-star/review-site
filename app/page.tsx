import Link from "next/link";
import { ArrowRight, MessageSquareQuote } from "lucide-react";
import { getImageManifestSync } from "@/lib/manifest";
import { getAllReviewsSummary, getReviewsForCategory } from "@/lib/testimonials";
import { STAKEHOLDER_CATEGORIES } from "@/types/v2v";
import { Hero } from "@/components/v2v/Hero";
import { StudentVisitShowcase } from "@/components/v2v/StudentVisitShowcase";
import { CategoryCard } from "@/components/v2v/CategoryCard";
import { StatisticsSection } from "@/components/v2v/StatisticsSection";
import { ReviewCard } from "@/components/v2v/ReviewCard";

export const dynamic = "force-dynamic";

export default function HomePage() {
  const manifest = getImageManifestSync(process.cwd());
  const reviewSummary = getAllReviewsSummary();

  const studentImages = manifest.images.filter((i) => i.category === "students");

  const previewReviews = [
    getReviewsForCategory("students")[0],
    getReviewsForCategory("farmers")[0],
    getReviewsForCategory("bulk-buyers")[0],
    getReviewsForCategory("msme")[0],
    getReviewsForCategory("customers")[0],
  ].filter(Boolean);

  return (
    <div className="bg-v2v-bg pb-16">
      <Hero
        leadStudentImage={studentImages[0]}
        studentCount={manifest.counts.students}
      />

      {/* HIGHEST PRIORITY: Student Visit Feature immediately after Hero */}
      <StudentVisitShowcase
        studentImages={studentImages}
        totalStudentCount={manifest.counts.students}
      />

      {/* Platform Statistics */}
      <div className="mt-6">
        <StatisticsSection
          totalImages={manifest.totalImages}
          totalCategories={STAKEHOLDER_CATEGORIES.length}
          totalReviews={reviewSummary.total}
        />
      </div>

      {/* Stakeholder Overview: 5 Category Cards */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-v2v-primary">
              Explore by Stakeholder
            </span>
            <h2 className="mt-1 text-3xl font-extrabold text-v2v-text tracking-tight">
              Five Engagement Collections
            </h2>
          </div>
          <Link
            href="/collections"
            className="inline-flex items-center gap-1.5 text-sm font-bold text-v2v-primary hover:text-v2v-primary-hover"
          >
            View All Collections <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {STAKEHOLDER_CATEGORIES.map((cat) => {
            const firstImg = manifest.images.find((i) => i.category === cat.slug);
            return (
              <CategoryCard
                key={cat.slug}
                title={cat.shortTitle}
                description={cat.description}
                count={manifest.counts[cat.slug]}
                reviewCount={reviewSummary.counts[cat.slug]}
                route={cat.route}
                coverUrl={firstImg?.thumbnailUrl}
                featured={cat.slug === "students"}
              />
            );
          })}
        </div>
      </section>

      {/* Testimonial Preview Section */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-v2v-primary">
              <MessageSquareQuote className="h-4 w-4" />
              Stakeholder Voices
            </div>
            <h2 className="mt-1 text-3xl font-extrabold text-v2v-text tracking-tight">
              Review Highlights ({reviewSummary.total} Total Reviews)
            </h2>
          </div>
          <Link
            href="/reviews"
            className="inline-flex items-center gap-1.5 text-sm font-bold text-v2v-primary hover:text-v2v-primary-hover"
          >
            Explore All {reviewSummary.total} Reviews <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {previewReviews.map((rev) => (
            <ReviewCard key={rev.id} review={rev} />
          ))}
        </div>
      </section>
    </div>
  );
}
