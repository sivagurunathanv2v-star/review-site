import crypto from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";
import { serializePhoto } from "@/lib/photo-helpers";

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const sessionUser = await getSessionUser();

    const photo = await prisma.photo.findUnique({
      where: { id },
      include: {
        category: { select: { id: true, name: true, slug: true, icon: true } },
        collections: {
          include: {
            collection: { select: { id: true, name: true, slug: true } },
          },
        },
        reviews: {
          where: { status: "APPROVED" },
          orderBy: [{ helpfulCount: "desc" }, { createdAt: "desc" }],
          include: {
            user: { select: { id: true, name: true, avatarUrl: true } },
            helpfulVotes: sessionUser
              ? { where: { userId: sessionUser.id }, select: { id: true } }
              : false,
          },
        },
      },
    });

    if (!photo || (!photo.isActive && sessionUser?.role !== "ADMIN")) {
      return NextResponse.json({ error: "Photograph not found" }, { status: 404 });
    }

    // Record view (deduplicated per viewer hash within last hour)
    const ip = req.headers.get("x-forwarded-for") ?? "local";
    const ua = req.headers.get("user-agent") ?? "ua";
    const viewerHash = crypto
      .createHash("sha256")
      .update(`${ip}:${ua}:${sessionUser?.id ?? "anon"}`)
      .digest("hex")
      .slice(0, 24);

    const oneHourAgo = new Date(Date.now() - 60 * 60 * 1000);
    const recentView = await prisma.photoView.findFirst({
      where: {
        photoId: photo.id,
        viewerHash,
        createdAt: { gt: oneHourAgo },
      },
    });

    if (!recentView) {
      await prisma.$transaction([
        prisma.photoView.create({
          data: {
            photoId: photo.id,
            viewerHash,
            userId: sessionUser?.id ?? null,
          },
        }),
        prisma.photo.update({
          where: { id: photo.id },
          data: { viewCount: { increment: 1 } },
        }),
      ]);
      photo.viewCount += 1;
    }

    // Rating distribution 1..5
    const distribution: Record<number, number> = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
    for (const r of photo.reviews) {
      distribution[r.rating] = (distribution[r.rating] ?? 0) + 1;
    }

    let isFavourited = false;
    let userReview = null;
    if (sessionUser) {
      const fav = await prisma.favourite.findUnique({
        where: {
          userId_photoId: { userId: sessionUser.id, photoId: photo.id },
        },
      });
      isFavourited = Boolean(fav);

      userReview = await prisma.review.findUnique({
        where: {
          photoId_userId: { photoId: photo.id, userId: sessionUser.id },
        },
        include: {
          user: { select: { id: true, name: true, avatarUrl: true } },
        },
      });
    }

    // Related photos (same category or collection)
    const related = await prisma.photo.findMany({
      where: {
        id: { not: photo.id },
        isActive: true,
        isDuplicate: false,
        categoryId: photo.categoryId ?? undefined,
      },
      take: 6,
      orderBy: [{ averageRating: "desc" }, { createdAt: "desc" }],
      include: {
        category: { select: { id: true, name: true, slug: true } },
      },
    });

    const formattedReviews = photo.reviews.map((r) => ({
      id: r.id,
      rating: r.rating,
      title: r.title,
      comment: r.comment,
      status: r.status,
      helpfulCount: r.helpfulCount,
      createdAt: r.createdAt,
      updatedAt: r.updatedAt,
      user: r.user,
      hasVotedHelpful: Array.isArray(r.helpfulVotes) && r.helpfulVotes.length > 0,
    }));

    return NextResponse.json({
      photo: serializePhoto({
        ...photo,
        reviews: formattedReviews,
      }),
      ratingDistribution: distribution,
      isFavourited,
      userReview,
      relatedPhotos: related.map(serializePhoto),
    });
  } catch (err) {
    console.error("GET /api/photos/[id] error:", err);
    return NextResponse.json({ error: "Failed to load photograph" }, { status: 500 });
  }
}
