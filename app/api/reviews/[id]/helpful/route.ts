import { NextRequest, NextResponse } from "next/server";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function POST(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await requireUser();
    const { id: reviewId } = await params;

    const review = await prisma.review.findUnique({ where: { id: reviewId } });
    if (!review) {
      return NextResponse.json({ error: "Review not found" }, { status: 404 });
    }

    const existing = await prisma.helpfulVote.findUnique({
      where: { reviewId_userId: { reviewId, userId: user.id } },
    });

    if (existing) {
      await prisma.$transaction([
        prisma.helpfulVote.delete({ where: { id: existing.id } }),
        prisma.review.update({
          where: { id: reviewId },
          data: { helpfulCount: { decrement: 1 } },
        }),
      ]);
      const updated = await prisma.review.findUnique({
        where: { id: reviewId },
        select: { helpfulCount: true },
      });
      return NextResponse.json({
        voted: false,
        helpfulCount: Math.max(0, updated?.helpfulCount ?? 0),
      });
    }

    await prisma.$transaction([
      prisma.helpfulVote.create({ data: { reviewId, userId: user.id } }),
      prisma.review.update({
        where: { id: reviewId },
        data: { helpfulCount: { increment: 1 } },
      }),
    ]);

    if (review.userId !== user.id) {
      await prisma.notification.create({
        data: {
          userId: review.userId,
          type: "HELPFUL",
          title: "Helpful review vote",
          message: `${user.name} found your review helpful.`,
          link: `/photo/${review.photoId}`,
        },
      });
    }

    const updated = await prisma.review.findUnique({
      where: { id: reviewId },
      select: { helpfulCount: true },
    });

    return NextResponse.json({
      voted: true,
      helpfulCount: updated?.helpfulCount ?? 1,
    });
  } catch (err) {
    if (err instanceof Error && err.message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "Please sign in to vote." }, { status: 401 });
    }
    return NextResponse.json({ error: "Failed to toggle helpful vote" }, { status: 500 });
  }
}
