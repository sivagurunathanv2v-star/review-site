import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser, requireUser } from "@/lib/auth";
import { reviewSchema } from "@/lib/validators";
import { recalculatePhotoRating } from "@/lib/photo-helpers";
import { checkRateLimit } from "@/lib/rate-limit";

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: photoId } = await params;
    const sort = req.nextUrl.searchParams.get("sort") ?? "helpful";
    const sessionUser = await getSessionUser();

    const orderBy =
      sort === "newest"
        ? [{ createdAt: "desc" as const }]
        : sort === "highest"
        ? [{ rating: "desc" as const }, { createdAt: "desc" as const }]
        : sort === "lowest"
        ? [{ rating: "asc" as const }, { createdAt: "desc" as const }]
        : [{ helpfulCount: "desc" as const }, { createdAt: "desc" as const }];

    const reviews = await prisma.review.findMany({
      where: { photoId, status: "APPROVED" },
      orderBy,
      include: {
        user: { select: { id: true, name: true, avatarUrl: true } },
        helpfulVotes: sessionUser
          ? { where: { userId: sessionUser.id }, select: { id: true } }
          : false,
      },
    });

    return NextResponse.json({
      reviews: reviews.map((r) => ({
        id: r.id,
        rating: r.rating,
        title: r.title,
        comment: r.comment,
        helpfulCount: r.helpfulCount,
        createdAt: r.createdAt,
        updatedAt: r.updatedAt,
        user: r.user,
        hasVotedHelpful: Array.isArray(r.helpfulVotes) && r.helpfulVotes.length > 0,
      })),
    });
  } catch {
    return NextResponse.json({ error: "Failed to load reviews" }, { status: 500 });
  }
}

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await requireUser();
    const { id: photoId } = await params;

    const rl = checkRateLimit(`review:${user.id}`, 10, 10 * 60 * 1000);
    if (!rl.allowed) {
      return NextResponse.json(
        { error: `Rate limit reached. Please wait ${rl.retryAfterSec}s before submitting again.` },
        { status: 429 }
      );
    }

    const photo = await prisma.photo.findUnique({ where: { id: photoId } });
    if (!photo || !photo.isActive) {
      return NextResponse.json({ error: "Photograph not found" }, { status: 404 });
    }

    const body = await req.json();
    const parsed = reviewSchema.safeParse({
      ...body,
      rating: Number(body.rating),
    });

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid review" },
        { status: 400 }
      );
    }

    const existing = await prisma.review.findUnique({
      where: { photoId_userId: { photoId, userId: user.id } },
    });

    if (existing) {
      return NextResponse.json(
        {
          error:
            "You have already reviewed this photograph. You can edit your existing review instead.",
        },
        { status: 409 }
      );
    }

    const review = await prisma.review.create({
      data: {
        photoId,
        userId: user.id,
        rating: parsed.data.rating,
        title: parsed.data.title || null,
        comment: parsed.data.comment,
        status: "APPROVED",
      },
      include: {
        user: { select: { id: true, name: true, avatarUrl: true } },
      },
    });

    const stats = await recalculatePhotoRating(photoId);

    return NextResponse.json({ review, stats }, { status: 201 });
  } catch (err) {
    if (err instanceof Error && err.message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "Please sign in to submit a review." }, { status: 401 });
    }
    console.error("POST review error:", err);
    return NextResponse.json({ error: "Failed to submit review" }, { status: 500 });
  }
}
