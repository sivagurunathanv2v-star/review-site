import { prisma } from "./prisma";

export async function recalculatePhotoRating(photoId: string) {
  const agg = await prisma.review.aggregate({
    where: { photoId, status: "APPROVED" },
    _avg: { rating: true },
    _count: { id: true },
  });

  const averageRating = agg._avg.rating
    ? Number(agg._avg.rating.toFixed(2))
    : 0;
  const reviewCount = agg._count.id;

  await prisma.photo.update({
    where: { id: photoId },
    data: { averageRating, reviewCount },
  });

  return { averageRating, reviewCount };
}

export function serializePhoto<
  T extends {
    id: string;
    storageKey?: string;
    thumbnailUrl: string;
    [key: string]: unknown;
  }
>(photo: T) {
  const { storageKey: _omitted, ...rest } = photo;
  return {
    ...rest,
    originalUrl: `/api/media/${photo.id}`,
    thumbnailUrl: photo.thumbnailUrl,
  };
}

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}
