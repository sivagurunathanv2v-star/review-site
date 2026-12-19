import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { serializePhoto } from "@/lib/photo-helpers";

export async function GET() {
  try {
    await requireAdmin();

    const [
      totalPhotos,
      totalUsers,
      totalReviews,
      pendingReviews,
      duplicatePhotos,
      ratingAgg,
      recentPhotos,
      mostViewedPhotos,
      recentActivity,
    ] = await Promise.all([
      prisma.photo.count({ where: { isDuplicate: false } }),
      prisma.user.count(),
      prisma.review.count(),
      prisma.review.count({ where: { status: "PENDING" } }),
      prisma.photo.count({ where: { isDuplicate: true } }),
      prisma.review.aggregate({
        where: { status: "APPROVED" },
        _avg: { rating: true },
      }),
      prisma.photo.findMany({
        orderBy: { createdAt: "desc" },
        take: 6,
        include: { category: { select: { name: true } } },
      }),
      prisma.photo.findMany({
        where: { isActive: true },
        orderBy: { viewCount: "desc" },
        take: 6,
        include: { category: { select: { name: true } } },
      }),
      prisma.adminActivity.findMany({
        orderBy: { createdAt: "desc" },
        take: 12,
        include: { admin: { select: { name: true, email: true } } },
      }),
    ]);

    return NextResponse.json({
      stats: {
        totalPhotos,
        totalUsers,
        totalReviews,
        pendingReviews,
        duplicatePhotos,
        averageRating: ratingAgg._avg.rating
          ? Number(ratingAgg._avg.rating.toFixed(2))
          : 0,
      },
      recentPhotos: recentPhotos.map(serializePhoto),
      mostViewedPhotos: mostViewedPhotos.map(serializePhoto),
      recentActivity,
    });
  } catch (err) {
    if (err instanceof Error && err.message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    if (err instanceof Error && err.message === "FORBIDDEN") {
      return NextResponse.json({ error: "Admin access required" }, { status: 403 });
    }
    return NextResponse.json({ error: "Failed to load admin stats" }, { status: 500 });
  }
}
