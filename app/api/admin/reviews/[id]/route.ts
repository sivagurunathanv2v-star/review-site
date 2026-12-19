import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { moderationSchema } from "@/lib/validators";
import { recalculatePhotoRating } from "@/lib/photo-helpers";

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const admin = await requireAdmin();
    const { id } = await params;
    const body = await req.json();
    const parsed = moderationSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid status" }, { status: 400 });
    }

    const updated = await prisma.review.update({
      where: { id },
      data: { status: parsed.data.status },
    });

    await recalculatePhotoRating(updated.photoId);

    await prisma.notification.create({
      data: {
        userId: updated.userId,
        type: "MODERATION",
        title: "Review status updated",
        message: `Your review status was updated to ${parsed.data.status}.`,
        link: `/photo/${updated.photoId}`,
      },
    });

    await prisma.adminActivity.create({
      data: {
        adminId: admin.id,
        action: `MODERATE_REVIEW_${parsed.data.status}`,
        entityType: "Review",
        entityId: id,
        details: `Set review status to ${parsed.data.status}`,
      },
    });

    return NextResponse.json({ review: updated });
  } catch (err) {
    if (err instanceof Error && err.message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    if (err instanceof Error && err.message === "FORBIDDEN") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }
    return NextResponse.json({ error: "Failed to moderate review" }, { status: 500 });
  }
}
