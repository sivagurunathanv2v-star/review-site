import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const [totalPhotos, totalReviews, totalCollections, ratingAgg, totalViews] =
      await Promise.all([
        prisma.photo.count({ where: { isActive: true, isDuplicate: false } }),
        prisma.review.count({ where: { status: "APPROVED" } }),
        prisma.collection.count(),
        prisma.review.aggregate({
          where: { status: "APPROVED" },
          _avg: { rating: true },
        }),
        prisma.photo.aggregate({
          where: { isActive: true },
          _sum: { viewCount: true },
        }),
      ]);

    return NextResponse.json({
      totalPhotos,
      totalReviews,
      totalCollections,
      averageRating: ratingAgg._avg.rating
        ? Number(ratingAgg._avg.rating.toFixed(2))
        : 0,
      totalViews: totalViews._sum.viewCount ?? 0,
    });
  } catch {
    return NextResponse.json({ error: "Failed to load stats" }, { status: 500 });
  }
}
