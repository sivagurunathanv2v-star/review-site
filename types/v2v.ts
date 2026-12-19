export type StakeholderSlug =
  | "students"
  | "farmers"
  | "bulk-buyers"
  | "msme"
  | "customers";

export interface ManifestImage {
  id: string;
  category: StakeholderSlug;
  title: string;
  filename: string;
  sourceFolder: string;
  originalUrl: string;
  thumbnailUrl: string;
  width: number;
  height: number;
  fileSize: number;
}

export interface CategoryMeta {
  slug: StakeholderSlug;
  title: string;
  shortTitle: string;
  description: string;
  folderNames: string[];
  route: string;
}

export interface ImageManifest {
  generatedAt: string;
  totalImages: number;
  counts: Record<StakeholderSlug, number>;
  images: ManifestImage[];
}

export const STAKEHOLDER_CATEGORIES: CategoryMeta[] = [
  {
    slug: "students",
    title: "Student Visits",
    shortTitle: "Students",
    description:
      "Academic visits, practical demonstrations and experiential learning.",
    folderNames: ["students visit", "students"],
    route: "/collections/students",
  },
  {
    slug: "farmers",
    title: "Farmers",
    shortTitle: "Farmers",
    description:
      "Agricultural engagement, field interactions and technology awareness.",
    folderNames: ["farmer review", "farmer", "farmers"],
    route: "/collections/farmers",
  },
  {
    slug: "bulk-buyers",
    title: "Bulk Buyers",
    shortTitle: "Bulk Buyers",
    description:
      "Business partnerships, bulk purchasing interactions and commercial engagements.",
    folderNames: ["bulk buyer", "bulk buyers"],
    route: "/collections/bulk-buyers",
  },
  {
    slug: "msme",
    title: "MSME",
    shortTitle: "MSME",
    description:
      "Industrial engagement, innovation and enterprise interactions.",
    folderNames: ["msme"],
    route: "/collections/msme",
  },
  {
    slug: "customers",
    title: "Customers",
    shortTitle: "Customers",
    description:
      "Customer experiences, product interactions and feedback.",
    folderNames: ["customer reveiw", "customer review", "customer", "customers"],
    route: "/collections/customers",
  },
];
