import { getAllReviewsSummary, getReviewsForCategory } from "@/lib/testimonials";
import { ReviewsExplorer } from "@/components/v2v/ReviewsExplorer";

export default function ReviewsPage() {
  const summary = getAllReviewsSummary();
  const reviewsByCategory = {
    students: getReviewsForCategory("students"),
    farmers: getReviewsForCategory("farmers"),
    "bulk-buyers": getReviewsForCategory("bulk-buyers"),
    msme: getReviewsForCategory("msme"),
    customers: getReviewsForCategory("customers"),
  };

  return (
    <div className="min-h-screen bg-v2v-bg">
      <div className="bg-gradient-to-r from-v2v-deep via-[#4B16A8] to-v2v-primary text-white py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <span className="text-xs font-bold uppercase tracking-wider text-purple-200">
            Evidence-Based Stakeholder Testimonials
          </span>
          <h1 className="mt-2 text-3xl sm:text-4xl font-extrabold tracking-tight">
            All Category Reviews ({summary.total})
          </h1>
          <p className="mt-2 text-sm sm:text-base text-purple-100/90 max-w-2xl">
            30 Student reviews, 7 Farmer reviews, 23 Bulk Buyer reviews, 20
            Customer reviews, and 15 MSME reviews — each paired with an original
            category-matched photograph.
          </p>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12">
        <ReviewsExplorer reviewsByCategory={reviewsByCategory} />
      </div>
    </div>
  );
}
