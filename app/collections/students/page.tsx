import { getImageManifestSync } from "@/lib/manifest";
import { getReviewsForCategory } from "@/lib/testimonials";
import { CollectionPageView } from "@/components/v2v/CollectionPageView";

export const dynamic = "force-dynamic";

export default function StudentVisitsPage() {
  const manifest = getImageManifestSync(process.cwd());
  const images = manifest.images.filter((i) => i.category === "students");
  const reviews = getReviewsForCategory("students");

  return (
    <CollectionPageView
      title="Student Visits"
      badge="Primary Featured Collection"
      description="Academic visits, practical demonstrations and experiential learning. Click any photograph or review evidence to view original high-resolution imagery."
      images={images}
      reviews={reviews}
      reviewsSectionTitle={`Student Visit Reviews (${reviews.length} Unique Entries)`}
      reviewsSectionSubtitle="All 30 unique student review themes paired with original student visit photographs."
    />
  );
}
