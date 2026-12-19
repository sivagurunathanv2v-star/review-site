import { NextResponse } from "next/server";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { serializePhoto } from "@/lib/photo-helpers";

export async function GET() {
  try {
    const user = await requireUser();

    const [reviews, favourites] = await Promise.all([
      prisma.review.findMany({
        where: { userId: user.id },
        orderBy: { createdAt: "desc" },
        include: {
          photo: {
            select: {
              id: true,
              title: true,
              thumbnailUrl: true,
              averageRating: true,
            },
          },
        },
      }),
      prisma.favourite.findMany({
        where: { userId: user.id },
        orderBy: { createdAt: "desc" },
        include: {
          photo: {
            include: {
              category: { select: { id: true, name: true, slug: true } },
            },
          },
        },
      }),
    ]);

    return NextResponse.json({
      user,
      reviews,
      favourites: favourites.map((f) => serializePhoto(f.photo)),
    });
  } catch (err) {
    if (err instanceof Error && err.message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    return NextResponse.json({ error: "Failed to load profile" }, { status: 500 });
  }
}
