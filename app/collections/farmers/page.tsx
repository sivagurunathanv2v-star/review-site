import { getImageManifestSync } from "@/lib/manifest";
import { getReviewsForCategory } from "@/lib/testimonials";
import { CollectionPageView } from "@/components/v2v/CollectionPageView";

export const dynamic = "force-dynamic";

export default function FarmersCollectionPage() {
  const manifest = getImageManifestSync(process.cwd());
  const images = manifest.images.filter((i) => i.category === "farmers");
  const reviews = getReviewsForCategory("farmers");

  return (
    <CollectionPageView
      title="Farmers"
      badge="Agricultural Engagement"
      description="Agricultural engagement, field interactions and technology awareness across monitored farming communities."
      images={images}
      reviews={reviews}
      reviewsSectionTitle={`Farmer Engagement Reviews (${reviews.length} Unique Entries)`}
      reviewsSectionSubtitle="All 7 unique farmer engagement reviews paired with original farmer photographs."
    />
  );
}
