import { getImageManifestSync } from "@/lib/manifest";
import { getReviewsForCategory } from "@/lib/testimonials";
import { CollectionPageView } from "@/components/v2v/CollectionPageView";

export const dynamic = "force-dynamic";

export default function BulkBuyersCollectionPage() {
  const manifest = getImageManifestSync(process.cwd());
  const images = manifest.images.filter((i) => i.category === "bulk-buyers");
  const reviews = getReviewsForCategory("bulk-buyers");

  return (
    <CollectionPageView
      title="Bulk Buyers"
      badge="Commercial Procurement"
      description="Business partnerships, bulk purchasing interactions and commercial engagements."
      images={images}
      reviews={reviews}
      reviewsSectionTitle={`Bulk Buyer Testimonials (${reviews.length} Unique Reviews)`}
      reviewsSectionSubtitle="All 23 unique bulk buyer reviews are available both below and inside the photo detail viewer."
    />
  );
}
