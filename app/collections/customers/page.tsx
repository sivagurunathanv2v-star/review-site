import { getImageManifestSync } from "@/lib/manifest";
import { getReviewsForCategory } from "@/lib/testimonials";
import { CollectionPageView } from "@/components/v2v/CollectionPageView";

export const dynamic = "force-dynamic";

export default function CustomersCollectionPage() {
  const manifest = getImageManifestSync(process.cwd());
  const images = manifest.images.filter((i) => i.category === "customers");
  const reviews = getReviewsForCategory("customers");

  return (
    <CollectionPageView
      title="Customers"
      badge="Customer Experience"
      description="Customer experiences, product interactions and feedback on farm-direct produce."
      images={images}
      reviews={reviews}
      reviewsSectionTitle={`Customer Testimonials (${reviews.length} Unique Reviews)`}
      reviewsSectionSubtitle="All 20 unique customer reviews are available below and inside the photo detail carousel."
    />
  );
}
