import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const collections = await prisma.collection.findMany({
      orderBy: [{ isFeatured: "desc" }, { name: "asc" }],
      include: {
        _count: {
          select: { photos: true },
        },
        photos: {
          take: 1,
          include: {
            photo: { select: { thumbnailUrl: true } },
          },
        },
      },
    });

    return NextResponse.json({
      collections: collections.map((col) => ({
        id: col.id,
        name: col.name,
        slug: col.slug,
        description: col.description,
        isFeatured: col.isFeatured,
        photoCount: col._count.photos,
        coverImage: col.coverImage ?? col.photos[0]?.photo.thumbnailUrl ?? null,
      })),
    });
  } catch {
    return NextResponse.json({ error: "Failed to load collections" }, { status: 500 });
  }
}
