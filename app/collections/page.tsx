import { getImageManifestSync } from "@/lib/manifest";
import { getAllReviewsSummary } from "@/lib/testimonials";
import { STAKEHOLDER_CATEGORIES } from "@/types/v2v";
import { CategoryCard } from "@/components/v2v/CategoryCard";

export const dynamic = "force-dynamic";

export default function CollectionsPage() {
  const manifest = getImageManifestSync(process.cwd());
  const reviewSummary = getAllReviewsSummary();

  return (
    <div className="min-h-screen bg-v2v-bg">
      <div className="bg-gradient-to-r from-v2v-deep via-[#4B16A8] to-v2v-primary text-white py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <span className="text-xs font-bold uppercase tracking-wider text-purple-200">
            V2V Tech Engagement Archive
          </span>
          <h1 className="mt-2 text-3xl sm:text-4xl font-extrabold tracking-tight">
            Stakeholder Photo Collections
          </h1>
          <p className="mt-2 text-sm sm:text-base text-purple-100/90 max-w-2xl">
            Browse all {manifest.totalImages} indexed photographs across our five
            stakeholder engagement categories.
          </p>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-7">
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
      </div>
    </div>
  );
}
