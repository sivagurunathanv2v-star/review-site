import testimonialsData from "@/data/testimonials.json";
import type { StakeholderSlug } from "@/types/v2v";

export interface EvidenceReview {
  id: string;
  category: StakeholderSlug;
  title: string;
  review: string;
  reviewer: string | null;
  rating: number | null;
  evidenceImageId: string;
  evidenceImage: string;
  evidenceThumbnail: string;
  evidenceSourcePath: string;
  evidenceLabel: string;
  evidenceReused: boolean;
  verificationStatus: string;
}

const CATEGORY_LABELS: Record<StakeholderSlug, string> = {
  students: "Students",
  farmers: "Farmers",
  "bulk-buyers": "Bulk Buyers",
  customers: "Customers",
  msme: "MSME",
};

export function getCategoryLabel(category: StakeholderSlug): string {
  return CATEGORY_LABELS[category];
}

export function getReviewsForCategory(category: StakeholderSlug): EvidenceReview[] {
  switch (category) {
    case "students":
      return testimonialsData.students as EvidenceReview[];
    case "farmers":
      return testimonialsData.farmers as EvidenceReview[];
    case "bulk-buyers":
      return testimonialsData.bulkBuyers as EvidenceReview[];
    case "customers":
      return testimonialsData.customers as EvidenceReview[];
    case "msme":
      return testimonialsData.msme as EvidenceReview[];
  }
}

export function getAllReviews(): EvidenceReview[] {
  return [
    ...getReviewsForCategory("students"),
    ...getReviewsForCategory("farmers"),
    ...getReviewsForCategory("bulk-buyers"),
    ...getReviewsForCategory("msme"),
    ...getReviewsForCategory("customers"),
  ];
}

export function getAllReviewsSummary() {
  const counts: Record<StakeholderSlug, number> = {
    students: testimonialsData.students.length,
    farmers: testimonialsData.farmers.length,
    "bulk-buyers": testimonialsData.bulkBuyers.length,
    msme: testimonialsData.msme.length,
    customers: testimonialsData.customers.length,
  };
  const total =
    counts.students +
    counts.farmers +
    counts["bulk-buyers"] +
    counts.msme +
    counts.customers;
  return { counts, total };
}
