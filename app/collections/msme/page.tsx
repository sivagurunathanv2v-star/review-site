import { getImageManifestSync } from "@/lib/manifest";
import { getReviewsForCategory } from "@/lib/testimonials";
import { CollectionPageView } from "@/components/v2v/CollectionPageView";

export const dynamic = "force-dynamic";

export default function MsmeCollectionPage() {
  const manifest = getImageManifestSync(process.cwd());
  const images = manifest.images.filter((i) => i.category === "msme");
  const reviews = getReviewsForCategory("msme");

  return (
    <CollectionPageView
      title="MSME"
      badge="Enterprise & Industry"
      description="Industrial engagement, innovation and enterprise interactions with Micro, Small and Medium Enterprises."
      images={images}
      reviews={reviews}
      reviewsSectionTitle={`MSME Engagement Reviews (${reviews.length} Unique Reviews)`}
      reviewsSectionSubtitle="All 15 unique MSME reviews are available below and inside the photo detail viewer."
    />
  );
}
